/* Reproducible real WebGL captures for the complete photo register. No image warp. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const {chromium}=require('C:/Users/liutq/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'photo-review');
(async()=>{
 const records=JSON.parse(fs.readFileSync(path.join(out,'register.json'),'utf8'));
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--allow-file-access-from-files']});
 const page=await browser.newPage({viewport:{width:1200,height:800},deviceScaleFactor:1}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.addInitScript(()=>{let seed=341219;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};});
 await page.goto(pathToFileURL(path.join(root,'校园运动场场景还原.html')).href);await page.waitForFunction(()=>typeof sceneOptimization!=='undefined');
 await page.addStyleTag({content:'body > :not(#app){display:none!important}'});
 for(const record of records){
  const c=JSON.parse(fs.readFileSync(path.resolve(root,record.config),'utf8'));
  const scale=Math.min(1,1536/Math.max(c.width,c.height)),width=Math.round(c.width*scale),height=Math.round(c.height*scale);
  await page.setViewportSize({width,height});
  // Resize handlers run on a later frame and reset the lens; settle them before fitting.
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const result=await page.evaluate(({c,width,height,scale})=>{
   const map=p=>{if(c.space==='east'){const q=eastCourtPlanPoint(p[0],p[2]);return[q[0],p[1],q[1]];}if(c.space==='senior')return seniorWorldPoint(...p).toArray();return p;};
   const eye=c.cameraSpace?map(c.eye):c.eye,target=c.cameraSpace?map(c.target):c.target;
   renderer.setSize(width,height);camera.fov=c.fov;camera.aspect=width/height;camera.updateProjectionMatrix();setView(...eye,...target);
   if(c.cx!==undefined)camera.projectionMatrix.elements[8]=1-2*c.cx*scale/width;
   if(c.cy!==undefined)camera.projectionMatrix.elements[9]=2*c.cy*scale/height-1;
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();if(c.roll)camera.rotateZ(c.roll);
   sceneOptimization.update();if(campusWaterReflection)campusWaterReflection.update(camera);renderer.render(scene,camera);dirty=false;
   const anchors=(c.anchors||[]).map(a=>{const world=map(a.world),p=new THREE.Vector3(...world).project(camera),pixel=[(p.x+1)*width/2,(1-p.y)*height/2],photo=a.photo.map(v=>v*scale);return{label:a.label,world,pixel,photo,error:Math.hypot(pixel[0]-photo[0],pixel[1]-photo[1])};});
   return{eye,target,fov:c.fov,roll:c.roll||0,cx:c.cx,cy:c.cy,scale,resolution:[width,height],anchors,appearance:campusAppearance,botanical:campusBotanicalDetail};
  },{c,width,height,scale});
  const stem=String(record.id).padStart(2,'0');await page.screenshot({path:path.join(out,stem+'-scene.png')});
  fs.writeFileSync(path.join(out,stem+'-capture.json'),JSON.stringify(result,null,2));
  console.log(JSON.stringify({id:record.id,photo:record.photo,anchors:result.anchors.length}));
 }
 const source=path.join(root,'dist/campus.js');fs.writeFileSync(path.join(out,'capture-run.json'),JSON.stringify({files:records.length,sourceSha256:crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex'),errors},null,2));
 await browser.close();if(errors.length)throw Error(errors.join('\n'));
})().catch(e=>{console.error(e);process.exit(1);});
