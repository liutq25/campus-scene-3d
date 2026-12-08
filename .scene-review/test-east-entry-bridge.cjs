const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {ctx,THREE,scene}=require('./inspect-scene.cjs');
const world=vm.runInContext('firstPerson.getWorld()',ctx),plan=(x,z)=>vm.runInContext(`eastCourtPlanPoint(${x},${z})`,ctx);
function walk(b,x,z){const p=plan(x,z);for(let i=0;i<2500;i++){const dx=p[0]-b.position.x,dz=p[1]-b.position.z,d=Math.hypot(dx,dz);if(d<.015)break;world.move(b,dx/d*Math.min(.035,d),dz/d*Math.min(.035,d),.01);}assert(Math.hypot(b.position.x-p[0],b.position.z-p[1])<.08,JSON.stringify({target:p,actual:b.position.toArray()}));}
const bridge=scene.getObjectByName('高二西侧入口二三层天桥');assert(bridge);
const routes=[];
for(const y of [7.24,10.84]){
  const p=plan(75.2,44),b=world.createBody(new THREE.Vector3(p[0],y,p[1]));
  walk(b,76.5,44);walk(b,76.5,53);walk(b,75.2,53);walk(b,75.2,76);assert(Math.abs(b.position.y-y)<.04);
  walk(b,75.2,53);walk(b,76.5,53);walk(b,76.5,44);walk(b,75.2,44);assert(Math.abs(b.position.y-y)<.04);
  routes.push({y,acrossAndBack:true});
}
const p=plan(75.2,61);assert(world.support(p[0],p[1],14.55,14.20)<14.2,'Entrance bridge incorrectly repeated on upper floors');
const b=world.createBody(new THREE.Vector3(56.8,.02,61));walk(b,75.3,61);assert(Math.abs(b.position.y-3.62)<.04);walk(b,56.8,61);assert(b.position.y<.12);
let decks=0,roof=0;scene.traverse(o=>{if(o.userData.renderBatch)return;if(o.name==='高二楼连续蓝瓦四坡屋顶')roof++;if(o.userData.entryBridgeFloor)decks++;if(o.userData.parts)for(const p of o.userData.parts)if(p.entryBridgeFloor)decks++;});
assert.equal(decks,2);assert.equal(roof,8);assert(scene.getObjectByName('高二北楼首层连续蓝色雨棚'));assert(scene.getObjectByName('高二入口内侧首层蓝色雨棚'));
// 从东端向西看，带窗楼段在画面右侧（北端），长蓝瓦檐在南侧，不能左右颠倒。
const namedBounds=[];scene.traverse(o=>{
  if(!o.isMesh||o.userData.renderBatch)return;
  const parts=o.isInstancedMesh?o.userData.parts:null;o.geometry.computeBoundingBox();
  for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
    const name=parts?parts[i].name:o.name;
    if(!/办公室临湖铝框窗玻璃|入口天桥临湖蓝瓦披檐|一楼柱间成绩公告栏|北端一楼窗房/.test(name))continue;
    const m=o.matrixWorld.clone();if(o.isInstancedMesh){const im=new THREE.Matrix4();o.getMatrixAt(i,im);m.multiply(im);}
    const bb=o.geometry.boundingBox.clone().applyMatrix4(m);namedBounds.push({name,min:bb.min.toArray(),max:bb.max.toArray()});
  }
});
const windows=namedBounds.filter(b=>b.name==='办公室临湖铝框窗玻璃');
assert.equal(windows.length,1);assert(windows.every(b=>b.max[2]<52.3&&b.min[1]>7.24));
assert.equal(namedBounds.filter(b=>b.name==='一楼柱间成绩公告栏').length,2);
assert(namedBounds.filter(b=>b.name==='一楼柱间成绩公告栏').every(b=>b.min[2]>plan(76.3,52.1)[1]));
assert(!namedBounds.some(b=>b.name.includes('北端一楼窗房')));
assert(namedBounds.filter(b=>b.name==='入口天桥临湖蓝瓦披檐').every(b=>b.min[2]>53.8));
assert(scene.getObjectByName('高二操场侧低楼与端楼衔接'));
const office=scene.getObjectByName('高二北端二楼天桥小办公室');assert(office);
const officeStart=plan(76.5,46.7),visitor=world.createBody(new THREE.Vector3(officeStart[0],7.24,officeStart[1]));
walk(visitor,74.3,46.7);assert(Math.abs(visitor.position.y-7.24)<.04);walk(visitor,76.5,46.7);
const rearStart=plan(74.3,53),rear=world.createBody(new THREE.Vector3(rearStart[0],7.24,rearStart[1]));
const rearTarget=plan(74.3,49);
for(let i=0;i<160;i++)world.move(rear,0,-.035,.01);
assert(rear.position.z>rearTarget[1]+1,'Office rear wall must prevent bypass');
const groundStart=plan(75.2,46),ground=world.createBody(new THREE.Vector3(groundStart[0],3.62,groundStart[1]));
walk(ground,75.2,51);assert(Math.abs(ground.position.y-3.62)<.04);
const north=plan(75.2,45.2),south=plan(75.2,74.8),gap=south[1]-north[1];assert(Math.abs(gap-23.68)<.001);
assert(Math.abs((gap/29.6)-.8)<.001);
// 每 8 厘米射线检查真实护栏三角形，覆盖折角、办公室前和实墙/钢栏交接处。
const guardName=/入口长桥.*栏板|入口连接层凸出白色实心栏板|入口小折角短横墙|办公室门前临湖白瓷砖矮墙|办公室封闭西后墙|办公室后墙北端接楼栏板|入口平台不锈钢护栏横杆/;
const sources=[];scene.traverse(o=>{if(o.isMesh&&!o.userData.renderBatch&&(guardName.test(o.name)||(o.userData.parts||[]).some(p=>guardName.test(p.name))))sources.push(o);});
const ray=new THREE.Raycaster();ray.layers.enable(1);let guardSamples=0;
for(const y of [7.24,10.84])for(let z=45.3;z<=74.7;z+=.08){
  for(const side of ['front','back']){
    const p=plan(side==='front'?77.3:73.1,z),sign=side==='front'?1:-1;
    const origin=new THREE.Vector3(p[0]+sign*2,y+1.05,p[1]),target=new THREE.Vector3(p[0]-sign*.5,y+1.05,p[1]);
    const delta=target.clone().sub(origin);ray.set(origin,delta.clone().normalize());ray.far=delta.length();
    const hits=ray.intersectObjects(sources,false).filter(hit=>guardName.test(hit.object.userData.parts?.[hit.instanceId]?.name||hit.object.name));
    assert(hits.length>0,`Gap in ${side} guard at floor ${y}, raw Z ${z}`);guardSamples++;
  }
}
const report={guardSamples,continuousGuards:true,noticeBoards:2,wingGap:gap,gapReduction:.20,officeDoorPassable:true,officeAtNorthSecondFloor:true,twoEntranceBridges:true,windowBlockAtNorthEnd:true,tiledBridgeAtSouthEnd:true,fieldSideAnnexConnected:true,routes,groundEntranceUnblocked:true,noUpperBridgeCopies:true,continuousBlueCanopies:true,hipRoofPatches:roof};
fs.writeFileSync('.scene-review/east-entry-bridge-checks.json',JSON.stringify(report,null,2));console.log('ENTRY_BRIDGE',JSON.stringify(report));
