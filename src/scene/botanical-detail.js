/* Leaf sprays replace the solid polygonal crown skin. Their original envelope remains
 * the collision proxy, so a visual leaf never becomes an invisible wall in a walkway. */
const campusBotanicalDetail=(()=>{
 const mode=/(?:\?|&)appearance=(original|pilot|all)(?:&|$)/.exec(location.search||'')?.[1]||'all';
 const report={enabled:mode!=='original',crowns:0,spraysPerCrown:[],collisionEnvelopesPreserved:true};
 if(mode==='original')return report;
 let seed=970331;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d',{willReadFrequently:true});
 g.clearRect(0,0,256,256);
 // Woody branchlet stem
 g.strokeStyle='#5c533c';g.lineWidth=2.6;g.lineCap='round';
 g.beginPath();g.moveTo(95,246);g.bezierCurveTo(96,164,104,90,99,18);g.stroke();
 for(let i=0;i<18;i++){
  const side=i%2?1:-1,y=232-i*11.8,x=98+side*(22+rand()*32),angle=side*(.42+rand()*.52);
  g.strokeStyle='#6d664a';g.lineWidth=1.4;g.beginPath();g.moveTo(98,y+9);g.lineTo(x,y-6);g.stroke();
  // Sub-cluster of 2 overlapping banyan leaves per petiole for lush botanical density
  for(let sub=0;sub<2;sub++){
   g.save();g.translate(x+(sub?side*7:-side*3),y-8-(sub*6));g.rotate(angle+(sub?.28:-.18));
   const lw=14+rand()*5,lh=23+rand()*6;
   const grad=g.createLinearGradient(-lw,-lh,lw,lh);
   grad.addColorStop(0,'#d4dfb8');grad.addColorStop(.42,'#aebf8e');grad.addColorStop(1,'#7d9263');
   g.fillStyle=grad;g.beginPath();
   g.moveTo(0,-lh);g.bezierCurveTo(lw*1.25,-lh*.45,lw*1.05,lh*.48,0,lh);
   g.bezierCurveTo(-lw*1.05,lh*.42,-lw*1.22,-lh*.45,0,-lh);g.fill();
   g.strokeStyle='rgba(218,228,186,.35)';g.lineWidth=.8;g.beginPath();g.moveTo(0,-lh*.86);g.lineTo(0,lh*.86);g.stroke();
   g.restore();
  }
 }
 // Right-hand atlas strip is a dense, shaded opaque inner crown; the sprays use only the left [0..0.74].
 g.fillStyle='#6d8058';g.fillRect(194,0,62,256);
 g.save();g.beginPath();g.rect(194,0,62,256);g.clip();
 for(let i=0;i<1400;i++){
  const ex=194+rand()*62,ey=rand()*256,erot=rand()*Math.PI,erx=1.4+rand()*2.8,ery=2.4+rand()*4.5;
  g.fillStyle=['#9eb282','#7a9061','#586e44','#8ca172','#475c36'][i%5];
  g.beginPath();g.ellipse(ex,ey,erx,ery,erot,0,Math.PI*2);g.fill();
 }
 g.restore();
 const texture=new THREE.CanvasTexture(cv);texture.encoding=THREE.sRGBEncoding;texture.anisotropy=4;
 const geometries=new Map(),materials=new Map(),items=[];
 scene.traverse(o=>{
  if(!o.isMesh||/草土地|土壤|地面|花池|树池|投影|阴影/.test(o.name))return;
  if(/IcosahedronGeometry|SphereGeometry/.test(o.geometry.type)||o.geometry.type==='BufferGeometry'&&/树冠|灌木/.test(o.name))items.push(o);
 });
 function leafGeometry(source,forest){
  const key=source.uuid+'|'+forest;if(geometries.has(key))return geometries.get(key);
  source.computeBoundingSphere();const radius=source.boundingSphere.radius,center=source.boundingSphere.center;
  const count=forest?96:232,p=[],n=[],uv=[],colors=[],ix=[];
  for(let i=0;i<count;i++){
   const y=1-2*rand(),angle=rand()*Math.PI*2,r=Math.sqrt(1-y*y);
   const innerShell=i%5===0,radRatio=innerShell?.54:.74+rand()*.20,rad=radius*radRatio;
   const normal=new THREE.Vector3(r*Math.cos(angle),y,r*Math.sin(angle));
   const origin=normal.clone().multiplyScalar(rad).add(center),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),normal);
   q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),rand()*Math.PI*2));
   const size=radius*(forest?.53:.42)*(.84+rand()*.34);
   // Volumetric self-shadowing: upper/outer leaves catch sun, lower/inner foliage sits in natural canopy shadow without crushing to black.
   const hemiAO=.60+.40*THREE.MathUtils.clamp(y*.5+.5,0,1);
   const sunBias=.90+.14*Math.max(0,normal.x*.42+normal.y*.74+normal.z*.52);
   const depthAO=innerShell?.76:.90+rand()*.14;
   const shade=hemiAO*sunBias*depthAO;
   const start=p.length/3;
   const corners=[[-.50,-.58],[.50,-.58],[.50,.58],[-.50,.58]];
   for(let j=0;j<4;j++){
    const point=new THREE.Vector3(corners[j][0]*size,corners[j][1]*size,0).applyQuaternion(q).add(origin);
    p.push(point.x,point.y,point.z);
    // Blend leaf card normal with spherical crown normal for smooth volumetric lighting
    const bn=normal.clone().multiplyScalar(.78).add(new THREE.Vector3(0,.22,0)).normalize();
    n.push(bn.x,bn.y,bn.z);
    uv.push(j===0||j===3?0:.735,j<2?0:1);
    colors.push(shade*(.96+rand()*.06),shade,shade*(.92+rand()*.06));
   }
   ix.push(start,start+1,start+2,start,start+2,start+3);
  }
  // Dense shaded interior core prevents sky holes through the canopy while preserving deep foliage shadow.
  const sp=source.attributes.position,base=p.length/3;
  for(let i=0;i<sp.count;i++){
   const vx=sp.getX(i)-center.x,vy=sp.getY(i)-center.y,vz=sp.getZ(i)-center.z;
   p.push(center.x+vx*.68,center.y+vy*.68,center.z+vz*.68);
   const radial=new THREE.Vector3(vx,vy,vz).normalize();
   n.push(radial.x,radial.y,radial.z);const sourceUV=source.attributes.uv;
   uv.push(.765+(sourceUV?sourceUV.getX(i):i%13/13)*.225,sourceUV?sourceUV.getY(i):i%17/17);
   const coreShade=.52+.32*THREE.MathUtils.clamp(radial.y*.5+.5,0,1);
   colors.push(coreShade*.94,coreShade,coreShade*.90);
  }
  const sourceIx=source.index?Array.from(source.index.array):Array.from({length:sp.count},(_,i)=>i);ix.push(...sourceIx.map(i=>i+base));
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(ix);geo.computeBoundingBox();geo.computeBoundingSphere();
  geo.userData={leafSprays:count};geometries.set(key,geo);return geo;
 }
 for(const o of items){
  if(mode==='pilot'){let match=false;for(let p=o;p;p=p.parent)if(/高二|东侧教学|湖岸/.test(p.name))match=true;if(!match)continue;}
  const mats=Array.isArray(o.material)?o.material:[o.material],m=mats[0],c=m.color;
  if(mats.length!==1||!c||!/树冠|树叶|灌木/.test(o.name)&&!(c.g>c.r*1.17&&c.g>c.b*1.12)&&!(o.isInstancedMesh&&o.instanceColor&&o.geometry.type==='IcosahedronGeometry'&&!/石|岩|人|学生/.test(o.name)))continue;
  const forest=/林坡.*树冠/.test(o.name);
  o.userData.foliageCollisionGeometry=o.geometry;
  o.geometry=leafGeometry(o.geometry,forest);
  if(!materials.has(m)){
   const leaf=new THREE.MeshLambertMaterial({color:m.color,map:texture,alphaTest:.46,side:THREE.DoubleSide,vertexColors:true});
   leaf.name='真实叶簇与透空枝叶';leaf.userData.botanical=true;materials.set(m,leaf);
  }
  o.material=materials.get(m);o.castShadow=!o.userData.noCastShadow;o.receiveShadow=true;
  o.userData.botanicalDetail={sourceEnvelope:true,sprays:o.geometry.userData.leafSprays};
  report.crowns+=o.isInstancedMesh?o.count:1;
 }
 report.spraysPerCrown=[96,232];return report;
})();
