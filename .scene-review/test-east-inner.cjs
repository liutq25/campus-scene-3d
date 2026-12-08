const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {ctx,scene,THREE}=require('./inspect-scene.cjs');
const get=s=>vm.runInContext(s,ctx),world=get('firstPerson.getWorld()');
const plan=(x,z)=>get('eastCourtPlanPoint('+x+','+z+')');
function body(x,y,z){[x,z]=plan(x,z);const b=world.createBody(new THREE.Vector3(x,y,z));b.position.y=world.support(x,z,y+.22,y-.4);assert(Number.isFinite(b.position.y),JSON.stringify([x,y,z]));return b;}
function unplan(x,z){let a=76+(x-76)/1.25,b=z;for(let i=0;i<20;i++){const p=plan(a,b),q=plan(a+.001,b),r=plan(a,b+.001),xx=(q[0]-p[0])/.001,xz=(r[0]-p[0])/.001,zx=(q[1]-p[1])/.001,zz=(r[1]-p[1])/.001,det=xx*zz-xz*zx,dx=p[0]-x,dz=p[1]-z;a-=(zz*dx-xz*dz)/det;b-=(-zx*dx+xx*dz)/det;}return [a,b];}
function go(b,x,z){const a=unplan(b.position.x,b.position.z),n=Math.max(1,Math.ceil(Math.hypot(x-a[0],z-a[1])/.6));for(let i=1;i<=n;i++){const p=plan(a[0]+(x-a[0])*i/n,a[1]+(z-a[1])*i/n);goWorld(b,p[0],p[1]);}}
function goWorld(b,x,z){const n=Math.ceil(Math.hypot(x-b.position.x,z-b.position.z)/.035)+100;
  for(let i=0;i<n;i++){const dx=x-b.position.x,dz=z-b.position.z,d=Math.hypot(dx,dz);if(d<.012)break;world.move(b,dx/d*Math.min(.035,d),dz/d*Math.min(.035,d),.01);}
  assert(Math.hypot(x-b.position.x,z-b.position.z)<.14,JSON.stringify({target:[x,z],actual:b.position.toArray()}));}
assert(!scene.getObjectByName('高二两栋独立楼体之间架空连接'));
assert(!scene.getObjectByName('高二内院二三层跨院天桥'));
assert(!scene.getObjectByName('东侧弧形教室连接段'));
const link=scene.getObjectByName('高二东端短跨架空连接');assert(link);
assert(link.userData.shortOpenLink.bounds[3]-link.userData.shortOpenLink.bounds[1]<9);
const ray=new THREE.Raycaster();ray.layers.enable(1);ray.far=9;
for(const y of [8.9,12.5,16.1,19.7]){
  ray.set(new THREE.Vector3(99,y,48),new THREE.Vector3(1,0,0));
  const hits=ray.intersectObject(link,true).filter(h=>/楼板/.test(h.object.name));assert.equal(hits.length,0);
}
// 湖边地面走到斜梯，上圆弧平台，再经短桥分别进入两栋楼。
const stair=scene.getObjectByName('高二实拍外露斜梯'),route=stair.userData.stairRoute;
function approachStair(b){go(b,104.4,75.0);go(b,104.4,51.6);goWorld(b,route.start[0]+1.25,route.start[2]+1.1);goWorld(b,route.start[0]+1.25,route.start[2]);goWorld(b,route.start[0],route.start[2]);}
const b=body(103.9,3.62,75.8);approachStair(b);
for(const p of [stair.userData.switchback.routes[0].turnIn,stair.userData.switchback.routes[0].turn,stair.userData.switchback.routes[0].turnOut,route.end])goWorld(b,p[0],p[2]);
goWorld(b,route.end[0]+.8,route.end[2]);go(b,106.8,50.3);
assert(Math.abs(b.position.y-7.22)<.04,JSON.stringify(b.position.toArray()));
// 独立验证两层折返梯连续上、下行，转身经半圆平台而非跨过栏板。
const sw=world.createBody(new THREE.Vector3(...route.start));
for(const r of stair.userData.switchback.routes){
  goWorld(sw,r.start[0]+.60,r.start[2]);goWorld(sw,r.start[0],r.start[2]);
  for(const p of [r.turnIn,r.turn,r.turnOut,r.end])goWorld(sw,p[0],p[2]);
  assert(Math.abs(sw.position.y-r.end[1])<.04);
  goWorld(sw,r.end[0]+.60,r.end[2]);
}
for(const r of [...stair.userData.switchback.routes].reverse()){
  goWorld(sw,r.end[0],r.end[2]);
  for(const p of [r.turnOut,r.turn,r.turnIn,r.start])goWorld(sw,p[0],p[2]);
  goWorld(sw,r.start[0]+.60,r.start[2]);
  assert(Math.abs(sw.position.y-r.start[1])<.04,JSON.stringify(sw.position.toArray()));
}
go(b,106.8,44);go(b,103.6,44);assert(Math.abs(b.position.y-7.22)<.04);
go(b,106.8,44);go(b,106.8,50.4);go(b,106.2,50.4);go(b,106.2,66);
assert(Math.abs(b.position.y-7.22)<.04,JSON.stringify(b.position.toArray()));
const bridgeLevels=[];
for(const y of [7.22,10.82,14.42,18.02]){
  const w=body(103.6,y,44);
  if(y>=14){go(w,102.7,44);go(w,102.7,53.8);go(w,108.6,53.8);}
  else{go(w,106.8,44);go(w,106.8,50.4);go(w,106.2,50.4);go(w,108.6,50.4);}
  go(w,108.6,62);assert(Math.abs(w.position.y-y)<.04,JSON.stringify(w.position.toArray()));
  if(y>=14){
    go(w,108.6,53.8);go(w,102.7,53.8);go(w,102.7,44);go(w,103.6,44);
    assert(Math.abs(w.position.y-y)<.04,'Upper bridge return must stay on its own level');
    const guard=body(102.7,y,48);try{go(guard,106,48);}catch{}
    const guardRaw=unplan(guard.position.x,guard.position.z);
    assert(guardRaw[0]<104.05,'Upper bridge rear guard allowed a fall into the air well');
  }
  bridgeLevels.push(w.position.y);
}
const entrance=body(56.8,.02,61);go(entrance,75.3,61);assert(Math.abs(entrance.position.y-3.62)<.04);go(entrance,56.8,61);assert(entrance.position.y<.12);
const insideStair=body(103,3.62,44);
go(insideStair,103,33.8);go(insideStair,97.75,33.8);go(insideStair,97.75,40.1);go(insideStair,100.25,40.1);go(insideStair,100.25,33.8);
go(insideStair,103,33.8);go(insideStair,103,44);go(insideStair,106.8,44);go(insideStair,106.8,50.4);assert(Math.abs(insideStair.position.y-7.22)<.04);
// 雨棚下沿湖通路须保持人物净空；水边栏杆仍阻挡进入湖中。
const walk=body(103.9,3.62,75.8);approachStair(walk);
const southWalk=body(80,3.62,72.7);go(southWalk,100,72.7);go(southWalk,103.9,73);go(southWalk,104.4,75);approachStair(southWalk);
const blocked=body(95,3.62,72.7);try{go(blocked,95,69);}catch{}
assert(blocked.position.z>plan(95,71.3)[1]-.1,'Walked through shore rail');
const f=scene.getObjectByName('高二内院四图校准结构');assert(f&&f.userData.layout.rightBlock==='curved-south-wing-with-rounded-end');
const lake=scene.getObjectByName('高二楼内湖水面').userData.lake;
assert(Math.abs(lake.shoreY-lake.waterY-.5)<.001);
// 世界坐标下测湖的两端宽度，不能用透视效果代替真实收窄。
function lakeWidth(x){const zs=[];lake.outline.forEach((a,i)=>{const b=lake.outline[(i+1)%lake.outline.length];if((a[0]>x)!==(b[0]>x))zs.push(a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]));});return Math.max(...zs)-Math.min(...zs);}
const wide=lakeWidth(84),narrow=lakeWidth(109);assert(narrow<wide*.55,JSON.stringify({wide,narrow}));
const aa=plan(104.3,44),bb=plan(104.3,51.4);assert(bb[0]-aa[0]>.15,'Connector remained orthogonal');
const platform=scene.getObjectByName('高二二楼桥口额外外挑小平台');assert(platform);
const terraceWalker=body(106.2,7.22,72.5);go(terraceWalker,103.3,72.5);assert(Math.abs(terraceWalker.position.y-7.22)<.04);
const terracePoint=plan(103.3,72.5);assert(world.support(...[terracePoint[0],terracePoint[1],11.04,10.42])<10.42,'Extra terrace incorrectly repeated upstairs');
// 新增平台窗墙必须留下可实际穿过的门洞，平台外挑边仍有栏杆。
const platformDoor=body(106.2,7.22,70.05);go(platformDoor,108.5,70.05);go(platformDoor,106.2,70.05);
assert(Math.abs(platformDoor.position.y-7.22)<.04);
let landings=0,treads=0;
scene.traverse(o=>{if(o.userData.roundLandingY!==undefined)landings++;
  if(o.userData.courtStair)treads++;
  if(o.userData.parts)o.userData.parts.forEach(p=>{if(p.courtStair)treads++;});});
assert.equal(landings,2);assert.equal(treads,48);
assert.equal(stair.userData.switchback.direction,'west-up-east-up');
assert.equal(stair.userData.switchback.handedness,'inner-first-outer-second');
assert(scene.getObjectByName('高二东端连接蓝色压型铁皮顶'));
// 地势与真实首层：水下没有窗墙或开放楼层，五层从湖岸标高起算。
const school=scene.getObjectByName('礼台后侧围合教学楼');
assert.equal(school.userData.layout.firstFloorY,3.62);
const aboveLakeNames=['临礼台横向楼翼','南侧横向楼翼','黄色看台后通风孔楼梯间','通风孔端墙','高二右楼东向回折教室体量','高二右楼南端转角教室'];
let checkedFacades=0,foundations=0;
scene.traverse(o=>{
  if(!o.isMesh||o.userData.renderBatch)return;
  const parts=o.isInstancedMesh?o.userData.parts:null;
  for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
    const name=parts?parts[i].name:o.name;if(!aboveLakeNames.includes(name)&&!/高二.*实体地基|通风孔楼梯间实体地基/.test(name))continue;
    o.geometry.computeBoundingBox();const matrix=o.matrixWorld.clone();
    if(o.isInstancedMesh){const m=new THREE.Matrix4();o.getMatrixAt(i,m);matrix.multiply(m);}
    const bb=o.geometry.boundingBox.clone().applyMatrix4(matrix);
    if(aboveLakeNames.includes(name)){assert(Math.abs(bb.min.y-3.62)<.001,name);checkedFacades++;}
    else{assert(bb.min.y<.001&&Math.abs(bb.max.y-3.62)<.001,name);foundations++;}
  }
});
assert(checkedFacades>=6&&foundations>=5,JSON.stringify({checkedFacades,foundations}));
const firstFloors=[];for(let i=0;i<5;i++){
  const y=3.62+i*3.6,p=plan(85,44);const floor=world.support(p[0],p[1],y+.08,y-.10);
  assert(Math.abs(floor-(y+.02))<.001);firstFloors.push(floor);
}
assert(Math.abs(firstFloors[0]-lake.waterY-.52)<.001);
const report={raisedGround:true,checkedFacades,solidFoundations:foundations,firstFloorAndUpperFloors:firstFloors,eastShortLinkSpan:link.userData.shortOpenLink.span,fullCourtSpansRemoved:true,
  rightBuildingReturn:true,lakeWidths:{west:wide,east:narrow},obliqueLink:true,secondFloorOnlyProjection:true,terraceDoorOpen:true,roundLandings:landings,diagonalStairTreads:treads,
  groundToRoundLanding:true,shortBridgeLevels:bridgeLevels,shoreAboveWater:lake.shoreY-lake.waterY,entranceUpDown:true,northStairToShortBridge:true,southShoreWalk:true,canopyWalkClear:true,lakeRailSolid:true};
fs.writeFileSync('.scene-review/east-inner-checks.json',JSON.stringify(report,null,2));console.log('INNER_COURT',JSON.stringify(report));

// 逐层验证新教室门洞真正通行；窗下墙和玻璃仍阻止人物穿窗。
const classrooms=scene.getObjectByName('高二北楼临院真实窗洞与教室纵深');
assert(classrooms&&classrooms.userData.classroomRebuild.physicalDoorOpenings);
assert(scene.getObjectByName('临礼台横向楼翼').userData.openGalleryClassrooms.frontFaceRemoved);
const classroomDoorLevels=[];
for(let f=0;f<5;f++){
  const y=3.62+f*3.6,door=body(81.96,y,44);
  go(door,81.96,40.9);assert(Math.abs(door.position.y-y-.02)<.04,'Classroom door entered a different floor');
  go(door,81.96,44);assert(Math.abs(door.position.y-y-.02)<.04);
  const window=body(83.95,y,44);try{go(window,83.95,40.9);}catch{}
  assert(unplan(window.position.x,window.position.z)[1]>42.7,'Walked through a closed classroom window');
  classroomDoorLevels.push(door.position.y);
}
console.log('NORTH_GALLERY_CLASSROOMS',JSON.stringify({floors:5,trueDoors:true,windowBarriers:true,levels:classroomDoorLevels}));
