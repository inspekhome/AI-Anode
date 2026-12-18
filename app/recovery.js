'use strict';
const fs=require('node:fs'),path=require('node:path');
const {randomBytes,createHash}=require('node:crypto');

const INTERVAL=15*60*1000,STEP=25,RECENT=10,DAYS=14;
const digest=data=>createHash('sha256').update(data).digest('hex');
function fileDigest(file){
 const fd=fs.openSync(file,'r'),hash=createHash('sha256'),chunk=Buffer.allocUnsafe(1024*1024);
 try{
  for(let n;(n=fs.readSync(fd,chunk,0,chunk.length,null))>0;)hash.update(chunk.subarray(0,n));
  return hash.digest('hex');
 }finally{fs.closeSync(fd);}
}
const managed=/^backup-auto-\d{13}-[a-f0-9]{24}\.json$/;
function recovery(db,dataDir){
 const dir=path.join(dataDir,'backups');
 db.exec('CREATE TABLE IF NOT EXISTS ai_recovery_files (name TEXT PRIMARY KEY, created INTEGER NOT NULL, checksum TEXT NOT NULL, size INTEGER NOT NULL, modified REAL NOT NULL)');
 let last=null,dirty=false;
 function matches(stat,row){
  return stat?.isFile()&&!stat.isSymbolicLink()&&stat.size===row.size&&stat.mtimeMs===row.modified;
 }
 function due(revision,now=Date.now()){
  return !last||now<last.time||now-last.time>=INTERVAL||revision-last.revision>=STEP||
   !matches(fs.lstatSync(last.file,{throwIfNoEntry:false}),last);
 }
 // All snapshots are standalone Restore backup files. Only registered, unmodified
 // auto snapshots are eligible for rotation. Never sweep the backup directory.
 function write(snapshot,protectedCopy=false){
  const time=Date.now();
  const name='backup-'+(protectedCopy?'protected':'auto')+'-'+time+'-'+randomBytes(12).toString('hex')+'.json';
  const file=path.join(dir,name),temp=file+'.tmp';
  fs.mkdirSync(dir,{recursive:true});
  if(fs.lstatSync(dir).isSymbolicLink())throw Error('The automatic backup folder must be a local directory.');
  const copy=Buffer.from(JSON.stringify({format:'soloinspect-backup',created:new Date(time).toISOString(),revision:snapshot.revision,state:snapshot.state}));
  const expected=digest(copy);
  try{
   fs.writeFileSync(temp,copy,{flag:'wx',flush:true});
   if(fs.statSync(temp).size!==copy.length||fileDigest(temp)!==expected)throw Error('Incomplete automatic backup.');
   fs.renameSync(temp,file);
  }catch(err){try{fs.unlinkSync(temp);}catch{}throw err;}
  const {size,mtimeMs:modified}=fs.lstatSync(file);
  if(!protectedCopy)db.prepare('INSERT INTO ai_recovery_files VALUES(?,?,?,?,?)').run(name,time,expected,size,modified);
  return {file,time,revision:snapshot.revision,protectedCopy,size,modified};
 }
 function rotate(){
  if(fs.lstatSync(dir).isSymbolicLink())return;
  const rows=db.prepare('SELECT * FROM ai_recovery_files ORDER BY created DESC,rowid DESC').all();
  const days=new Set(),forget=db.prepare('DELETE FROM ai_recovery_files WHERE name=?');
  let kept=0;
  for(const row of rows){
   if(!managed.test(row.name))continue;
   const file=path.join(dir,row.name);
   try{
    const stat=fs.lstatSync(file,{throwIfNoEntry:false});
    if(!stat){forget.run(row.name);continue;}
    // Files modified outside the app must not displace an intact daily copy.
    if(!matches(stat,row))continue;
    const day=new Date(row.created).toDateString();
    const daily=days.size<DAYS&&!days.has(day);
    if(daily)days.add(day);
    if(++kept<=RECENT||daily)continue;
    if(fileDigest(file)!==row.checksum)continue;
    fs.unlinkSync(file);forget.run(row.name);
   }catch{/* Preserve files that cannot be safely retired. Retry next time. */}
  }
 }
 function committed(copy,changed){
  if(copy)last=copy;
  if(changed)dirty=true;
  else if(copy)dirty=false;
  if(copy&&!copy.protectedCopy)try{rotate();}catch{/* Cleanup never invalidates a committed save. */}
 }
 return {due,write,committed,hasChanges:()=>dirty};
}
module.exports={recovery,INTERVAL,STEP,RECENT,DAYS};
