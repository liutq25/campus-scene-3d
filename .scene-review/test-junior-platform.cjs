const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {ctx,THREE,scene}=require('./inspect-scene.cjs'),get=s=>vm.runInContext(s,ctx),world=get('firstPerson.getWorld()');
const group=scene.getObjectByName('高一楼前卫星校准折角平台'),P=group.userData.platform,C=get('JUNIOR_PLATFORM');
assert(P.poolCenter[0]>40&&P.poolCenter[0]<48);assert(Math.abs(P.roofY-3.4)<.001);
// 逐点反投影回目录卫星图，核对实际轮廓控制点，不以机位透视替代位置调整。
let maxPixelError=0;P.sourceOutline.forEach(([x,z],i)=>{const pixel=[C.origin[0]+x*C.axisX[0]+z*C.axisZ[0],C.origin[1]+x*C.axisX[1]+z*C.axisZ[1]];maxPixelError=Math.max(maxPixelError,Math.hypot(pixel[0]-C.pixels[i][0],pixel[1]-C.pixels[i][1]));});assert(maxPixelError<1e-8);
for(const [x,z] of P.outline)assert(x*x+Math.max(0,Math.abs(z)-30)**2>44**2,'Platform intrudes into running track');
const old=['北平台中央入口细踏步','北平台东侧彩色通行踏步','高一楼前旧圆池积水'];
scene.traverse(o=>{if(o.userData.renderBatch)return;assert(!old.includes(o.name));if(o.userData.parts)for(const p of o.userData.parts)assert(!old.includes(p.name));});
function body(x,y,z){const b=world.createBody(new THREE.Vector3(x,y,z)),h=world.support(x,z,y+.08,y-.20);assert(Number.isFinite(h));b.position.y=h;return b;}
function go(b,x,z){for(let i=0;i<2500;i++){const dx=x-b.position.x,dz=z-b.position.z,d=Math.hypot(dx,dz);if(d<.015)break;world.move(b,dx/d*Math.min(.035,d),dz/d*Math.min(.035,d),.01);}assert(Math.hypot(x-b.position.x,z-b.position.z)<.1,JSON.stringify(b.position.toArray()));}
const D=P.door,x=(D.a[0]+D.b[0])/2,z=(D.a[1]+D.b[1])/2;
const visitor=body(x,.14,z+3.5);go(visitor,x,z-4);assert(Math.abs(visitor.position.y-.14)<.04);go(visitor,x,z+3.5);
const roof=body(x,3.4,-77);try{go(roof,x,-69);}catch{}assert(roof.position.z< -72.30,'Roof guardrail failed');
const pool=new THREE.Box3().setFromObject(scene.getObjectByName('高一东侧平台椭圆浅水旧池')).getSize(new THREE.Vector3());assert(pool.x>pool.z*1.5);
const report={satelliteControlPoints:P.sourceOutline.length,maxPixelError,poolCenter:P.poolCenter,roofY:P.roofY,lowerFloorY:P.floorY,foldedOutline:P.outline.length,trackClear:true,oldCentralStepsRemoved:true,underPlatformDoorPassable:true,roofGuardrailSolid:true,ovalPoolDimensions:[pool.x,pool.z]};
fs.writeFileSync('.scene-review/junior-platform-checks.json',JSON.stringify(report,null,2));console.log('JUNIOR_PLATFORM',JSON.stringify(report));
