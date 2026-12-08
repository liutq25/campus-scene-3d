const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('C:/Users/liutq/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'..');
const views=[
 {name:'bridge',eye:[98,18.3,47],target:[76.5,7.4,57],fov:35,space:'east'},
 {name:'lake',eye:[87,6.5,67.7],target:[104.1,10.5,48.5],fov:54,space:'east'},
 {name:'field',eye:[25,9,-24],target:[96,10,40],fov:54},
 {name:'senior',eye:[35,35,15],target:[0,15,116],fov:54}
];
(async()=>{
 const profile=process.argv[2]||'original',out=path.resolve(process.argv[3]||'.scene-review/vork-upgrade'),file=path.resolve(process.argv[4]||'校园运动场场景还原.html');fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--allow-file-access-from-files']});
 const page=await browser.newPage({viewport:{width:1200,height:800},deviceScaleFactor:1}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{let s=341219;Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};});
 await page.goto(pathToFileURL(file).href+'?appearance='+profile);await page.waitForFunction(()=>typeof sceneOptimization!=='undefined');
 await page.addStyleTag({content:'body > :not(#app){display:none!important}'});
 if(process.env.CAMPUS_SHADOW==='vsm')await page.evaluate(()=>{renderer.shadowMap.type=THREE.VSMShadowMap;sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapPass?.dispose();sun.shadow.mapPass=null;sun.shadow.radius=3;sun.shadow.blurSamples=6;sun.shadow.bias=-.0001;sun.shadow.normalBias=.03;renderer.shadowMap.needsUpdate=true;});
 const records=[];
 for(const v of views){const state=await page.evaluate(v=>{
  const map=p=>{if(v.space==='east'){const q=eastCourtPlanPoint(p[0],p[2]);return[q[0],p[1],q[1]];}return p;};
  const eye=map(v.eye),target=map(v.target);camera.fov=v.fov;camera.updateProjectionMatrix();setView(...eye,...target);sceneOptimization.update();if(typeof campusWaterReflection!=='undefined'&&campusWaterReflection)campusWaterReflection.update(camera);renderer.render(scene,camera);dirty=false;
  return {name:v.name,eye,target,fov:v.fov,aspect:camera.aspect,info:renderer.info.render,appearance:typeof campusAppearance==='undefined'?null:campusAppearance};
 },v);records.push(state);await page.screenshot({path:path.join(out,profile+'-'+v.name+'.png')});}
 fs.writeFileSync(path.join(out,profile+'-views.json'),JSON.stringify({errors,views:records},null,2));
 if(errors.length)throw Error(errors.join('\n'));console.log(JSON.stringify({profile,errors,views:records.map(v=>({name:v.name,calls:v.info.calls}))}));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
