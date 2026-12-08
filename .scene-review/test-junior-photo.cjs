const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {ctx,scene,THREE}=require('./inspect-scene.cjs');const get=s=>vm.runInContext(s,ctx),world=get('firstPerson.getWorld()');
function walk(body,target){
  const steps=Math.ceil(Math.hypot(target.x-body.position.x,target.z-body.position.z)/.045)+100;
  for(let i=0;i<steps;i++){const dx=target.x-body.position.x,dz=target.z-body.position.z,d=Math.hypot(dx,dz);if(d<.012)break;world.move(body,dx/d*Math.min(d,.045),dz/d*Math.min(d,.045),.012);}
  const remain=Math.hypot(target.x-body.position.x,target.z-body.position.z);assert(remain<.10,JSON.stringify({target:target.toArray(),end:body.position.toArray(),remain}));return body.position.toArray();
}
const J=get('JUNIOR_SCHOOL');
const low=world.createBody(new THREE.Vector3(-80,J.lowerCourtY,-104));
const colonnade=walk(low,new THREE.Vector3(-80,J.lowerCourtY,-114));assert(Math.abs(low.position.y-J.lowerCourtY)<.04);
const link=world.createBody(new THREE.Vector3(J.stair.x0-.8,J.lowerCourtY,J.stair.z));
const ascent=walk(link,new THREE.Vector3(J.stair.x1+1,J.upperCourtY,J.stair.z));assert(Math.abs(link.position.y-J.upperCourtY)<.04);
const descent=walk(link,new THREE.Vector3(J.stair.x0-.8,J.lowerCourtY,J.stair.z));assert(Math.abs(link.position.y-J.lowerCourtY)<.04);
const gallery=world.createBody(new THREE.Vector3(-30.5,J.upperCourtY,-110));walk(gallery,new THREE.Vector3(-23,J.upperCourtY,-110));
const galleryEntry=walk(gallery,new THREE.Vector3(-23,J.upperCourtY,-119));assert(Math.abs(gallery.position.y-J.upperCourtY)<.04);
// 卫星平台方案把旧中央入口移到东侧，按真实东阶上平台、后沿细阶回教学楼院坪。
const P=get('JUNIOR_PLATFORM'),fromField=world.createBody(new THREE.Vector3(P.eastStair.x,P.floorY,P.eastStair.z0+.4));
const fieldAccess=walk(fromField,new THREE.Vector3(P.eastStair.x,P.roofY,P.eastStair.z1-.6));assert(Math.abs(fromField.position.y-P.roofY)<.04);
walk(fromField,new THREE.Vector3(70,P.roofY,-91));walk(fromField,new THREE.Vector3(P.rearStair.x,P.roofY,-107));
const upperCourtAccess=walk(fromField,new THREE.Vector3(P.rearStair.x,J.upperCourtY,P.rearStair.z0-.33));assert(Math.abs(fromField.position.y-J.upperCourtY)<.04);
const upperBlock=world.createBody(new THREE.Vector3(-42,J.lowerCourtY,-95));for(let i=0;i<100;i++)world.move(upperBlock,.045,0,.012);assert(upperBlock.position.x< -38.2,'高差挡墙允许穿过');
const parts=[];scene.getObjectByName('高一楼实拍红白教学楼').traverse(o=>{if(o.userData.parts)parts.push(...o.userData.parts);});
assert.equal(parts.filter(p=>p.name==='高一楼逐层外廊楼板').length,6);
assert(scene.getObjectByName('高一楼怀德从善博文知新题字墙'));
assert(scene.getObjectByName('高一教学楼蓝色楼名牌'));
assert(scene.getObjectByName('高一楼下浅蓝篮球架'));
assert(!scene.getObjectByName('高一楼前旧圆池积水'));
const pool=scene.getObjectByName('高一东侧平台椭圆浅水旧池');assert(pool);assert.equal(pool.userData.shallowPuddle,true);
const report={galleryFloors:6,motto:'怀德从善博文知新',lowerCourtY:J.lowerCourtY,upperCourtY:J.upperCourtY,coveredStairs:J.stair.steps,
  satelliteOvalBasin:true,eastPlatformStairs:P.eastStair.steps,rearPlatformStairs:P.rearStair.steps,basketballStand:true,colonnade,ascent,descent,galleryEntry,fieldAccess,upperCourtAccess,retainingWallStopsWalking:upperBlock.position.x< -38.2};
fs.writeFileSync('.scene-review/junior-photo-checks.json',JSON.stringify(report,null,2));console.log('JUNIOR_PHOTO',JSON.stringify(report));
