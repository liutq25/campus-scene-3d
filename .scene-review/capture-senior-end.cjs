const {chromium}=require('C:/Users/liutq/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--allow-file-access-from-files']});
  const page=await browser.newPage({viewport:{width:2188,height:1320},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(process.cwd()+'/校园运动场场景还原.html').href);
  await page.waitForFunction(()=>typeof sceneOptimization!=='undefined');
  await page.addStyleTag({content:'body > :not(#app){display:none!important}'});
  const data=await page.evaluate(()=>{
    const eye=seniorWorldPoint(-110,50,-105),target=seniorWorldPoint(-55,13,16);
    camera.fov=23;camera.updateProjectionMatrix();setView(eye.x,eye.y,eye.z,target.x,target.y,target.z);
    sceneOptimization.update();renderer.render(scene,camera);
    const part=scene.getObjectByName('高三楼平行两翼最右端连接楼');
    return {connector:part&&part.userData.endConnector,eye:eye.toArray(),target:target.toArray()};
  });
  await page.screenshot({path:'.scene-review/高三连楼平台斜视.png'});
  console.log(JSON.stringify({data,errors}));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
