const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('C:/Users/liutq/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--allow-file-access-from-files']});
 const page=await browser.newPage({viewport:{width:1500,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.resolve('vork-campus/index.html')).href);
 for(const view of ['lake','bridge','field','senior']){
  await page.locator('#view').selectOption(view);await page.locator('img').evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
  assert(await page.locator('#renderInfo').textContent());
  assert(await page.locator('img').evaluateAll(images=>images.every(i=>i.naturalWidth>=900)));
 }
 await page.locator('#view').selectOption('lake');await page.locator('img').evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
 await page.screenshot({path:'.scene-review/vork-upgrade/review-page.png',fullPage:true});
 assert.equal(errors.length,0);fs.writeFileSync('.scene-review/vork-upgrade/review-page-check.json',JSON.stringify({errors,viewsChecked:4,allImagesLoaded:true,renderStatisticsShown:true},null,2));
 console.log(JSON.stringify({errors,viewsChecked:4,allImagesLoaded:true}));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
