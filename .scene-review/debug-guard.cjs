const vm=require('node:vm');const {ctx,THREE,scene}=require('./inspect-scene.cjs');
const group=scene.getObjectByName('高二西侧入口二三层天桥');
group.traverse(o=>{
 if(!o.isMesh||o.userData.renderBatch)return;
 const parts=o.isInstancedMesh?o.userData.parts:[{name:o.name}];
 o.geometry.computeBoundingBox();
 for(let i=0;i<parts.length;i++)if(/入口长桥西侧白瓷砖栏板|办公室封闭西后墙/.test(parts[i].name)){
  const m=o.matrixWorld.clone();if(o.isInstancedMesh){const a=new THREE.Matrix4();o.getMatrixAt(i,a);m.multiply(a);}
  const bb=o.geometry.boundingBox.clone().applyMatrix4(m);console.log(parts[i].name,bb.min.toArray(),bb.max.toArray());
 }
});
