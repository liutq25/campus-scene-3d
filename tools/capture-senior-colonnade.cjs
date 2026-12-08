/* Three real camera views for the new ground-storey reference photographs. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const {chromium}=require('C:/Users/liutq/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'senior-review');
const views=[
 {id:'front',photo:'高三正门首层柱廊全景.jpg',size:[1536,850],eye:[-10,2.2,-36],target:[-15,5.5,-11],fov:44},
 {id:'close',photo:'高三正门首层柱梁近景.jpg',size:[1152,1051],eye:[-18,3.65,-26],target:[-18,6.6,-12],fov:61},
 {id:'left',photo:'高三上阶左转首层柱廊.jpg',size:[1365,1023],eye:[-15.5,3.65,-5.8],target:[25,3.45,-11.5],fov:55}
];
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const mode=process.argv[2]||'after';
 const entry=mode==='before'?path.join(root,'backups/2026-11-17_优化前_03/校园运动场场景还原.html'):path.join(root,'校园运动场场景还原.html');
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--allow-file-access-from-files']});
 const page=await browser.newPage({viewport:{width:1536,height:850},deviceScaleFactor:1}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{let s=341219;Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};});
 await page.goto(pathToFileURL(entry).href);await page.waitForFunction(()=>typeof sceneOptimization!=='undefined');
 await page.addStyleTag({content:'body > :not(#app){display:none!important}'});
 const captures=[];
 for(const v of views){
  await page.setViewportSize({width:v.size[0],height:v.size[1]});
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const c=await page.evaluate(v=>{
   const p=seniorWorldPoint(...v.eye),t=seniorWorldPoint(...v.target);renderer.setSize(...v.size);
   camera.fov=v.fov;camera.aspect=v.size[0]/v.size[1];camera.updateProjectionMatrix();setView(...p.toArray(),...t.toArray());
   sceneOptimization.update();if(campusWaterReflection)campusWaterReflection.update(camera);renderer.render(scene,camera);dirty=false;
   return {eye:p.toArray(),target:t.toArray(),fov:camera.fov,render:renderer.info.render};
  },v);
  await page.screenshot({path:path.join(out,`${v.id}-${mode}.png`)});captures.push({...v,...c});
 }
 const source=path.join(path.dirname(entry),'dist/campus.js');
 fs.writeFileSync(path.join(out,`${mode}-captures.json`),JSON.stringify({sourceSha256:crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex'),errors,captures},null,2));
 console.log(JSON.stringify({mode,errors,captures:captures.length}));await browser.close();if(errors.length)process.exit(1);
})().catch(e=>{console.error(e);process.exit(1);});
