const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {ctx,THREE,scene}=require('./inspect-scene.cjs');
const optimization=vm.runInContext('sceneOptimization',ctx),matrix=new THREE.Matrix4(),sourceMatrix=new THREE.Matrix4();
let verifiedInstances=0,maxWorldError=0;const counts=new Map();
scene.traverse(batch=>{
  if(!batch.isInstancedMesh||!batch.userData.renderBatch)return;
  assert.equal(batch.userData.sources.length,batch.count);
  for(let i=0;i<batch.count;i++){
    const {object,index}=batch.userData.sources[i];
    assert.equal(object.layers.mask,2);
    const seen=counts.get(object)||new Set();assert(!seen.has(index),'Duplicate rendered instance');seen.add(index);counts.set(object,seen);
    sourceMatrix.copy(object.matrixWorld);if(object.isInstancedMesh){object.getMatrixAt(index,matrix);sourceMatrix.multiply(matrix);}
    batch.getMatrixAt(i,matrix);matrix.premultiply(batch.matrixWorld);
    const a=object.geometry.attributes.position,b=batch.geometry.attributes.position;
    assert.equal(a.count,b.count);
    assert(matrix.determinant()>0,'Mirrored transforms need a separate render path');
    const sourceNormal=new THREE.Matrix3().getNormalMatrix(sourceMatrix),batchNormal=new THREE.Matrix3().getNormalMatrix(matrix);
    const sourceMaterials=Array.isArray(object.material)?object.material:[object.material],batchMaterials=Array.isArray(batch.material)?batch.material:[batch.material];
    assert.equal(sourceMaterials.length,batchMaterials.length);
    sourceMaterials.forEach((m,k)=>{const replacement=batchMaterials[k];assert.equal(m.type,replacement.type);
      for(const key of ['map','normalMap','alphaMap','bumpMap','emissiveMap','roughnessMap'])assert.equal(m[key],replacement[key]);
      for(const key of ['color','emissive','specular'])if(m[key])assert(m[key].equals(replacement[key]));
      for(const key of ['side','opacity','alphaTest','vertexColors','flatShading','shininess','depthWrite','depthTest'])assert.equal(m[key],replacement[key]);
    });
    for(let j=0;j<a.count;j++){
      const original=new THREE.Vector3().fromBufferAttribute(a,j).applyMatrix4(sourceMatrix),actual=new THREE.Vector3().fromBufferAttribute(b,j).applyMatrix4(matrix);
      const error=original.distanceTo(actual);maxWorldError=Math.max(maxWorldError,error);assert(error<.0001,'Changed mesh geometry: '+object.name);
      assert(batch.userData.worldBounds.clone().expandByScalar(.0001).containsPoint(actual),'Batch bounds omit a vertex');
      const originalNormal=object.geometry.attributes.normal,newNormal=batch.geometry.attributes.normal;
      if(originalNormal&&newNormal){const na=new THREE.Vector3().fromBufferAttribute(originalNormal,j).applyMatrix3(sourceNormal).normalize(),nb=new THREE.Vector3().fromBufferAttribute(newNormal,j).applyMatrix3(batchNormal).normalize();assert(na.distanceTo(nb)<.00001,'Changed surface normal');}
      const uv=object.geometry.attributes.uv,newUV=batch.geometry.attributes.uv;
      if(uv&&newUV)assert(Math.abs(uv.getX(j)-newUV.getX(j))<1e-6&&Math.abs(uv.getY(j)-newUV.getY(j))<1e-6,'Changed texture coordinates');
    }
    const expected=new THREE.Color(0xffffff),actual=new THREE.Color();if(object.isInstancedMesh&&object.instanceColor)object.getColorAt(index,expected);batch.getColorAt(i,actual);
    assert(actual.toArray().every((v,k)=>Math.abs(v-expected.toArray()[k])<1e-6),'Instance color changed');
    assert.equal(batch.castShadow,object.castShadow);assert.equal(batch.receiveShadow,object.receiveShadow);verifiedInstances++;
  }
});
scene.traverse(o=>{if(o.userData.batchedSource)assert.equal(counts.get(o)?.size,o.isInstancedMesh?o.count:1,'Lost rendered instances');});
assert(optimization.stats.afterCalls<optimization.stats.beforeCalls,'Batching must reduce potential draw submissions');
const views=[];
for(const [name,args] of [['操场',[42,18,42,-18,4,-78]],['航拍',[102,166,-198,-15,6,15]],['风雨操场室内',[-57,2.8,-38,-84,3.6,30]],['高三内院',[-16.7,1.7,126.4,42,5,129]]]){
  vm.runInContext('renderer.shadowMap.needsUpdate=false;setView('+args.join(',')+');sceneOptimization.update()',ctx);
  const camera=vm.runInContext('camera',ctx),frustum=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  scene.traverse(o=>{if(o.isMesh&&o.userData.renderBatch)assert.equal(o.visible,frustum.intersectsBox(o.userData.worldBounds));});
  views.push({name,visibleBatches:optimization.stats.visibleBatches,totalBatches:optimization.stats.batches});
}
vm.runInContext('renderer.shadowMap.needsUpdate=true;sceneOptimization.update()',ctx);
assert.equal(optimization.stats.visibleBatches,optimization.stats.batches,'Off-screen shadow casters must be present for shadow refresh');
assert.equal(scene.matrixWorldAutoUpdate,false);
const report={...optimization.stats,verifiedInstances,maxWorldError,views,entryBytes:fs.statSync(process.argv[2]).size};
fs.writeFileSync('.scene-review/render-optimization-results.json',JSON.stringify(report,null,2));
console.log('OPTIMIZATION',JSON.stringify(report));
