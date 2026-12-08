const fs=require('fs'),vm=require('vm'),assert=require('assert');
const {ctx,THREE,sandbox,elements,events}=require('./inspect-scene.cjs');
const get=code=>vm.runInContext(code,ctx);
const controller=get('firstPerson');
const buildStart=Date.now(),world=controller.getWorld();
console.log('COLLISION',JSON.stringify({...world.stats,buildMs:Date.now()-buildStart}));
const senior=(x,y,z)=>get(`seniorWorldPoint(${x},${y},${z})`);
const results=[];
function record(name,fn){try{const detail=fn();results.push({name,pass:true,detail});console.log('PASS',name,JSON.stringify(detail));}catch(error){results.push({name,pass:false,error:error.message});console.log('FAIL',name,error.message);}}
function bodyAt(p,maxY=p.y+0.7){const b=world.createBody(p);const y=world.support(p.x,p.z,maxY,p.y-0.6);if(Number.isFinite(y))b.position.y=y;return b;}
function walkTo(body,target,maxDistance=0.048){
  const start=body.position.clone(),n=Math.ceil(Math.hypot(target.x-start.x,target.z-start.z)/maxDistance);
  let highest=body.position.y;const samples=[];
  for(let i=0;i<n+40;i++){const d=target.clone().sub(body.position);d.y=0;const l=d.length();if(l<.015)break;d.multiplyScalar(Math.min(maxDistance,l)/l);world.move(body,d.x,d.z,.012);highest=Math.max(highest,body.position.y);if(i%50===0)samples.push(body.position.toArray());}
  const remaining=Math.hypot(body.position.x-target.x,body.position.z-target.z);
  return {remaining,highest,end:body.position.toArray(),samples};
}
record('14级弧形台阶接入门厅并平齐通往银杏内院与二排走廊',()=>{
  const b=bodyAt(senior(-18,0.2,-29)),landing=walkTo(b,senior(-18,0,-17));
  assert(landing.remaining<.15,JSON.stringify(landing));assert(Math.abs(b.position.y-2.035)<.04,JSON.stringify(landing));
  const corridor=walkTo(b,senior(-18,0,2.0));assert(corridor.remaining<.18,JSON.stringify(corridor));
  assert(Math.abs(b.position.y-2.035)<.05,JSON.stringify(corridor));
  const east=walkTo(b,senior(46.8,0,2.0));assert(east.remaining<.20,JSON.stringify(east));
  const northSouth=walkTo(b,senior(46.8,0,26.3));assert(northSouth.remaining<.20,JSON.stringify(northSouth));
  const secondRow=walkTo(b,senior(-18,0,26.3));assert(secondRow.remaining<.20,JSON.stringify(secondRow));
  assert(Math.abs(b.position.y-2.035)<.05,JSON.stringify(secondRow));return {landing,corridor,secondRow};
});
record('高一平台东侧、后沿及原带棚楼梯可连续上下',()=>{
  const routes=[];
  for(const r of [{x:77,z0:-73,z1:-92,base:.14},{x:16,z0:-117.25,z1:-108.5,base:2.6}]){
    const b=bodyAt(new THREE.Vector3(r.x,r.base,r.z0));const up=walkTo(b,new THREE.Vector3(r.x,0,r.z1));
    assert(up.remaining<.2,JSON.stringify(up));assert(Math.abs(b.position.y-3.4)<.06,JSON.stringify(up));
    const down=walkTo(b,new THREE.Vector3(r.x,0,r.z0));assert(down.remaining<.2,JSON.stringify(down));
    assert(r.base<1?b.position.y<.20:Math.abs(b.position.y-r.base)<.06,JSON.stringify(down));routes.push({x:r.x,up:up.end,down:down.end});
  }
  const b=bodyAt(new THREE.Vector3(-42.1,.14,-110));const up=walkTo(b,new THREE.Vector3(-30.8,0,-110));
  assert(up.remaining<.2,JSON.stringify(up));assert(Math.abs(b.position.y-2.605)<.05);const down=walkTo(b,new THREE.Vector3(-42.1,0,-110));
  assert(down.remaining<.2,JSON.stringify(down));routes.push({covered:true,up:up.end,down:down.end});return routes;
});
record('高三首层柱廊与银杏内院全程平齐敞开联通',()=>{
  const b=bodyAt(senior(-27,2.035,-1.0),2.15);
  const cross=walkTo(b,senior(-27,0,2.0));
  assert(cross.remaining<.15,JSON.stringify(cross));
  assert(Math.abs(b.position.y-2.035)<.05,'穿过内院连接区时跌落楼层');
  return {cross};
});
record('风雨操场敞开侧可进入、实体墙不可穿过',()=>{
  const b=bodyAt(new THREE.Vector3(-48,.14,0)),entry=walkTo(b,new THREE.Vector3(-70,0,0));assert(entry.remaining<.2,JSON.stringify(entry));
  const wall=walkTo(b,new THREE.Vector3(-114,0,0));assert(b.position.x> -108.1,JSON.stringify(wall));return {entry,wall};
});
record('风雨操场45级外楼梯可以走到屋顶',()=>{
  const b=bodyAt(new THREE.Vector3(-80,.1,89)),route=walkTo(b,new THREE.Vector3(-80,0,72));
  assert(route.remaining<.2,JSON.stringify(route));assert(Math.abs(b.position.y-9.02)<.12,JSON.stringify(route));return route;
});
record('风雨操场26级室内楼梯接入高三楼连廊',()=>{
  const b=bodyAt(new THREE.Vector3(-55,.06,58.8));const steps=walkTo(b,new THREE.Vector3(-55,0,71));
  assert(steps.remaining<.2,JSON.stringify(steps));assert(Math.abs(b.position.y-4.325)<.05,JSON.stringify(steps));
  const bridge=walkTo(b,senior(-47,4.325,-22));assert(bridge.remaining<.2,JSON.stringify(bridge));return {steps,bridge};
});
record('礼台两侧细台阶可通行、看台高台阶不可直接攀爬',()=>{
  const flights=[];
  for(const z of [-19.6,19.6,28,54.8]){
    const b=bodyAt(new THREE.Vector3(52.8,.14,z));const route=walkTo(b,new THREE.Vector3(65.8,0,z));
    assert(route.remaining<.2,JSON.stringify({z,route}));assert(Math.abs(b.position.y-3.62)<.05,JSON.stringify({z,route}));flights.push({z,y:b.position.y});
  }
  const b=bodyAt(new THREE.Vector3(53,.14,40)),blocked=walkTo(b,new THREE.Vector3(59,0,40));
  assert(b.position.x<53.7,JSON.stringify(blocked));return flights;
});
record('高三楼东端双跑楼梯连续上六层',()=>{
  const b=bodyAt(senior(50.8,2.035,8.6),2.2);const floors=[];
  const targets=[5.05];for(let f=2;f<=6;f++)targets.push(5.05+(f-1)*(25.2-5.05)/6);
  for(let f=0;f<6;f++){
    for(const [x,z] of [[52.1,8.6],[58.15,8.6],[58.15,12.1],[52.1,12.1],[50.8,12.1],[50.8,8.6]]){
      const route=walkTo(b,senior(x,0,z));assert(route.remaining<.3,JSON.stringify({f,x,z,route}));
    }
    assert(Math.abs(b.position.y-targets[f])<.08,JSON.stringify({f,y:b.position.y,expected:targets[f]}));floors.push(b.position.y);
  }return floors;
});
record('高二内湖护栏阻挡进入湖水',()=>{
  const lake=get("scene.getObjectByName('高二楼内湖水面')"),config=lake.userData.lake;
  const outline=config.outline;let index=0;for(let i=1;i<outline.length;i++)if(outline[i][0]<outline[index][0])index=i;
  const x=outline[index][0],z=outline[index][1];
  const p=new THREE.Vector3(x-1.5,config.shoreY,z).applyMatrix4(lake.parent.matrixWorld),target=new THREE.Vector3(x+2,config.shoreY,z).applyMatrix4(lake.parent.matrixWorld);
  const b=bodyAt(p,config.shoreY+.2),route=walkTo(b,target);assert(route.remaining>1,'可以走入湖水');return route;
});
record('高三楼内院外廊到东端楼梯无需穿墙',()=>{
  const b=bodyAt(senior(-18,2.035,2.0),2.2);const route=[];
  for(const [x,z] of [[46,2.0],[46,4.5],[50.8,4.5],[50.8,8.6]]){
    const part=walkTo(b,senior(x,0,z));assert(part.remaining<.25,JSON.stringify({x,z,part}));route.push(part.end);
  }return route;
});
record('高三楼东端楼梯可以下楼',()=>{
  const b=bodyAt(senior(50.8,21.84,12.1),22.0);
  const targets=[18.483,15.125,11.767,8.408,5.05,2.035];
  for(let f=5;f>=0;f--){
    for(const [x,z] of [[52.1,12.1],[58.15,12.1],[58.15,8.6],[52.1,8.6],[50.8,8.6],[50.8,12.1]]){
      const part=walkTo(b,senior(x,0,z));assert(part.remaining<.3,JSON.stringify({f,x,z,part}));
    }assert(Math.abs(b.position.y-targets[5-f])<.1,JSON.stringify({f,y:b.position.y,expected:targets[5-f]}));
  }return b.position.toArray();
});
record('高三楼西端楼梯可逐层通行',()=>{
  const b=bodyAt(senior(-50.8,2.035,8.6),2.2);const floors=[];
  const targets=[5.05];for(let f=2;f<=6;f++)targets.push(5.05+(f-1)*(25.2-5.05)/6);
  for(let f=0;f<6;f++){
    for(const [x,z] of [[-52.1,8.6],[-57.85,8.6],[-57.85,12.1],[-52.1,12.1],[-50.8,12.1],[-50.8,8.6]]){
      const route=walkTo(b,senior(x,0,z));assert(route.remaining<.15,JSON.stringify({f,x,z,route}));
    }assert(Math.abs(b.position.y-targets[f])<.08,JSON.stringify({f,y:b.position.y,expected:targets[f]}));floors.push(b.position.y);
  }return floors;
});
record('高速度移动不穿透墙体',()=>{
  const b=bodyAt(new THREE.Vector3(-100,.06,0));world.move(b,-30,0,.05);assert(b.position.x> -108.1,JSON.stringify(b.position.toArray()));return b.position.toArray();
});
record('键鼠控制、对角速度、失焦清键、Esc恢复原视角',()=>{
  function emit(id,type,data={}){for(const fn of events.get(id+':'+type)||[])fn({preventDefault(){},...data});}
  const canvas=elements.get('renderer-canvas');
  canvas.requestPointerLock=()=>{sandbox.document.pointerLockElement=canvas;emit('document','pointerlockchange');};
  sandbox.document.exitPointerLock=()=>{sandbox.document.pointerLockElement=null;emit('document','pointerlockchange');};
  const before=get('camera.position.clone()');controller.enter();assert(controller.active);
  const b=controller.getBody(),start=b.position.clone();
  emit('document','keydown',{code:'KeyW'});emit('document','keydown',{code:'KeyD'});
  for(let i=0;i<=60;i++)controller.tick(i*1000/60);
  const distance=b.position.distanceTo(start);assert(Math.abs(distance-4)<.06,`distance=${distance}`);
  const sprintDistances=[];let clock=2000;
  for(const shift of ['ShiftLeft','ShiftRight']){
    emit('window','blur');b.position.set(-450,-.06,-450);b.velocityY=0;b.grounded=true;
    for(const code of ['KeyW','KeyD',shift])emit('document','keydown',{code});
    const from=b.position.clone();for(let i=0;i<=60;i++)controller.tick(clock+i*1000/60);clock+=1000;
    const fast=b.position.distanceTo(from);assert(Math.abs(fast-7)<.07,JSON.stringify({shift,fast}));
    emit('document','keyup',{code:shift});const release=b.position.clone();for(let i=1;i<=60;i++)controller.tick(clock+i*1000/60);clock+=1000;
    const normal=b.position.distanceTo(release);assert(Math.abs(normal-4)<.07,JSON.stringify({shift,normal}));sprintDistances.push({shift,fast,normal});clock+=1000;
  }
  const yaw0=get('camera.rotation.y');emit('document','mousemove',{movementX:100,movementY:30});assert(Math.abs(get('camera.rotation.y')-yaw0)>.1);
  emit('document','mousemove',{movementX:0,movementY:100000});assert(Math.abs(get('camera.rotation.x'))<=1.481);
  emit('window','blur');const paused=b.position.clone();for(let i=61;i<90;i++)controller.tick(i*1000/60);assert(b.position.distanceTo(paused)<.01);
  emit('document','keydown',{code:'Escape'});assert(!controller.active);assert(get('camera.position.clone()').distanceTo(before)<1e-6);
  controller.enter();assert(controller.getBody().position.distanceTo(paused)<.01,'重新进入应保留步行位置');
  sandbox.document.pointerLockElement=null;emit('document','pointerlockchange');assert(!controller.active,'浏览器释放鼠标时应退出');
  return {walkDistance:distance,sprintDistances,restored:true};
});
record('真实窄门洞可通过、过低门楣和侧墙阻挡人物',()=>{
  const scene=get('scene'),material=new THREE.MeshBasicMaterial();
  function box(x,y,z,w,h,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.name='离线验证门墙';scene.add(m);}
  for(const [x,clearance] of [[-500,2.5],[-480,1.3]]){
    for(const side of [-1,1])box(x+side*3.1,1.94,500,5,4,.08);
    box(x,(clearance+3.94)/2,500,1.2,3.94-clearance,.08);
  }
  const fixtureWorld=get('createWalkingWorld()');
  function cross(x){const b=fixtureWorld.createBody(new THREE.Vector3(x,-.06,498));for(let i=0;i<150;i++)fixtureWorld.move(b,0,.04,.01);return b.position;}
  const open=cross(-500),low=cross(-480),wall=cross(-503);
  assert(open.z>503.8,JSON.stringify({open:open.toArray()}));
  assert(low.z<499.9&&low.y>=-.061,JSON.stringify({low:low.toArray()}));
  assert(wall.z<499.9,JSON.stringify({wall:wall.toArray()}));return {open:open.toArray(),low:low.toArray(),wall:wall.toArray()};
});
record('可跨越35厘米矮坎且60厘米障碍仍然阻挡',()=>{
  const scene=get('scene'),material=new THREE.MeshBasicMaterial();
  for(const [x,h] of [[-520,.35],[-540,.6]]){const m=new THREE.Mesh(new THREE.BoxGeometry(4,h,3),material);m.position.set(x,-.06+h/2,480);m.name='离线跨步高度验证';scene.add(m);}
  const fixtureWorld=get('createWalkingWorld()');const ends=[];
  for(const x of [-520,-540]){const b=fixtureWorld.createBody(new THREE.Vector3(x,-.06,477));for(let i=0;i<100;i++)fixtureWorld.move(b,0,.04,.01);ends.push(b.position.toArray());}
  assert(ends[0][2]>480.8&&Math.abs(ends[0][1]-.29)<.03,JSON.stringify(ends));assert(ends[1][2]<478.4&&ends[1][1]<.05,JSON.stringify(ends));return {stepHeight:fixtureWorld.stepHeight,ends};
});
fs.writeFileSync('.scene-review/first-person-tests.json',JSON.stringify({collision:world.stats,results},null,2));
if(results.some(r=>!r.pass))process.exitCode=1;

