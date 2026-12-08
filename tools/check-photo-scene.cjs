const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'),out=path.join(root,'.scene-review/full-photo-audit/checks');fs.mkdirSync(out,{recursive:true});
const tests=['first-person','east-entry-bridge','east-inner','east-terrace-door','history-museum','junior-photo','junior-platform','south-aerial','render-batches'];
const results=[];
for(const name of tests){
 if(name==='south-aerial'){
  const prep=cp.spawnSync(process.execPath,[path.join(root,'.scene-review/inspect-scene.cjs'),path.join(root,'校园运动场场景还原.html'),path.join(out,name),'campus'],{cwd:root,encoding:'utf8',maxBuffer:24*1024*1024});
  if(prep.status!==0)throw Error(prep.stderr);
 }
 const args=name==='south-aerial'?[path.join(out,name)]:[path.join(root,'校园运动场场景还原.html'),path.join(out,name)];
 const r=cp.spawnSync(process.execPath,[path.join(root,'.scene-review/test-'+name+'.cjs'),...args],{cwd:root,encoding:'utf8',maxBuffer:24*1024*1024});
 fs.writeFileSync(path.join(out,name+'.log'),r.stdout+'\n'+r.stderr);
 const result={test:name,pass:r.status===0,exitCode:r.status,log:name+'.log'};results.push(result);console.log(JSON.stringify(result));
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({allPassed:results.every(r=>r.pass),results},null,2));
if(results.some(r=>!r.pass))process.exit(1);
