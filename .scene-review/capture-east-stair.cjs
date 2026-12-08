const {chromium}=require('C:/Users/liutq/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {pathToFileURL}=require('node:url'),fs=require('node:fs');
(async()=>{
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const page=await browser.newPage({viewport:{width:1728,height:1436},deviceScaleFactor:1});
page.on('pageerror',e=>console.log('PAGE_ERROR',e.message));
await page.goto(pathToFileURL(process.cwd()+'/校园运动场场景还原.html').href+'#east-open-link');await page.waitForFunction(()=>typeof sceneOptimization!=='undefined');
await page.addStyleTag({content:'body > :not(#app){display:none!important}'});
const anchors=await page.evaluate(()=>[...[18.02,14.42,10.82].flatMap(y=>[45.2,51.4,60.7].map(z=>{const p=eastCourtPlanPoint(101.5,z);return [p[0],y,p[1]]})),...[3.62,21.72].map(y=>{const p=eastCourtPlanPoint(101.5,45.2);return [p[0],y,p[1]]})]);fs.writeFileSync('.scene-review/east-stair-anchors.json',JSON.stringify(anchors));
const fitted=process.argv[2]==='final'?JSON.parse(fs.readFileSync('.scene-review/east-stair-alignment.json','utf8')):null;
const variants=fitted?[['final',fitted.eye,fitted.target,fitted.fov]]:[['e',[87,5.4,55],[104,13.8,52.2],45],['f',[87,6.5,55],[104,13.8,52.2],45]];
for(const [name,eye,target,fov] of variants){
if(fitted){await page.evaluate(c=>{setView(...c.eye,...c.target);camera.fov=c.fov;camera.updateProjectionMatrix();camera.projectionMatrix.elements[9]=2*c.cy/1436-1;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();camera.rotateZ(c.roll);sceneOptimization.update();renderer.render(scene,camera);},fitted);await page.screenshot({path:'.scene-review/east-stair-final.png'});continue;}
const state=await page.evaluate(({eye,target,fov})=>{const a=eastCourtPlanPoint(eye[0],eye[2]),b=eastCourtPlanPoint(target[0],target[2]);setView(a[0],eye[1],a[1],b[0],target[1],b[1]);camera.fov=fov;camera.updateProjectionMatrix();sceneOptimization.update();renderer.render(scene,camera);return {eye:camera.position.toArray(),target:view.target.toArray(),fov};},{eye,target,fov});
await page.screenshot({path:'.scene-review/east-stair-'+name+'.png'});console.log(name,JSON.stringify(state));
}
if(fitted){
 await page.setViewportSize({width:2000,height:1000});await page.goto(pathToFileURL(process.cwd()+'/.scene-review/高二东梯实拍像素对照.html').href);
 const metrics=await page.evaluate(()=>window.qaReady);fs.writeFileSync('.scene-review/east-stair-pixel-metrics.json',JSON.stringify(metrics,null,2));
 await page.screenshot({path:'.scene-review/高二东梯实拍像素对照.png',fullPage:true});console.log('PIXEL_COMPARISON',JSON.stringify(metrics));
}
await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
