'use strict';
const {createHash}=require('node:crypto');
const {recovery,INTERVAL}=require('./recovery');
const {migrateState}=require('./migrate');
const limits=require('./public/workspace-limits');
const bytes=value=>Buffer.byteLength(JSON.stringify(value));
const checksum=(revision,body)=>createHash('sha256').update(String(revision)+'\n').update(body).digest('hex');
function fail(message,status=400){throw Object.assign(Error(message),{status});}
function conflict(){fail('Another window has saved newer data. Use Back up data to export this window before refreshing.',409);}
function photoLoss(before,after){
 if(before===after)return false;
 if(before.length>after.length)return true;
 // Match each copy separately. Two photos can share a source but have
 // independent captions, annotations and undo history.
 const remaining=after.slice();
 for(const old of before){
  const match=remaining.findIndex(next=>[old.src,old.originalSrc,old.editModel?.src].every(src=>
   !src||src===next.src||src===next.originalSrc||src===next.editModel?.src));
  if(match<0)return true;
  remaining.splice(match,1);
 }
 return false;
}
function needsRecovery(old,next){
 if(JSON.stringify(old.profile)!==JSON.stringify(next.profile))return true;
 const missing=(a,b)=>{const ids=new Set((b||[]).map(i=>i.id));return (a||[]).some(i=>!ids.has(i.id));};
 const sectionsRemoved=(a,b)=>{
  const sections=new Map(b.sections.map(s=>[s.id,s]));
  return a.sections.some(s=>!sections.has(s.id)||missing(s.items,sections.get(s.id).items));
 };
 const templates=new Map(next.templates.map(t=>[t.id,t]));
 if(old.templates.some(t=>!templates.has(t.id)||sectionsRemoved(t,templates.get(t.id)))||missing(old.noteLibrary,next.noteLibrary))return true;
 const reports=new Map(next.reports.map(r=>[r.id,r]));
 for(const r of old.reports){
  const target=reports.get(r.id);
  if(!target||sectionsRemoved(r,target))return true;
  const notes=new Map(target.findings.map(f=>[f.id,f]));
  for(const f of r.findings){
   const after=notes.get(f.id);
   if(!after||photoLoss(f.photos,after.photos))return true;
  }
 }
 return false;
}

// Compute the exact UTF-8 size delta without serializing any other reports.
// With keepPhotos the same array remains on both sides and cancels out.
function applyChange(current,change,validateFindings){
 const {state,revision,size}=current;
 const {reportId,existing,updated,note,keepPhotos=false}=change;
 if(typeof existing!=='boolean'||typeof keepPhotos!=='boolean'||typeof reportId!=='string'||
   !note||typeof note!=='object'||Array.isArray(note)||typeof note.id!=='string'||
   typeof updated!=='string'||updated.length>40||!Number.isFinite(Date.parse(updated)))fail('Invalid note change.');
 const ri=state.reports.findIndex(r=>r.id===reportId);
 if(ri<0)fail('The report no longer exists.',409);
 const report=state.reports[ri],index=report.findings.findIndex(f=>f.id===note.id);
 const old=report.findings[index];
 if(existing!==(index>=0))conflict();
 if(!existing&&report.findings.length>=2000)fail('Invalid findings list.');
 if(keepPhotos&&(!existing||Object.hasOwn(note,'photos')))fail('Invalid photo reference.');
 const item=keepPhotos?{...note,photos:old.photos}:note;
 validateFindings({sections:report.sections,findings:[item]});
 if(!item.text.trim()&&!item.photos.length)fail('Enter a note or add a photo before saving.');
 const measure=f=>bytes(keepPhotos?{...f,photos:[]}:f);
 const delta=measure(item)-(old?measure(old):0)+(!old&&report.findings.length?1:0)
  +bytes({status:'draft',updated})-bytes({status:report.status,updated:report.updated});
 if(size+delta>limits.MAX_STATE_BYTES)fail('The workspace exceeds the 100 MB data limit. Reduce its size before saving or restoring.',413);
 const findings=report.findings.slice();
 findings[old?index:findings.length]=item;
 const reports=state.reports.slice();
 reports[ri]={...report,findings,status:'draft',updated};
 return {revision:revision+1,state:{...state,reports},size:size+delta,
  destructive:!!(old&&!keepPhotos&&photoLoss(old.photos,item.photos))};
}

function createNoteStore(db,dataDir,validateState,validateFindings){
 // Revisioned changes live in the SAME durable SQLite transaction domain as the
 // base document. No save is acknowledged until COMMIT. A legacy writer must
 // never silently replace a document with outstanding changes after a crash.
 db.exec("PRAGMA synchronous=FULL; CREATE TABLE IF NOT EXISTS note_changes(revision INTEGER PRIMARY KEY, body TEXT NOT NULL, checksum TEXT NOT NULL);"+
  "CREATE TABLE IF NOT EXISTS note_head(id INTEGER PRIMARY KEY CHECK(id=1),revision INTEGER NOT NULL,bytes INTEGER NOT NULL);"+
  "CREATE TRIGGER IF NOT EXISTS protect_pending_notes BEFORE UPDATE ON documents WHEN EXISTS (SELECT 1 FROM note_changes) BEGIN SELECT RAISE(ABORT, 'Open the latest AI anode to recover saved notes.'); END;");
 const snapshots=recovery(db,dataDir);
 const version=db.prepare('SELECT revision, total_changes() AS changes, (SELECT data_version FROM pragma_data_version) AS external FROM documents WHERE id=1');
 const base=db.prepare('SELECT revision,json FROM documents WHERE id=1');
 const entries=db.prepare('SELECT * FROM note_changes ORDER BY revision');
 const append=db.prepare('INSERT INTO note_changes VALUES(?,?,?)');
 const head=db.prepare('SELECT revision,bytes FROM note_head WHERE id=1');
 const mark=db.prepare('INSERT OR REPLACE INTO note_head VALUES(1,?,?)');
 const replace=db.prepare('UPDATE documents SET revision=?,json=? WHERE id=1 AND revision=?');
 let cache=null,stamp,deadline;
 const marker=()=>JSON.stringify(version.get());
 function get(){
  const same=marker();
  if(cache&&same===stamp)return cache;
  const row=base.get();
  const state=JSON.parse(row.json);
  let snapshot={revision:row.revision,state,size:bytes(state),journalBytes:0,baseRevision:row.revision};
  for(const entry of entries.iterate()){
   if(entry.revision!==snapshot.revision+1||checksum(entry.revision,entry.body)!==entry.checksum)throw Error('Damaged AI anode note journal. No changes were discarded.');
   const patch=JSON.parse(entry.body);
   if(patch.revision!==snapshot.revision)throw Error('Invalid saved note revision.');
   const next=applyChange(snapshot,patch,validateFindings);
   snapshot={...next,baseRevision:row.revision,journalBytes:snapshot.journalBytes+Buffer.byteLength(entry.body)};
  }
  const tip=head.get();
  if(tip?tip.revision!==snapshot.revision||tip.bytes!==snapshot.size:snapshot.revision!==snapshot.baseRevision)
   throw Error('Incomplete saved notes. The AI anode workspace was left intact for recovery.');
  stamp=same;cache=snapshot;
  return snapshot;
 }
 function transaction(write,operation){
  db.exec(write?'BEGIN IMMEDIATE':'BEGIN');
  try{
   const result=operation(get());
   const nextStamp=result?.next?marker():null;
   db.exec('COMMIT');
   if(result?.next){cache=result.next;stamp=nextStamp;}
   return result;
  }catch(err){
   if(db.isTransaction)db.exec('ROLLBACK');
   cache=null;
   throw err;
  }
 }
 function read(){
  const snap=transaction(false,cur=>cur);
  return {revision:snap.revision,state:structuredClone(snap.state)};
 }
 function compact(snapshot,json){
  db.exec('DELETE FROM note_changes; DELETE FROM note_head');
  if(replace.run(snapshot.revision,json,snapshot.baseRevision).changes!==1)conflict();
  return {...snapshot,baseRevision:snapshot.revision,journalBytes:0};
 }
 function stringify(s){
  try{return limits.stateJSON(s);}catch(error){fail(error.message,413);}
 }
 function schedule(){
  if(deadline)return;
  deadline=setTimeout(()=>{
   deadline=null;
   try{flush();}catch{if(snapshots.hasChanges())schedule();}
  },INTERVAL);
  deadline.unref();
 }
 function saved({next,copy}){
  snapshots.committed(copy,true);
  if(copy){clearTimeout(deadline);deadline=null;}
  schedule();
  return {revision:next.revision};
 }
 function save(state,revision,kind='edit'){
  migrateState(state);validateState(state);
  const json=stringify(state);
  return saved(transaction(true,current=>{
   if(revision!==current.revision)conflict();
   const protect=kind==='restore'||kind==='migration';
   const copy=(protect||snapshots.due(revision)||needsRecovery(current.state,state))?snapshots.write(current,protect):null;
   const next=compact({state,revision:revision+1,size:Buffer.byteLength(json),baseRevision:current.baseRevision},json);
   return {next,copy};
  }));
 }
 function saveNote(body){
  if(!body||typeof body!=='object')fail('Invalid note request.');
  const {revision,reportId,existing,note,updated,keepPhotos=false}=body;
  return saved(transaction(true,current=>{
   if(revision!==current.revision)conflict();
   const patch={revision,reportId,existing,note,updated,keepPhotos};
   const change=applyChange(current,patch,validateFindings);
   const copy=(change.destructive||snapshots.due(revision))?snapshots.write(current):null;
   const json=JSON.stringify(patch);
   let next={...change,baseRevision:current.baseRevision,journalBytes:current.journalBytes+Buffer.byteLength(json)};
   if(next.revision-next.baseRevision>=64||next.journalBytes>32*1024*1024)next=compact(next,stringify(next.state));
   else{
    append.run(next.revision,json,checksum(next.revision,json));
    mark.run(next.revision,next.size);
   }
   return {next,copy};
  }));
 }
 function flush(){
  const {copy}=transaction(true,current=>{
   const copy=snapshots.hasChanges()?snapshots.write(current):null;
   const next=current.revision!==current.baseRevision?compact(current,stringify(current.state)):current;
   return {next,copy};
  });
  snapshots.committed(copy,false);clearTimeout(deadline);deadline=null;
 }
 function close(){
  clearTimeout(deadline);deadline=null;
  // Programmatic shutdown may follow a simulated failed backup. A committed
  // journal is already durable and can be recovered on the next startup.
  if(cache&&cache.revision!==cache.baseRevision){
   try{transaction(true,cur=>({next:compact(cur,stringify(cur.state))}));}
   catch{console.warn('AI anode will replay committed notes on the next launch.');}
  }
 }
 const initial=read();
 if(migrateState(initial.state))save(initial.state,initial.revision,'migration');
 else if(cache.revision!==cache.baseRevision)flush();
 return {read,save,saveNote,flush,close};
}
module.exports={createNoteStore,applyChange};
