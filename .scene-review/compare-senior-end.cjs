const {chromium}=require('C:/Users/liutq/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {pathToFileURL}=require('node:url'),fs=require('node:fs');
(async()=>{
  const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--allow-file-access-from-files']});
  const page=await browser.newPage({viewport:{width:2000,height:1400},deviceScaleFactor:1});
  await page.goto(pathToFileURL(process.cwd()+'/.scene-review/高三连楼平台对照.html').href);
  await page.waitForFunction(()=>window.comparison);
  const result=await page.evaluate(()=>window.comparison);
  fs.writeFileSync('.scene-review/高三连楼平台像素对照.json',JSON.stringify(result,null,2));
  await page.screenshot({path:'.scene-review/高三连楼平台对照.png',fullPage:true});
  console.log(JSON.stringify(result));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
