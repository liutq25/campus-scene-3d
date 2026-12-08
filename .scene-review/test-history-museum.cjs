const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const {ctx,scene,THREE}=require('./inspect-scene.cjs');const get=c=>vm.runInContext(c,ctx),world=get('firstPerson.getWorld()');
const point=(u,y,d)=>get(`historyMuseumPoint(${u},${y},${d})`);
function body(p){const b=world.createBody(p);b.position.y=world.support(p.x,p.z,p.y+.15,p.y-.2);assert(Number.isFinite(b.position.y));return b;}
function go(b,p){const n=Math.ceil(Math.hypot(p.x-b.position.x,p.z-b.position.z)/.035)+60;for(let i=0;i<n;i++){const dx=p.x-b.position.x,dz=p.z-b.position.z,d=Math.hypot(dx,dz);if(d<.01)break;world.move(b,dx/d*Math.min(.035,d),dz/d*Math.min(.035,d),.01);}return b.position.distanceTo(new THREE.Vector3(p.x,b.position.y,p.z));}
const museum=scene.getObjectByName('孔子像后方校史馆');assert(museum);assert(!scene.getObjectByName('高三楼前蓝灰顶附属建筑'));
const garden=scene.getObjectByName('校史馆门前分层花园'),route=garden.userData.path;
const rootToWorld=p=>get(`seniorWorldPoint(${p[0]},${p[1]},${p[2]})`);
const b=body(rootToWorld(route[0]));let maxError=0;
for(const p of route){const e=go(b,rootToWorld(p));maxError=Math.max(maxError,e);assert(e<.16,JSON.stringify({target:p,actual:b.position.toArray(),e}));}
const door=body(point(2,.27,-2.4));assert(go(door,point(2,.27,3))<.15);assert(Math.abs(door.position.y-.27)<.04);assert(go(door,point(2,.27,7))<.15);
assert(go(door,point(2,.27,-2.4))<.15);
for(const u of [-3.25,4.2]){const w=body(point(u,.25,-2));const remaining=go(w,point(u,.27,2));assert(remaining>1,'Museum wall/window was walk-through: '+u);}
for(const name of ['校史馆白瓷砖矩形框与传统弧顶开口','校史馆灰石墙浅砂岩浮雕','校史馆蓝灰小瓦门廊顶','校史馆花园手托地球雕塑','校史馆右侧放射状剑叶'])assert(scene.getObjectByName(name),name);
const report={museumEntranceOpen:true,curvedPathSamples:route.length,maxRouteError:maxError,wallAndGlassSolid:true,photoDetailsPresent:true};
fs.writeFileSync('.scene-review/history-museum-checks.json',JSON.stringify(report,null,2));console.log('MUSEUM',JSON.stringify(report));
