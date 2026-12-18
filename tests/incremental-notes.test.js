'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const {Worker}=require('node:worker_threads');
const {createApp,validateState}=require('../app/server');
const {seed}=require('../app/seed');
const {applyChange}=require('../app/note-store');
const {recovery,STEP,INTERVAL,DAYS,RECENT}=require('../app/recovery');
const {MAX_STATE_BYTES}=require('../app/public/workspace-limits');
const root=()=>fs.mkdtempSync(path.resolve('work','incremental-note-'));
const token='ef'.repeat(32),headers={'X-AI-Anode-Token':token,'Content-Type':'application/json'};
const src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a6c8AAAAASUVORK5CYII=';
const photo={src,caption:'Synthetic capture',originalSrc:src,editModel:{src,width:100,height:100,turns:0,shapes:[{type:'arrow',x1:5,y1:2,x2:35,y2:40,color:'#e02020',aiRunId:'one'}]},editHistory:[{turns:0,shapes:[]}]};
const first={id:'one',text:'Original',location:'Synthetic',origin:'summary',category:'Notes',includeInSummary:true,photos:[photo],aiAnnotation:{version:1,completed:true,runId:'one',photoCount:1}};
const stamp='2026-12-17T19:30:23.005Z';
function fixture(){
 const state=seed(),t=state.templates[0];state.profile.name='Synthetic Inspector';
 const r={id:'active',client:'Synthetic client',address:'Software test',date:'2026-12-17',email:'',phone:'',time:'',weather:'',notes:'',notice:'',scope:'Synthetic only',status:'final',inspector:{...state.profile},sections:structuredClone(t.sections),findings:[structuredClone(first)]};
 for(const s of r.sections)for(const i of s.items)i.rating='I';
 state.reports.push(r,{...structuredClone(r),id:'second'});validateState(state);return state;
}
function edit(revision=1,text='Edited 中文'){
 const {photos,...fields}=first;
 return {revision,existing:true,reportId:'active',note:{...fields,text},keepPhotos:true,updated:stamp};
}
function send(url,endpoint,data,method='PUT'){
 return fetch(url+'/api/'+endpoint,{method,headers,body:data&&JSON.stringify(data)});
}
async function setup(t){
 const dataDir=root(),app=createApp({dataDir,port:0,sessionToken:token}),url=await app.start(),state=fixture();
 t.after(()=>app.close());
 assert.equal((await send(url,'state',{state,revision:0})).status,200);
 return {app,dataDir,url,state,dir:path.join(dataDir,'backups')};
}
function files(dir){return fs.readdirSync(dir).filter(f=>f.endsWith('.json'));}
function snapshots(dir){return files(dir).map(file=>JSON.parse(fs.readFileSync(path.join(dir,file),'utf8')));}
test('note-only text commit leaves the base untouched, retains originals, checks revision and reaches every reader',async t=>{
 const {app,url,state,dir}=await setup(t);
 assert.equal((await (await send(url,'state',null,'GET')).json()).notePatch,true);
 const before=app.db.prepare('SELECT * FROM documents').get();
 const response=await send(url,'note',edit());assert.equal(response.status,200);assert.deepEqual(await response.json(),{revision:2});
 assert.deepEqual(app.db.prepare('SELECT * FROM documents').get(),before);
 assert.equal(app.db.prepare('SELECT COUNT(*) n FROM note_changes').get().n,1);
 assert.ok(!app.db.prepare('SELECT body FROM note_changes').get().body.includes(src));
 const target=state.reports[0];target.updated=stamp;target.status='draft';target.findings[0].text='Edited 中文';
 assert.deepEqual(app.read(),{state,revision:2});
 assert.equal((await send(url,'note',edit(1,'overwrite'))).status,409);
 assert.equal((await send(url,'state',{revision:1,state:fixture()})).status,409);
 assert.deepEqual((await (await send(url,'backup',null,'GET')).json()).state,state);
 assert.match(await (await send(url,'reports/active/html',null,'GET')).text(),/Edited 中文/);
 assert.equal(files(dir).length,1);
 assert.throws(()=>app.db.prepare('UPDATE documents SET revision=revision+1').run(),/latest AI anode/);
 assert.deepEqual(app.read().state,state);
 await app.close();const again=createApp({dataDir:app.dataDir,port:0});t.after(()=>again.close());
 assert.deepEqual(again.read(),{state,revision:2});assert.equal(again.db.prepare('SELECT COUNT(*) n FROM note_changes').get().n,0);
});
test('malformed or misaddressed changes cannot drop pictures or advance the revision',async t=>{
 const {app,url,state}=await setup(t);
 const p=edit();
 for(const body of [null,{...p,reportId:'missing'},{...p,existing:false},{...p,note:{...p.note,id:'missing'}},{...p,note:{...p.note,photos:[]}},
   {...p,keepPhotos:false},{...p,updated:'bad'},{...p,note:{...p.note,category:'bad'}},{...p,note:{...p.note,origin:'checklist',sectionId:'bad',itemId:'missing'}},
   {...p,note:{...p.note,photos:[{src:'not photo',caption:''}]},keepPhotos:false}]){
  const res=await send(url,'note',body);assert.ok([400,409].includes(res.status));assert.deepEqual(app.read(),{state,revision:1});
 }
 assert.equal((await fetch(url+'/api/note',{method:'PUT',body:JSON.stringify(p)})).status,401);
});
test('UTF-8 size accounting is exact for updates, omitted photos, custom fields and appends',()=>{
 let cur={state:fixture(),revision:1};cur.size=Buffer.byteLength(JSON.stringify(cur.state));
 for(const p of [edit(),{...edit(2),keepPhotos:false,note:{...first,text:'😊',extra:32}},{...edit(3),existing:false,keepPhotos:false,note:{...first,id:'two',text:'中文'}}]){
  const next=applyChange(cur,p,()=>{});assert.equal(next.size,Buffer.byteLength(JSON.stringify(next.state)));cur=next;
 }
 assert.throws(()=>applyChange({...cur,size:MAX_STATE_BYTES},edit(4,'larger'.repeat(100)),()=>{}),/100 MB/);
});
test('a stale writer against a second SQLite connection is rejected and retry keeps both notes',async t=>{
 const {app,url,dataDir}=await setup(t);
 const b=createApp({dataDir,port:0,sessionToken:token}),second=await b.start();t.after(()=>b.close());
 const add={...edit(),keepPhotos:false,existing:false,note:{...first,id:'added'}};
 const responses=await Promise.all([send(url,'note',edit()),send(second,'note',add)]);
 assert.deepEqual(responses.map(x=>x.status).sort(),[200,409]);
 assert.deepEqual(app.read(),b.read());
 const next=responses[0].ok?add:edit();
 assert.equal((await send(responses[0].ok?second:url,'note',{...next,revision:2})).status,200);
 const s=app.read();assert.deepEqual(s,b.read());assert.equal(s.state.reports[0].findings.length,2);assert.equal(s.revision,3);
 const full=structuredClone(s);full.state.reports[1].notes='Also kept';
 assert.equal((await send(url,'state',full)).status,200);assert.deepEqual(b.read().state,full.state);
});
test('failed commit rolls back both journal and tip, including during consolidation',async t=>{
 const {app,url,state}=await setup(t);
 app.db.exec("CREATE TRIGGER fail_tip BEFORE INSERT ON note_head BEGIN SELECT RAISE(ABORT,'simulate disk full'); END");
 assert.equal((await send(url,'note',edit())).status,500);
 assert.deepEqual(app.read(),{state,revision:1});assert.equal(app.db.prepare('SELECT COUNT(*) n FROM note_changes').get().n,0);
 app.db.exec('DROP TRIGGER fail_tip');
 assert.equal((await send(url,'note',edit())).status,200);
 const before=app.read();
 app.db.exec("CREATE TRIGGER fail_full BEFORE UPDATE ON documents BEGIN SELECT RAISE(ABORT,'simulate disk full'); END");
 const next=structuredClone(before);next.state.reports[0].notes='Do not publish on failure';
 assert.equal((await send(url,'state',next)).status,500);
 assert.deepEqual(app.read(),before);assert.equal(app.db.prepare('SELECT COUNT(*) n FROM note_changes').get().n,1);
 app.db.exec('DROP TRIGGER fail_full');assert.equal((await send(url,'state',next)).status,200);
});
test('recovery before removing a duplicate photo, pre-restore snapshot and same-size corrupt write protection',async t=>{
 const {app,url,dir}=await setup(t);
 const duplicate={...first,photos:[photo,{...photo,caption:'Separate copy'}],aiAnnotation:{...first.aiAnnotation,photoCount:2}};
 assert.equal((await send(url,'note',{...edit(),keepPhotos:false,note:duplicate})).status,200);
 const before=app.read(),write=fs.writeFileSync;
 try{
  fs.writeFileSync=function(file,data,opts){
   if(String(file).endsWith('.json.tmp')){data=Buffer.from(data);data[0]^=1;}
   return write.call(this,file,data,opts);
  };
  assert.equal((await send(url,'note',{...edit(2),keepPhotos:false,note:first})).status,500);
 }finally{fs.writeFileSync=write;}
 assert.deepEqual(app.read(),before);assert.equal(fs.readdirSync(dir).length,1);
 assert.equal((await send(url,'note',{...edit(2),keepPhotos:false,note:first})).status,200);
 const prior=snapshots(dir).find(s=>s.revision===2);assert.deepEqual(prior.state,before.state);
 assert.equal((await send(url,'note',edit(3,'Protect pending edit'))).status,200);
 const atRestore=app.read();assert.equal((await send(url,'restore',{revision:4,backup:prior},'POST')).status,200);
 assert.deepEqual(app.read().state,before.state);
 assert.deepEqual(snapshots(dir).find(s=>s.revision===4).state,atRestore.state);
 assert.ok(files(dir).some(n=>n.startsWith('backup-protected-')));
});
test('automatic backup count is bounded, and old, manual, changed and protected copies survive rotation',()=>{
 const dataDir=root(),db=new DatabaseSync(':memory:'),clock=Date.now,dir=path.join(dataDir,'backups');fs.mkdirSync(dir);
 const old=['backup-1797520345678-abcdef123456.json','manual.json','backup-auto-1797520345678-abcdef123456abcdef123456.json'];
 for(const file of old)fs.writeFileSync(path.join(dir,file),'preserve');
 const snap=recovery(db,dataDir);
 try{
  let now=1797520345000;Date.now=()=>now;
  const copy=(revision,protect=false)=>{const row=snap.write({revision,state:{revision}},protect);snap.committed(row,true);return row;};
  const protect=copy(0,true);const changed=copy(1);
  assert.equal(snap.due(1+STEP-1,now+INTERVAL-1),false);assert.equal(snap.due(1+STEP),true);assert.equal(snap.due(1,now+INTERVAL),true);
  fs.writeFileSync(changed.file,'replaced');assert.equal(snap.due(1),true);
  for(let i=2;i<82;i++){now+=12*3600000;copy(i);}
  for(const file of old)assert.equal(fs.readFileSync(path.join(dir,file),'utf8'),'preserve');
  assert.equal(fs.readFileSync(changed.file,'utf8'),'replaced');assert.ok(fs.existsSync(protect.file));
  const managed=files(dir).filter(n=>!old.includes(n)&&n.startsWith('backup-auto-')&&path.join(dir,n)!==changed.file);
  assert.ok(managed.length<=DAYS+RECENT&&managed.length>=DAYS);
  const revisions=managed.map(n=>JSON.parse(fs.readFileSync(path.join(dir,n))).revision);
  for(let i=82-RECENT;i<82;i++)assert.ok(revisions.includes(i));
 }finally{Date.now=clock;db.close();}
});
test('a long sequence compacts the journal without stale writes, backup storms or reordering',async t=>{
 const {app,url,dir,state}=await setup(t);
 for(let i=1;i<=69;i++){
  const res=await send(url,'note',edit(i,'edit '+i));assert.equal(res.status,200);
  assert.equal((await res.json()).revision,i+1);
 }
 assert.equal(files(dir).length,3);assert.equal(app.db.prepare('SELECT COUNT(*) n FROM note_changes').get().n,5);
 const after=app.read();assert.equal(after.state.reports[0].findings[0].text,'edit 69');
 assert.deepEqual(after.state.reports[1],state.reports[1]);assert.deepEqual(after.state.reports[0].findings[0].photos,[photo]);
 assert.equal((await send(url,'quit',{},'POST')).status,200);await app.close();
 assert.deepEqual(snapshots(dir).find(x=>x.revision===70).state,after.state);
});
async function crash(dataDir){
 const w=new Worker("const {workerData,parentPort}=require('node:worker_threads'); const app=require(workerData.server).createApp(workerData.options);app.start().then(url=>parentPort.postMessage(url))",
 {eval:true,workerData:{server:require.resolve('../app/server'),options:{dataDir,port:0,sessionToken:token}}});
 try{
  const url=await new Promise((resolve,reject)=>{w.once('message',resolve);w.once('error',reject);});
  assert.equal((await send(url,'state',{state:fixture(),revision:0})).status,200);
  assert.equal((await send(url,'note',edit())).status,200);
  assert.equal((await send(url,'note',{...edit(2),existing:false,keepPhotos:false,note:{...first,id:'after-crash'}})).status,200);
 }finally{await w.terminate();}
}
test('abrupt termination replays committed text and annotated photos then produces a standalone document',async t=>{
 const dataDir=root();await crash(dataDir);
 const app=createApp({dataDir,port:0});t.after(()=>app.close());
 const {state,revision}=app.read();assert.equal(revision,3);
 assert.equal(state.reports[0].findings[0].text,'Edited 中文');assert.deepEqual(state.reports[0].findings[1].photos,[photo]);
 assert.equal(app.db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
 assert.equal(app.db.prepare('SELECT COUNT(*) n FROM note_changes').get().n,0);
 assert.deepEqual(JSON.parse(app.db.prepare('SELECT json FROM documents').get().json),state);
});
test('missing or corrupt journal records stop startup without overwriting the last valid document',async()=>{
 for(const sql of ["UPDATE note_changes SET body='{}' WHERE revision=2",'DELETE FROM note_changes WHERE revision=3']){
  const dataDir=root();await crash(dataDir);const file=path.join(dataDir,'ai-anode.sqlite');
  const db=new DatabaseSync(file);db.exec(sql);db.close();
  assert.throws(()=>createApp({dataDir,port:0}),/Damaged AI anode note journal|Incomplete saved notes/);
  const verify=new DatabaseSync(file,{readOnly:true});
  assert.equal(verify.prepare('SELECT revision FROM documents').get().revision,1);verify.close();
 }
});
