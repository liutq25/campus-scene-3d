const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {ctx,scene,THREE}=require('./inspect-scene.cjs');
const get=s=>vm.runInContext(s,ctx),world=get('firstPerson.getWorld()'),plan=(x,z)=>get(`eastCourtPlanPoint(${x},${z})`);
const entrance=scene.getObjectByName('高二三楼天台入口门');assert(entrance,'Missing terrace door');
const info=entrance.userData.terraceDoor,level=info.baseY;
assert.equal(info.wallZ,45.2);assert(info.x0>73.1&&info.x1<77.3);
function body(w,x,z){const p=plan(x,z),b=w.createBody(new THREE.Vector3(p[0],level,p[1]));b.position.y=w.support(p[0],p[1],level+.05,level-.05);assert(Number.isFinite(b.position.y));return b;}
function moveTo(w,b,x,z,reach=true){const p=plan(x,z);for(let i=0;i<1600;i++){const dx=p[0]-b.position.x,dz=p[1]-b.position.z,d=Math.hypot(dx,dz);if(d<.015)break;w.move(b,dx/d*Math.min(.035,d),dz/d*Math.min(.035,d),.01);}if(reach)assert(Math.hypot(b.position.x-p[0],b.position.z-p[1])<.07,JSON.stringify({target:p,actual:b.position.toArray()}));return b;}

// Cross the actual transverse opening and continue along the northern gallery.
// Start inside the gallery: raw X=80.3 is behind its solid outer safety screen.
const visitor=body(world,76.3,43.6);moveTo(world,visitor,76.3,44);moveTo(world,visitor,76.3,47.6);
moveTo(world,visitor,76.5,53);moveTo(world,visitor,75.2,53);moveTo(world,visitor,75.2,57);
moveTo(world,visitor,75.2,53);moveTo(world,visitor,76.5,53);moveTo(world,visitor,76.3,47.6);
moveTo(world,visitor,76.3,44);moveTo(world,visitor,76.3,43.6);assert(Math.abs(visitor.position.y-level)<.04);

// Former side entrance and both sides of the real doorway must remain solid.
const oldSide=body(world,74.3,44);moveTo(world,oldSide,71.6,44,false);assert(oldSide.position.x>73.30,'Former side-door recess is still open');
for(const x of [73.65,74.4,75.0,77.12]){
  const blocked=body(world,x,44);moveTo(world,blocked,x,47,false);
  assert(blocked.position.z<info.wallZ-.20,`Bypassed transverse door wall at raw X ${x}`);
}

// Inspect transformed physical meshes, not just the stated opening angle.
const leafBounds=new THREE.Box3();let leafParts=0;
scene.traverse(o=>{if(!o.isMesh||o.userData.renderBatch)return;o.geometry.computeBoundingBox();
  for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
    const name=o.userData.parts?o.userData.parts[i].name:o.name;if(!/^天台门扇/.test(name)&&name!=='天台门上半部网格玻璃')continue;
    const m=o.matrixWorld.clone();if(o.isInstancedMesh){const im=new THREE.Matrix4();o.getMatrixAt(i,im);m.multiply(im);}
    leafBounds.union(o.geometry.boundingBox.clone().applyMatrix4(m));leafParts++;
  }
});
assert(leafParts>=8,'Missing physical door leaf parts');
const hinge=plan(info.x0,info.wallZ+.145);
assert(leafBounds.min.z>info.wallZ+.04,'Door leaf opens into the northern gallery');
assert(leafBounds.min.x<hinge[0]-.70&&leafBounds.max.x<hinge[0]+.12,'Door leaf is not opened left of the doorway');

// Capsule path search: sealing ONLY the door with real mesh must disconnect the
// bridge and gallery locally. This detects an unintentional route around the jamb.
const grid={x0:73.5,x1:78.5,z0:43.4,z1:48.8,step:.2};
const nx=Math.round((grid.x1-grid.x0)/grid.step)+1,nz=Math.round((grid.z1-grid.z0)/grid.step)+1;
const raw=(i,j)=>[grid.x0+i*grid.step,grid.z0+j*grid.step];
const start=[14,3],goal=[14,21];
function search(w){
  const valid=new Map(),edges=new Map(),queue=[start],seen=new Set([start.join(',')]);let checkedEdges=0;
  function at(i,j){const key=i+','+j;if(valid.has(key))return valid.get(key);const [x,z]=raw(i,j),p=plan(x,z),floor=w.support(p[0],p[1],level+.05,level-.05);let ok=Number.isFinite(floor);
    if(ok){const b=w.createBody(new THREE.Vector3(p[0],floor,p[1])),before=b.position.clone();w.resolve(b.position);ok=b.position.distanceTo(before)<.012;}
    valid.set(key,ok);return ok;}
  assert(at(...start),'Gallery path-search start is obstructed');
  for(let n=0;n<queue.length;n++){const [i,j]=queue[n];if(i===goal[0]&&j===goal[1])return {reachable:true,visited:seen.size,checkedEdges};
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+di,jj=j+dj,key=ii+','+jj;if(ii<0||ii>=nx||jj<0||jj>=nz||seen.has(key)||!at(ii,jj))continue;
      const ek=i+','+j+'>'+key;let pass=edges.get(ek);if(pass===undefined){checkedEdges++;const [x,z]=raw(i,j),[tx,tz]=raw(ii,jj),b=body(w,x,z),target=plan(tx,tz);
        for(let s=0;s<5;s++){const dx=target[0]-b.position.x,dz=target[1]-b.position.z;w.move(b,dx/Math.max(1,5-s),dz/Math.max(1,5-s),.01);}
        pass=Math.hypot(b.position.x-target[0],b.position.z-target[1])<.025&&Math.abs(b.position.y-level)<.04;edges.set(ek,pass);}
      if(pass){seen.add(key);queue.push([ii,jj]);}
    }
  }return {reachable:false,visited:seen.size,checkedEdges};
}
const openSearch=search(world);assert(openSearch.reachable,'Real door opening does not connect gallery and bridge');
const plugGeometry=new THREE.BoxGeometry(info.x1-info.x0,info.topY-level,.24),pos=plugGeometry.attributes.position;
for(let i=0;i<pos.count;i++){const p=plan((info.x0+info.x1)/2+pos.getX(i),info.wallZ+pos.getZ(i));pos.setXYZ(i,p[0],(level+info.topY)/2+pos.getY(i),p[1]);}
pos.needsUpdate=true;plugGeometry.computeVertexNormals();
const plug=new THREE.Mesh(plugGeometry,new THREE.MeshBasicMaterial());plug.name='TEST_ONLY_封堵天台门洞';scene.add(plug);
let closedSearch;
try{const closedWorld=get('createWalkingWorld()');closedSearch=search(closedWorld);assert(!closedSearch.reachable,'Bridge is reachable around the door when its opening is physically blocked');}
finally{scene.remove(plug);plugGeometry.dispose();plug.material.dispose();}
const report={reference:info.source,thirdFloorDoor:true,transverseBridgeHeadDoor:true,northGalleryDoorBridgeAndBack:true,northernGalleryApproachClear:true,level:visitor.position.y,oldSideDoorClosed:true,doorSidesCannotBypass:true,leafOpensToBridgeAndLeft:true,leafBounds:{min:leafBounds.min.toArray(),max:leafBounds.max.toArray()},openSearch,closedSearch,canopyPresent:!!scene.getObjectByName('天台入口门顶短金属挑檐')};
assert(report.canopyPresent);fs.mkdirSync('.scene-review/terrace-door',{recursive:true});fs.writeFileSync('.scene-review/terrace-door/checks.json',JSON.stringify(report,null,2));
fs.writeFileSync(path.join(process.argv[3],'terrace-door-checks.json'),JSON.stringify(report,null,2));console.log('TERRACE_DOOR',JSON.stringify(report));
