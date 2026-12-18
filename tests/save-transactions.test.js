'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm');
const {seed,categories}=require('../app/seed'),{workspaceClient}=require('./helpers/workspace-client.cjs');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function client(existing=true){const state=seed();state.noteLibrary=existing?[{id:'existing-fast',title:'Original.',text:'Original.',category:categories[3],background:'white'}]:[];return workspaceClient({state});}

for(const existing of [true,false])test(`Fast note ${existing?'edit':'creation'} keeps later typing, formatting and background changes after a pending save`,async()=>{
 const c=client(existing);c.h.openFastNote(existing?'existing-fast':null);c.form={text:'First saved words.'};const first=c.h.saveLibraryNote();
 assert.equal(c.h.editor.busy,true);assert.equal(c.state.noteLibrary.length,existing?1:0);assert.equal(c.state.noteLibrary[0]?.text,existing?'Original.':undefined);
 c.form={text:'First saved words. Additional words.',textRuns:[{text:'First saved words. '},{text:'Additional words.',bold:true,color:'#b42318'}]};c.h.editor.background='blue';
 c.requests[0].reply();await first;
 assert.equal(c.node('#library-dialog').open,true);assert.equal(c.h.libraryChanged(),true);assert.equal(c.h.editor.busy,false);assert.equal(c.state.noteLibrary.length,1);assert.equal(c.disk.noteLibrary[0].text,'First saved words.');
 const id=c.disk.noteLibrary[0].id,second=c.h.saveLibraryNote();c.requests[1].reply();await second;
 assert.equal(c.node('#library-dialog').open,false);assert.equal(c.disk.noteLibrary.length,1);assert.equal(c.disk.noteLibrary[0].id,id);assert.equal(c.disk.noteLibrary[0].text,c.form.text);assert.equal(c.disk.noteLibrary[0].textRuns[1].bold,true);assert.equal(c.disk.noteLibrary[0].background,'blue');
});

for(const existing of [true,false])test(`failed Fast note ${existing?'edit':'creation'} then discard never leaks into a later workspace save`,async()=>{
 const c=client(existing),original=structuredClone(c.state.noteLibrary);c.state.profile.name='Keep unrelated profile edit';c.h.changed();
 c.h.openFastNote(existing?'existing-fast':null);c.form={text:'Discard this attempt.'};const pending=c.h.saveLibraryNote();c.requests[0].reply(500);await assert.rejects(pending,/Simulated disk failure/);
 assert.deepEqual(c.state.noteLibrary,original);assert.equal(c.node('#library-dialog').open,true);await c.h.closeLibrary();assert.equal(c.node('#library-dialog').open,false);
 const later=c.h.saveNow();c.requests[1].reply();await later;
 assert.deepEqual(c.disk.noteLibrary,original);assert.equal(c.disk.profile.name,'Keep unrelated profile edit');assert.equal(c.h.dirty,c.h.saved);
});

test('a failed second Fast note save can be discarded without reverting the first successful save',async()=>{
 const c=client();c.h.openFastNote('existing-fast');c.form={text:'First success.'};const first=c.h.saveLibraryNote();c.form={text:'New unsaved text.'};c.requests[0].reply();await first;
 const second=c.h.saveLibraryNote();c.requests[1].reply(500);await assert.rejects(second);await c.h.closeLibrary();await c.h.saveNow();
 assert.equal(c.disk.noteLibrary[0].text,'First success.');assert.equal(c.state.noteLibrary[0].text,'First success.');assert.equal(c.requests.length,2);assert.equal(c.node('#save-status').textContent,'✓ Saved locally');
});

test('new report creation can fail repeatedly and retry without duplicate or abandoned reports',async()=>{
 const c=client();c.node('#new-template-id').value=c.state.templates[0].id;c.node('#new-address').value='Synthetic retry test';c.node('#new-client').value='Test client';c.node('#new-date').value='2026-10-27';
 for(let i=0;i<3;i++){const attempt=c.click('create-report');assert.equal(c.state.reports.length,0);assert.equal(JSON.parse(c.requests[i].options.body).state.reports.length,1);c.requests[i].reply(500);await attempt;assert.equal(c.state.reports.length,0);assert.equal(c.disk.reports.length,0);}
 const retry=c.click('create-report');c.requests[3].reply();await retry;assert.equal(c.state.reports.length,1);assert.equal(c.disk.reports.length,1);assert.equal(c.disk.reports[0].address,'Synthetic retry test');
});

test('draft commits serialize with autosave and preserve edits made while each request is pending',async()=>{
 const c=client();c.state.profile.name='Before autosave';c.h.changed();const first=c.h.saveNow();
 c.h.openFastNote('existing-fast');c.form={text:'Committed note'};const draft=c.h.saveLibraryNote();assert.equal(c.requests.length,1);
 c.state.profile.phone='Before draft snapshot';c.h.changed();c.requests[0].reply();await tick();assert.equal(c.requests.length,2);c.requests[1].reply();await first;await tick();assert.equal(c.requests.length,3);
 c.state.profile.email='after-snapshot@example.invalid';c.h.changed();const later=c.h.saveNow();c.requests[2].reply();await draft;await tick();assert.equal(c.requests.length,4);c.requests[3].reply();await later;
 assert.equal(c.disk.noteLibrary[0].text,'Committed note');assert.equal(c.disk.profile.name,'Before autosave');assert.equal(c.disk.profile.phone,'Before draft snapshot');assert.equal(c.disk.profile.email,'after-snapshot@example.invalid');assert.equal(c.h.revision,4);assert.equal(c.h.saved,c.h.dirty);
});

test('a queued autosave cannot publish a failed, cancelled draft',async()=>{
 const c=client();c.h.openFastNote('existing-fast');c.form={text:'Never commit this draft'};const draft=c.h.saveLibraryNote();c.state.profile.name='Retain this edit';c.h.changed();const autosave=c.h.saveNow();
 const rejected=Promise.all([assert.rejects(draft,/Simulated/),assert.rejects(autosave,/Simulated/)]);c.requests[0].reply(500);await rejected;await c.h.closeLibrary();const retry=c.h.saveNow();c.requests[1].reply();await retry;
 assert.equal(c.disk.noteLibrary[0].text,'Original.');assert.equal(c.disk.profile.name,'Retain this edit');
});

test('closing the page warns while a staged save is pending even with no earlier dirty changes',async()=>{
 const c=client();let prevented=false;const pending=c.h.commitWorkspaceEdit(s=>s.profile.name='Pending');assert.equal(c.h.dirty,c.h.saved);c.events.get('window:beforeunload')[0]({preventDefault(){prevented=true;}});assert.equal(prevented,true);c.requests[0].reply();await pending;
});

// Exercise the real Note dialog and serialized save queue with a controllable
// local server. Never read a user's database, photos or credentials.
function patchClient(){
 const c=client(),t=c.state.templates[0],s=t.sections[0];
 const note={id:'alpha',text:'Original.',origin:'checklist',location:'',category:categories[0],includeInSummary:true,sectionId:s.id,itemId:s.items[0].id,photos:[{src:'data:image/jpeg;base64,QUFB',caption:'Photo A'},{src:'data:image/jpeg;base64,QkJC',caption:'Photo B'}]};
 const r={id:'local',sections:structuredClone(t.sections),status:'draft',findings:[note,{...structuredClone(note),id:'bravo',text:'Still here.'}]};
 c.state.reports.push(r,{id:'history',notes:'NEVER UPLOAD IN A PATCH',findings:[]});
 Object.assign(c.context,{PhotoEditor:require('../app/public/photo-editor'),testNote:structuredClone(note)});
 vm.runInContext(`
  supportsNotePatch=true;route='editor';currentId='local';jumpTo=()=>{};
  noteEditor={reportId:currentId,draft:testNote,original:JSON.stringify(testNote),existing:true,photoDrafts:new Map(),origin:'check-finding-alpha',summaryOnly:false,busy:false};
  globalThis.noteSession=()=>noteEditor;
 `,c.context);
 c.node('#note-dialog').open=true;
 Object.assign(c,{r,draft:c.context.testNote,save:()=>c.context.saveNote(),session:c.context.noteSession,body:(n=0)=>JSON.parse(c.requests[n].options.body)});
 return c;
}
test('text edit sends one Note without photos or other reports, then preserves typing during a pending save',async()=>{
 const c=patchClient(),before=structuredClone(c.r.findings[0]);
 c.draft.text='Saved once.';const first=c.save();
 assert.equal(c.requests[0].url,'/api/note');assert.equal(c.requests[0].options.method,'PUT');
 assert.equal(c.body().keepPhotos,true);assert.equal(c.body().revision,0);assert.equal(c.body().existing,true);assert.equal(c.body().reportId,'local');
 assert.equal(c.body().note.photos,undefined);assert.doesNotMatch(c.requests[0].options.body,/NEVER UPLOAD|data:image|Still here/);
 assert.deepEqual(c.r.findings[0],before);c.draft.text='Edited again.';
 c.requests[0].reply();await first;
 assert.equal(c.r.findings[0].text,'Saved once.');assert.deepEqual(c.r.findings[0].photos,before.photos);
 assert.equal(c.context.noteChanged(),true);assert.equal(c.node('#note-dialog').open,true);
 const second=c.save();assert.equal(c.body(1).revision,1);c.requests[1].reply();await second;
 assert.equal(c.r.findings.length,2);assert.equal(c.r.findings[0].text,'Edited again.');assert.equal(c.node('#note-dialog').open,false);
});
test('unchanged Note skips the write without changing finalized status, even for mixed property ordering',async()=>{
 const c=patchClient();c.r.status='final';const before=structuredClone(c.r);
 const old=c.draft.text;delete c.draft.text;c.draft.text=old;
 await c.save();assert.equal(c.requests.length,0);assert.equal(c.session(),null);assert.equal(c.h.revision,0);assert.deepEqual(c.r,before);
});
test('new and edited photos, original sources, history, captions, and order cannot be elided',async()=>{
 for(const edit of [f=>f.photos.reverse(),f=>f.photos[1].caption='New caption',f=>f.photos[0].src='new',f=>f.photos[0].originalSrc='original',f=>f.photos[0].editHistory=[{shapes:[{x:1}]}],f=>f.photos.pop()]){
  const c=patchClient();edit(c.draft);const task=c.save();
  assert.equal(c.requests[0].url,'/api/note');assert.equal(c.body().keepPhotos,undefined);assert.deepEqual(c.body().note.photos,c.draft.photos);
  c.requests[0].reply();await task;assert.deepEqual(c.r.findings[0].photos,c.draft.photos);
 }
 const c=patchClient();c.draft.id='new-id';c.session().existing=false;const pending=c.save();
 assert.equal(c.body().existing,false);assert.deepEqual(c.body().note.photos,c.draft.photos);c.requests[0].reply();await pending;
 assert.equal(c.r.findings.length,3);assert.equal(c.r.findings.at(-1).id,'new-id');
});
test('a rejected or conflicted patch keeps its photos and draft for retry and never falls back to overwriting the workspace',async()=>{
 for(const status of [409,413,500]){
  const c=patchClient(),before=structuredClone(c.r);c.draft.text='Keep me.';c.draft.photos[0].caption='Keep me too.';
  const request=c.save();c.requests[0].reply(status);await assert.rejects(request,/Simulated/);
  assert.equal(c.requests.length,1);assert.equal(c.requests[0].url,'/api/note');assert.equal(c.h.revision,0);
  assert.deepEqual(c.r,before);assert.equal(c.session().busy,false);assert.equal(c.session().draft.photos[0].caption,'Keep me too.');
  const retry=c.save();c.requests[1].reply();await retry;assert.equal(c.r.findings[0].text,'Keep me.');assert.equal(c.session(),null);
 }
});
test('unrelated dirty changes, old servers, and pending AI previews use the complete staged save',async()=>{
 for(const setup of [c=>c.h.changed(),c=>vm.runInContext('supportsNotePatch=false',c.context),c=>{c.context.ReportAI={anyPending:true,forgetFinding(){}};},c=>{c.context.ReportAI={busy:true,forgetFinding(){}};}]){
  const c=patchClient();setup(c);const pending=c.save();assert.equal(c.requests[0].url,'/api/state');
  assert.equal(c.body().state.reports[1].notes,'NEVER UPLOAD IN A PATCH');c.requests[0].reply();await pending;
  assert.equal(c.h.saved,c.h.dirty);
 }
});
test('a queued Note patch uses the prior autosave revision and never marks subsequent edits saved',async()=>{
 const c=patchClient();c.h.changed();const first=c.h.saveNow();
 c.draft.text='After autosave.';const second=c.save();assert.equal(c.requests.length,1);
 c.requests[0].reply();await first;await tick();
 assert.equal(c.requests[1].url,'/api/note');assert.equal(c.body(1).revision,1);
 c.r.notes='Later edit';c.h.changed();const later=c.h.saveNow();
 c.requests[1].reply();await second;await tick();
 assert.equal(c.requests[2].url,'/api/state');assert.equal(c.body(2).revision,2);
 assert.equal(c.body(2).state.reports[0].notes,'Later edit');assert.equal(c.body(2).state.reports[0].findings[0].text,'After autosave.');
 c.requests[2].reply();await later;assert.equal(c.h.dirty,c.h.saved);
});
test('incremental refresh matches a full redraw across both summaries and System Checks while retaining unrelated photos on text edits',async t=>{
 const {JSDOM}=require('../scripts/editor/node_modules/jsdom');
 const c=patchClient(),r=c.r,dom=new JSDOM('<div id="save-status"></div><div id="review-results"></div><dialog id="note-dialog"></dialog><div id="view"></div>');
 t.after(()=>dom.window.close());
 const doc=dom.window.document,find=id=>doc.getElementById(id),view=find('view');
 find('note-dialog').close=()=>{};r.sections=r.sections.slice(0,1);r.sections[0].items=r.sections[0].items.slice(0,1);
 Object.assign(c.context,{document:doc,testRatings:require('../app/seed').ratings});
 vm.runInContext('ratings=testRatings;render=()=>{throw Error("Unexpected full report redraw");}',c.context);
 const markup=()=>'<div id="text-summary">'+c.context.renderTextSummary(r)+'</div><div id="photo-summary">'+c.context.renderPhotoSummary(r)+'</div><span id="finding-count">'+r.findings.length+' findings</span>'+c.context.renderSystemChecks(r);
 view.innerHTML=markup();
 const first=find('finding-alpha').querySelector('img'),second=find('check-finding-bravo').querySelector('img');
 async function update(item,existing=true){
  c.context.nextSession={reportId:r.id,draft:item,original:'',existing,photoDrafts:new Map(),origin:'finding-'+item.id,summaryOnly:item.origin==='summary',busy:false};
  vm.runInContext('noteEditor=nextSession;',c.context);
  const n=c.requests.length,task=c.save();assert.equal(c.requests[n].url,'/api/note');c.requests[n].reply();await task;
  const full=doc.createElement('div');full.innerHTML=markup();
  for(const id of ['text-summary','photo-summary','finding-count','system-checks'])assert.equal(find(id).outerHTML,full.querySelector('#'+id).outerHTML,id);
 }
 const draft=()=>structuredClone(r.findings[0]);
 await update({...draft(),text:'New <words> & details.'});
 assert.equal(find('finding-alpha').querySelector('img'),first);assert.equal(find('check-finding-bravo').querySelector('img'),second);
 assert.equal(find('review-results').hidden,true);
 await update({...draft(),id:'charlie'},false);
 await update({...draft(),id:'delta',origin:'summary',sectionId:undefined,itemId:undefined},false);
 await update({...draft(),id:'echo',sectionId:undefined,itemId:undefined,includeInSummary:false},false);
 await update({...draft(),includeInSummary:false});await update({...draft(),includeInSummary:true,category:categories[1]});
 await update({...draft(),location:'Different location',photos:draft().photos.reverse()});
});
