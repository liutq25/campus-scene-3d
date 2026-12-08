const {THREE,scene}=require('./inspect-scene.cjs');
const ray=new THREE.Raycaster(new THREE.Vector3(113.312,4.5,49.108),new THREE.Vector3(-.535,0,-.845),0,1);ray.layers.enable(1);
const meshes=[];scene.traverse(o=>{if(o.isMesh&&!o.userData.renderBatch)meshes.push(o)});
for(const o of meshes)for(const m of (Array.isArray(o.material)?o.material:[o.material]))m.side=THREE.DoubleSide;
const all=[];for(let i=0;i<16;i++){ray.ray.direction.set(Math.cos(i*Math.PI/8),0,Math.sin(i*Math.PI/8));for(const h of ray.intersectObjects(meshes,false).slice(0,2))all.push({name:h.object.userData.parts?.[h.instanceId]?.name||h.object.name,distance:h.distance,point:h.point.toArray()});}console.log('RADIAL',JSON.stringify(all.sort((a,b)=>a.distance-b.distance).slice(0,10)));
for(const y of [3.8,3.95,5.1,5.3]){ray.ray.origin.y=y;const all=[];for(let i=0;i<32;i++){ray.ray.direction.set(Math.cos(i*Math.PI/16),0,Math.sin(i*Math.PI/16));for(const h of ray.intersectObjects(meshes,false).slice(0,1))all.push({name:h.object.userData.parts?.[h.instanceId]?.name||h.object.name,distance:h.distance,point:h.point.toArray()});}console.log('HEIGHT',y,JSON.stringify(all.sort((a,b)=>a.distance-b.distance).slice(0,3)));}
console.log('BLOCKERS',JSON.stringify(ray.intersectObjects(meshes,false).slice(0,8).map(h=>({name:h.object.userData.parts?.[h.instanceId]?.name||h.object.name,distance:h.distance,point:h.point.toArray()}))));
const near=[];for(const o of meshes){o.geometry.computeBoundingBox();for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
 const m=o.matrixWorld.clone();if(o.isInstancedMesh){const a=new THREE.Matrix4();o.getMatrixAt(i,a);m.multiply(a)}const bb=o.geometry.boundingBox.clone().applyMatrix4(m);
 if(bb.min.y<5.5&&bb.max.y>3.8&&bb.min.x<112.7&&bb.max.x>111.8&&bb.min.z<57.2&&bb.max.z>56.3)near.push({name:o.userData.parts?.[i]?.name||o.name,min:bb.min.toArray(),max:bb.max.toArray()});
}}console.log('NEAR',JSON.stringify(near));
