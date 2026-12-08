const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('C:/Users/liutq/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const root=path.resolve(__dirname,'..'),file=path.join(root,'photo-review/index.html'),errors=[];
 const photoReport=JSON.parse(fs.readFileSync(path.join(root,'photo-review/report.json'),'utf8'));
 const expected=photoReport.reviewedFiles;
 if(!Number.isInteger(expected)||expected<1||photoReport.photos.length!==expected)throw Error('Invalid photo report count');
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--allow-file-access-from-files']});
 const page=await browser.newPage({viewport:{width:1360,height:960}});page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(file).href);const count=await page.locator('#photo option').count();if(count!==expected)throw Error(`Incomplete register: ${count} of ${expected}`);
 for(const {id} of photoReport.photos){
  await page.selectOption('#photo',String(id));await page.locator('[data-mode="pair"]').click();
  await page.waitForFunction(()=>['reference','scene'].every(id=>{const im=document.getElementById(id);return im.complete&&im.naturalWidth>300;}));
  await page.locator('[data-mode="overlay"]').click();await page.waitForFunction(()=>{const im=document.getElementById('comparison');return im.complete&&im.naturalWidth>300;});
  if(await page.locator('#pair').isVisible())throw Error('Comparison mode did not hide pair');
  await page.locator('[data-mode="edges"]').click();await page.waitForFunction(()=>{const im=document.getElementById('comparison');return im.complete&&im.naturalWidth>300;});
 }
 await page.selectOption('#photo','17');await page.locator('[data-mode="pair"]').click();await page.waitForFunction(()=>document.getElementById('scene').complete);
 await page.screenshot({path:path.join(root,'photo-review/review-page.png')});
 const report={files:count,sourceSha256:photoReport.sourceSha256,modes:['pair','overlay','edges'],errors};fs.writeFileSync(path.join(root,'photo-review/browser-check.json'),JSON.stringify(report,null,2));
 await browser.close();if(errors.length)throw Error(errors.join('\n'));console.log(JSON.stringify(report));
})().catch(e=>{console.error(e);process.exit(1)});
