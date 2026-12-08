const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {ctx,scene,THREE}=require('./inspect-scene.cjs');
const get=s=>vm.runInContext(s,ctx),world=get('firstPerson.getWorld()');
const labels=[];scene.traverse(o=>{if(o.userData.photoText)labels.push(o.userData.photoText);});
for(const label of ['高三教学楼','高','中','部','养德以俭　迪智惟勤'])assert(labels.includes(label),'Missing photo sign: '+label);
const named=name=>{const found=[];scene.traverse(o=>{if(o.name===name&&!o.userData.renderBatch)found.push(o);});return found;};
assert.equal(named('高三楼入口红色圆柱').length,2);
assert.equal(named('入口红色公告栏').length,2);
assert.equal(named('入口檐下红灯笼').length,2);
assert.equal(named('高三楼可步行入口通道')[0].userData.clearWidth,5.6);
const bay=scene.getObjectByName('高三楼红白折面弧形窗厅');assert.equal(bay.userData.photoFacade.facets,5);
const treads=[];scene.getObjectByName('高三楼十四级弧形入口台阶').traverse(o=>{if(o.userData.stair)treads.push(o);});
assert.equal(treads.length,14);for(const t of treads){const expected=new THREE.Color(0x858b88);if(t.material.userData.physicallyLinear)expected.convertSRGBToLinear();assert.equal(t.material.color.getHex(),expected.getHex());}
const routes=[];
for(const offset of [-2.2,0,2.2]){
  const point=(z,y=0)=>get(`seniorWorldPoint(${-18+offset},${y},${z})`);
  const start=point(-28,.075),body=world.createBody(start);body.position.y=world.support(start.x,start.z,.7);
  for(const z of [-17,8]){
    const target=point(z);
    for(let i=0;i<700;i++){
      const dx=target.x-body.position.x,dz=target.z-body.position.z,d=Math.hypot(dx,dz);if(d<.015)break;
      world.move(body,dx/d*Math.min(.048,d),dz/d*Math.min(.048,d),.012);
    }
    assert(Math.hypot(body.position.x-target.x,body.position.z-target.z)<.10,'Door route blocked at offset '+offset+' z='+z);
  }
  routes.push({offset,end:body.position.toArray()});
}
const report={photoLabels:labels,redColumns:2,noticeBoards:2,lanterns:2,curvedStoneSteps:14,passageWidth:5.6,routes};
fs.writeFileSync('.scene-review/photo-entry-checks.json',JSON.stringify(report,null,2));console.log('PHOTO_ENTRY',JSON.stringify(report));
