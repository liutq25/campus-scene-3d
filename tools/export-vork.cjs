/* Export the logical Three.js meshes once, including instanced transforms and Canvas textures. */
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const {createCanvas}=require('C:/Users/liutq/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.argv[2]||'vork-campus/pilot');
const profile=process.argv[3]||'pilot',html=path.resolve(process.argv[4]||'校园运动场场景还原.html');
const runtime=process.env.VORK_EXE||'C:/Users/liutq/Desktop/GPT 临时/Vork/vork-runtime/vork.exe';
fs.mkdirSync(out,{recursive:true});
const {THREE,scene,get}=require('./load-scene.cjs')(html,profile);
const doc={asset:{version:'2.0',generator:'Campus logical-mesh exporter'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[],images:[],textures:[],samplers:[],extensionsUsed:['KHR_texture_transform']};
const blocks=[];let offset=0;const geometries=new Map(),textures=new Map(),materials=new Map(),normalTextures=new Map();
const stats={profile,source:html,nodes:0,sharedMeshes:0,materials:0,textures:0,triangles:0,mirroredNodes:0,skippedShaderMeshes:0,skippedRenderBatches:0,bounds:{min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]},approximations:['Lambert/Phong surfaces translated to metallic-roughness PBR','Procedural browser sky replaced by a Vork Nishita sky','Browser controls and collision stay in the HTML application']};
function block(bytes){const b=Buffer.from(bytes);const index=doc.bufferViews.length;doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:b.length});blocks.push(b);const pad=(4-b.length%4)%4;if(pad)blocks.push(Buffer.alloc(pad));offset+=b.length+pad;return index;}
function accessor(values,size,type=5126){const array=type===5125?new Uint32Array(values):new Float32Array(values);const a={bufferView:block(Buffer.from(array.buffer,array.byteOffset,array.byteLength)),componentType:type,count:values.length/size,type:{1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4'}[size]};
 if(size===3&&type===5126){a.min=[Infinity,Infinity,Infinity];a.max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<values.length;i++) {const k=i%3;a.min[k]=Math.min(a.min[k],values[i]);a.max[k]=Math.max(a.max[k],values[i]);}}
 doc.accessors.push(a);return doc.accessors.length-1;}
function texture(map,isNormal=false){
 const key=map.uuid+(isNormal?'n':'');if(textures.has(key))return textures.get(key);
 const image=map.image;if(!image||!image.width||!image.height)throw Error('Texture without a decoded image');
 const canvas=createCanvas(image.width,image.height),g=canvas.getContext('2d');
 if(map.flipY){g.translate(0,canvas.height);g.scale(1,-1);}g.drawImage(image,0,0);
 const imageIndex=doc.images.length;doc.images.push({bufferView:block(canvas.toBuffer('image/png')),mimeType:'image/png',name:'canvas-'+imageIndex});
 const sampler={wrapS:map.wrapS===THREE.RepeatWrapping?10497:33071,wrapT:map.wrapT===THREE.RepeatWrapping?10497:33071,magFilter:9729,minFilter:9987};
 const si=doc.samplers.findIndex(s=>JSON.stringify(s)===JSON.stringify(sampler));const samplerIndex=si<0?doc.samplers.push(sampler)-1:si;
 const index=doc.textures.push({source:imageIndex,sampler:samplerIndex})-1;textures.set(key,index);return index;
}
function binding(map,isNormal=false){return{index:texture(map,isNormal),extensions:{KHR_texture_transform:{scale:[map.repeat.x,map.repeat.y],offset:[map.offset.x,map.offset.y],rotation:map.rotation||0}}};}
function bumpNormal(m){
 const map=m.bumpMap;if(!map)return null;const key=map.uuid+'|'+m.bumpScale;if(normalTextures.has(key))return normalTextures.get(key);
 const image=map.image,w=image.width,h=image.height,cv=createCanvas(w,h),g=cv.getContext('2d');g.drawImage(image,0,0);
 const data=g.getImageData(0,0,w,h),rgb=data.data,result=g.createImageData(w,h),sample=(x,y)=>{const p=((y+h)%h*w+(x+w)%w)*4;return(.2126*rgb[p]+.7152*rgb[p+1]+.0722*rgb[p+2])/255;};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(sample(x+1,y)-sample(x-1,y))*(m.bumpScale||.03)*64,dy=(sample(x,y+1)-sample(x,y-1))*(m.bumpScale||.03)*64,n=new THREE.Vector3(-dx,dy,1).normalize(),p=(y*w+x)*4;result.data[p]=(n.x*.5+.5)*255;result.data[p+1]=(n.y*.5+.5)*255;result.data[p+2]=(n.z*.5+.5)*255;result.data[p+3]=255;}
 g.putImageData(result,0,0);const t=new THREE.CanvasTexture(cv);t.flipY=map.flipY;t.repeat.copy(map.repeat);t.offset.copy(map.offset);t.wrapS=map.wrapS;t.wrapT=map.wrapT;normalTextures.set(key,t);return t;
}
function material(m,tint){
 const key=m.uuid+'|'+tint.toArray().map(v=>v.toFixed(5)).join(',');if(materials.has(key))return materials.get(key);
 const color=m.color?m.color.clone():new THREE.Color(0xffffff);if(!m.userData.physicallyLinear)color.convertSRGBToLinear();color.multiply(tint);
 const n={name:'campus_material_'+doc.materials.length,pbrMetallicRoughness:{baseColorFactor:[...color.toArray(),m.opacity===undefined?1:m.opacity],metallicFactor:m.metalness||0,roughnessFactor:m.roughness===undefined?.80:m.roughness},doubleSided:true};
 if(m.map)n.pbrMetallicRoughness.baseColorTexture=binding(m.map);
 const normal=m.normalMap||bumpNormal(m);if(normal)n.normalTexture=binding(normal,true);
 if(m.alphaTest){n.alphaMode='MASK';n.alphaCutoff=m.alphaTest;}else if(m.transparent)n.alphaMode='BLEND';
 // Browser-unlit values have display brightness, while Vork exposes physical radiance.
 // Relight these signs, clouds and markings as diffuse surfaces instead of delivering near-black unlit paint.
 if(m.isMeshBasicMaterial||m.isLineBasicMaterial)n.pbrMetallicRoughness.roughnessFactor=.90;
 if(m.emissive&&m.emissive.getHex()!==0){const e=m.emissive.clone();if(!m.userData.physicallyLinear)e.convertSRGBToLinear();n.emissiveFactor=e.multiplyScalar(m.emissiveIntensity||1).toArray().map(v=>Math.min(1,v));}
 const index=doc.materials.push(n)-1;materials.set(key,index);return index;
}
function mesh(geometry,mats,tint){
 const ids=mats.map(m=>material(m,tint)),key=geometry.uuid+'|'+ids.join(',');if(geometries.has(key))return geometries.get(key);
 const p=geometry.attributes.position;if(!geometry.attributes.normal||geometry.attributes.normal.count!==p.count)geometry.computeVertexNormals();const normal=geometry.attributes.normal,uv=geometry.attributes.uv,col=geometry.attributes.color;
 const data={POSITION:accessor(Array.from(p.array),3),NORMAL:accessor(Array.from(normal.array),3)};
 if(uv&&uv.count===p.count)data.TEXCOORD_0=accessor(Array.from(uv.array),2);
 if(col&&col.count===p.count&&mats.some(m=>m.vertexColors))data.COLOR_0=accessor(Array.from(col.array),col.itemSize);
 const indices=geometry.index?Array.from(geometry.index.array):Array.from({length:p.count},(_,i)=>i),groups=mats.length>1?geometry.groups:[{start:0,count:indices.length,materialIndex:0}],primitives=[];
 for(const g of groups){const index=indices.slice(g.start,g.start+g.count);if(!index.length)continue;primitives.push({attributes:data,indices:accessor(index,1,5125),material:ids[g.materialIndex||0],mode:4});stats.triangles+=index.length/3;}
 const index=doc.meshes.push({primitives})-1;geometries.set(key,index);return index;
}
const matrix=new THREE.Matrix4(),im=new THREE.Matrix4(),position=new THREE.Vector3(),rotation=new THREE.Quaternion(),scale=new THREE.Vector3(),tint=new THREE.Color();
scene.traverse(o=>{
 if(!o.isMesh||!o.visible)return;
 if(o.userData.renderBatch){stats.skippedRenderBatches++;return;}
 for(let p=o.parent;p;p=p.parent)if(!p.visible)return;
 const mats=Array.isArray(o.material)?o.material:[o.material];if(mats.some(m=>m.isShaderMaterial)){stats.skippedShaderMeshes++;return;}
 if(!o.geometry.attributes.position?.count||o.geometry.index&&o.geometry.index.count===0){stats.emptyMeshes=(stats.emptyMeshes||0)+1;return;}o.geometry.computeBoundingBox();
 const count=o.isInstancedMesh?o.count:1;
 for(let i=0;i<count;i++){
  matrix.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(i,im);matrix.multiply(im);}if(matrix.determinant()===0)continue;
  matrix.decompose(position,rotation,scale);const reconstructed=new THREE.Matrix4().compose(position,rotation,scale);let exportGeometry=o.geometry;
  if(matrix.elements.some((v,j)=>Math.abs(v-reconstructed.elements[j])>1e-4)){
   // The oblique courtyard has genuine sheared instances. Bake their exact matrix, never approximate it as TRS.
   exportGeometry=o.geometry.clone();exportGeometry.applyMatrix4(matrix);position.set(0,0,0);rotation.identity();scale.set(1,1,1);stats.bakedShearNodes=(stats.bakedShearNodes||0)+1;
  }
  tint.setRGB(1,1,1);if(o.isInstancedMesh&&o.instanceColor){o.getColorAt(i,tint);if(!o.userData.campusInstanceLinear)tint.convertSRGBToLinear();}
  const name=(o.userData.parts?.[i]?.name||o.name||'mesh').replace(/\//g,'_')+'__'+doc.nodes.length;
  const node={name,mesh:mesh(exportGeometry,mats,tint),translation:position.toArray(),rotation:rotation.toArray(),scale:scale.toArray()};doc.scenes[0].nodes.push(doc.nodes.push(node)-1);
  const b=o.geometry.boundingBox.clone().applyMatrix4(matrix);for(let k=0;k<3;k++){stats.bounds.min[k]=Math.min(stats.bounds.min[k],b.min.getComponent(k));stats.bounds.max[k]=Math.max(stats.bounds.max[k],b.max.getComponent(k));}
  if(matrix.determinant()<0)stats.mirroredNodes++;
 }
});
// glTF line modes are not a ray-traced surface. Retain track markings, wires and tower bars as thin prisms.
const lineUnit=new THREE.BoxGeometry(1,1,1),axisY=new THREE.Vector3(0,1,0);
scene.traverse(o=>{
 if(o.isSprite){stats.replacedSunSprites=(stats.replacedSunSprites||0)+1;return;}
 if(!o.isLine||!o.visible)return;for(let p=o.parent;p;p=p.parent)if(!p.visible)return;
 const p=o.geometry.attributes.position;if(!p?.count)return;const ix=o.geometry.index?Array.from(o.geometry.index.array):Array.from({length:p.count},(_,i)=>i);
 const count=o.isLineSegments?Math.floor(ix.length/2):ix.length-(o.isLineLoop?0:1);
 for(let i=0;i<count;i++){
  const a=new THREE.Vector3().fromBufferAttribute(p,ix[o.isLineSegments?i*2:i]).applyMatrix4(o.matrixWorld),b=new THREE.Vector3().fromBufferAttribute(p,ix[o.isLineSegments?i*2+1:(i+1)%ix.length]).applyMatrix4(o.matrixWorld);
  const direction=b.clone().sub(a),length=direction.length();if(length<1e-6)continue;direction.normalize();
  const up=Math.abs(direction.y)>.99?new THREE.Vector3(0,0,1):axisY,right=new THREE.Vector3().crossVectors(direction,up).normalize(),third=new THREE.Vector3().crossVectors(right,direction).normalize();
  const basis=new THREE.Matrix4().makeBasis(right,direction,third),quat=new THREE.Quaternion().setFromRotationMatrix(basis),center=a.clone().add(b).multiplyScalar(.5),width=o.isLineLoop?.055:.014;
  const node={name:(o.name||'线段').replace(/\//g,'_')+'__'+doc.nodes.length,mesh:mesh(lineUnit,[o.material],new THREE.Color(0xffffff)),translation:center.toArray(),rotation:quat.toArray(),scale:[width,length,o.isLineLoop?.006:width]};
  doc.scenes[0].nodes.push(doc.nodes.push(node)-1);stats.lineSegmentsPreserved=(stats.lineSegmentsPreserved||0)+1;
 }
});
stats.approximations.push('WebGL line primitives converted to narrow physical prisms for ray tracing; decorative sun sprite replaced by physical sky/sun');
stats.approximations.push('Browser-unlit signs, cloud meshes and line paint receive diffuse physical lighting in Vork');
doc.buffers.push({byteLength:offset});const json=Buffer.from(JSON.stringify(doc));const jsonPad=Buffer.alloc((4-json.length%4)%4,32),bin=Buffer.concat(blocks),header=Buffer.alloc(12),jh=Buffer.alloc(8),bh=Buffer.alloc(8);
header.writeUInt32LE(0x46546c67,0);header.writeUInt32LE(2,4);header.writeUInt32LE(12+8+json.length+jsonPad.length+8+bin.length,8);jh.writeUInt32LE(json.length+jsonPad.length,0);jh.writeUInt32LE(0x4e4f534a,4);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);
const file=path.join(out,'campus.glb');fs.writeFileSync(file,Buffer.concat([header,jh,json,jsonPad,bh,bin]));
stats.nodes=doc.nodes.length;stats.sharedMeshes=doc.meshes.length;stats.materials=doc.materials.length;stats.textures=doc.textures.length;stats.bytes=fs.statSync(file).size;stats.sha256=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const env={...process.env,VORK_NO_UPDATE_NOTIFIER:'1',VORK_CACHE_DIR:path.join(root,'.scene-review/vork-cache')};
const sky=JSON.parse(cp.execFileSync(runtime,['std','sky',JSON.stringify({sun_elevation:.95,sun_rotation:-1.0,aerosol_density:1.5})],{env,encoding:'utf8',windowsHide:true}));
sky.nodes.find(n=>n.shape==='sun').angle=.035;
const cameras=[{name:'bridge',eye:[98,18.3,47],target:[76.5,7.4,57],fov:35,space:'east'},{name:'lake',eye:[87,6.5,67.7],target:[104.1,10.5,48.5],fov:54,space:'east'},{name:'field',eye:[25,9,-24],target:[96,10,40],fov:54},{name:'senior',eye:[35,35,15],target:[0,15,116],fov:54}];
for(const c of cameras){const map=p=>{if(c.space==='east'){const q=get(`eastCourtPlanPoint(${p[0]},${p[2]})`);return[q[0],p[1],q[1]];}return p;};c.eye=map(c.eye);c.target=map(c.target);
 const world={version:2,materials:sky.materials,nodes:[{type:'asset',name:'Campus',file:'campus.glb'},...sky.nodes,{type:'camera',name:'PhotoCamera',translation:c.eye,target:c.target,material:{program:'std/camera',inputs:{fit:'vertical',sensor_height:24,lens:12/Math.tan(c.fov*Math.PI/360),clip_start:.1,clip_end:3000}}}],composition:{space:'3d',view:{program:'std/agx',inputs:{look:'medium_high_contrast',exposure:-4}}},render:{camera:'PhotoCamera',resolution:[1200,800],duration:1}};
 fs.writeFileSync(path.join(out,c.name+'.json'),JSON.stringify(world,null,2));}
fs.writeFileSync(path.join(out,'export-report.json'),JSON.stringify({...stats,cameras},null,2));
fs.writeFileSync(path.join(out,'CREDITS.md'),'Geometry and existing procedural textures: campus project, retained and converted to glTF.\nNew water-wave normal texture: generated mathematically by src/scene/appearance.js.\nNo new third-party model or texture was downloaded.\nSky and sunlight: Vork std/sky; browser fog and glow are not exported as volumes.\nBrowser-unlit signs and markings are relit as diffuse surfaces for physical exposure; alpha masks remain transparent.\nReference photos are used for checking; they are not embedded in the GLB.\n');
console.log(JSON.stringify(stats));
