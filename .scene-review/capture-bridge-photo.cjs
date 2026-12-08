const {chromium}=require('C:/Users/liutq/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--allow-file-access-from-files']});
 const page=await browser.newPage({viewport:{width:2048,height:1195},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(process.cwd()+'/校园运动场场景还原.html').href+'#east-entry-bridge');
 await page.waitForFunction(()=>typeof sceneOptimization!=='undefined');
 await page.addStyleTag({content:'body > :not(#app){display:none!important}'});
 const variants=[['final',[98,18.3,47],[76.5,7.4,57],25]];
 for(const [name,eye,target,fov] of variants){
   const state=await page.evaluate(({eye,target,fov})=>{
     const a=eastCourtPlanPoint(eye[0],eye[2]),b=eastCourtPlanPoint(target[0],target[2]);
     camera.fov=fov;camera.updateProjectionMatrix();setView(a[0],eye[1],a[1],b[0],target[1],b[1]);
     camera.rotateZ(THREE.MathUtils.degToRad(6));sceneOptimization.update();renderer.render(scene,camera);
     return {eye:camera.position.toArray(),target:view.target.toArray(),fov,renderer:renderer.getContext().getParameter(renderer.getContext().RENDERER)};
   },{eye,target,fov});
   await page.screenshot({path:'.scene-review/bridge-photo-'+name+'.png'});
   console.log(name,JSON.stringify(state));
 }
 await page.setViewportSize({width:2048,height:850});
 await page.goto(pathToFileURL(process.cwd()+'/.scene-review/高二天桥实拍对照.html').href);
 await page.locator('img').evaluateAll(es=>Promise.all(es.map(e=>e.decode())));
 await page.screenshot({path:'.scene-review/高二天桥实拍对照.png',fullPage:true});
 console.log('PAGE_ERRORS',JSON.stringify(errors));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
