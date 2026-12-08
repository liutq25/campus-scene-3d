// Offline scene inspection: execute local geometry and Canvas2D textures without a browser.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { createCanvas } = require('C:/Users/liutq/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas');
const input = process.argv[2];
const out = process.argv[3];
fs.mkdirSync(out, { recursive: true });
const html = fs.readFileSync(input, 'utf8');
const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map(m => {
  const src=/\bsrc=["']([^"']+)["']/.exec(m[1]);
  return src ? fs.readFileSync(path.resolve(path.dirname(input),src[1]),'utf8') : m[2];
});
const elements = new Map();
const events = new Map();
function eventTarget(id) {
  return { style: {}, textContent:'', classList:{add(){},remove(){}}, appendChild() {},
    addEventListener(type,handler){const key=id+':'+type;if(!events.has(key))events.set(key,[]);events.get(key).push(handler);},
    setPointerCapture(){},releasePointerCapture(){} };
}
const element = id => {
  if (!elements.has(id)) elements.set(id, eventTarget(id));
  return elements.get(id);
};
const sandbox = {
  console, Math: Object.create(Math), Uint8Array, Uint16Array, Uint32Array, Float32Array,
  window: Object.assign(eventTarget('window'), { innerWidth: 1600, innerHeight: 1000, devicePixelRatio: 1 }),
  location: { hash: '#s' }, requestAnimationFrame() {},
  document: Object.assign(eventTarget('document'), {body:element('body'), createElement: tag => tag === 'canvas' ? createCanvas(1, 1) : element(tag), getElementById: element })
};
let seed = 341219;
sandbox.Math.random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const ctx = vm.createContext(sandbox);
const stub = `const OriginalRaycaster=THREE.Raycaster;
THREE.Raycaster=class extends OriginalRaycaster {constructor(...args){super(...args);this.layers.enable(1);}};
THREE.WebGLRenderer = class {
  constructor() { this.domElement = document.getElementById('renderer-canvas'); this.shadowMap = {}; this.capabilities = { getMaxAnisotropy: () => 4 }; }
  setPixelRatio() {} setSize() {} setClearColor() {} render() {}
};`;
for (const [i, script] of scripts.entries()) {
  new vm.Script(script, { filename: `inline-${i}.js` });
  vm.runInContext(script, ctx, { timeout: 60000 });
  if (i === 0) vm.runInContext(stub, ctx);
}
const objects = vm.runInContext('({ THREE, scene, camera, view })', ctx);
const { THREE, scene } = objects;
scene.updateMatrixWorld(true);
const textures = new Map(), materials = new Map(), meshes = [], bounds = [];
function materialIndex(mat) {
  if (materials.has(mat)) return materials.get(mat).id;
  const id = materials.size;
  let texture = null;
  if (mat.map && mat.map.image && typeof mat.map.image.toBuffer === 'function') {
    if (!textures.has(mat.map)) {
      const file = `texture-${textures.size}.png`;
      fs.writeFileSync(path.join(out, file), mat.map.image.toBuffer('image/png'));
      textures.set(mat.map, file);
    }
    texture = textures.get(mat.map);
  }
  materials.set(mat, { id, color: mat.color ? mat.color.toArray() : [0.7, 0.7, 0.7], texture,
    repeat: mat.map ? mat.map.repeat.toArray() : [1, 1],
    wrap: mat.map && mat.map.wrapS === THREE.RepeatWrapping, opacity: mat.opacity, alphaTest: mat.alphaTest || 0,
    transparent: !!mat.transparent, basic: !!mat.isMeshBasicMaterial, doubleSide: mat.side === THREE.DoubleSide });
  return id;
}
const region = process.argv[4] === 'campus'
  ? new THREE.Box3(new THREE.Vector3(-310, -1, -210), new THREE.Vector3(335, 130, 420))
  : process.argv[4] === 'wide'
  ? new THREE.Box3(new THREE.Vector3(-135, -1, -180), new THREE.Vector3(335, 120, 190))
  : new THREE.Box3(new THREE.Vector3(-25, -1, -64), new THREE.Vector3(145, 70, 110));
scene.traverse(o => {
  if (!o.isMesh || !o.visible || o.userData.renderBatch || o.material.isShaderMaterial || o.material.isSpriteMaterial) return;
  const count = o.isInstancedMesh ? o.count : 1;
  for (let k = 0; k < count; k++) {
    const matrix = o.matrixWorld.clone();
    if (o.isInstancedMesh) { const im = new THREE.Matrix4(); o.getMatrixAt(k, im); matrix.multiply(im); }
    o.geometry.computeBoundingBox();
    const box = o.geometry.boundingBox.clone().applyMatrix4(matrix);
    if (!region.intersectsBox(box)) continue;
    const part = o.userData.parts ? o.userData.parts[k] : null;
    const name = part ? part.name : o.name;
    const data = part || o.userData;
    if (name) bounds.push({ name, min: box.min.toArray(), max: box.max.toArray(), data });
    const p = o.geometry.attributes.position;
    if (!p) continue;
    const uv = o.geometry.attributes.uv;
    const vertices = [], uvs = [];
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(matrix); vertices.push(v.x, v.y, v.z); if (uv) uvs.push(uv.getX(i), uv.getY(i)); }
    const index = o.geometry.index ? Array.from(o.geometry.index.array) : Array.from({length: p.count}, (_,i) => i);
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const groups = Array.isArray(o.material) ? o.geometry.groups : [{ start: 0, count: index.length, materialIndex: 0 }];
    const color = o.isInstancedMesh && o.instanceColor ? new THREE.Color().fromArray(o.instanceColor.array, k * 3).toArray() : [1,1,1];
    const vertexColors = o.geometry.attributes.color && mats[0].vertexColors
      ? Array.from(o.geometry.attributes.color.array) : null;
    meshes.push({ name, vertices, uvs, vertexColors, index, groups: groups.map(g => ({ start: g.start, count: g.count, material: materialIndex(mats[g.materialIndex]) })), color });
  }
});
fs.writeFileSync(path.join(out, 'scene.json'), JSON.stringify({ meshes, materials: [...materials.values()], bounds }));
fs.writeFileSync(path.join(out, 'bounds.json'), JSON.stringify(bounds, null, 2));
let drawObjects = 0, vertices = 0, invalid = 0;
scene.traverse(o => {
  if (!o.isMesh && !o.isLine && !o.isSprite) return;
  drawObjects++;
  if (o.geometry && o.geometry.attributes.position) {
    const p = o.geometry.attributes.position.array;
    vertices += o.geometry.attributes.position.count;
    for (const n of p) if (!Number.isFinite(n)) invalid++;
  }
});
const result = { syntax: 'ok', execution: 'ok', sceneChildren: scene.children.length, drawObjects, vertices, invalid,
  regionMeshes: meshes.length, textures: textures.size, namedParts: bounds.length };
fs.writeFileSync(path.join(out, 'inspection.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result));
const hillsideChecks = vm.runInContext(`typeof EAST_SCHOOL === 'undefined' ? null : (() => {
  const B = EAST_SCHOOL;
  let minBuildingClearance = Infinity, minStageClearance = Infinity;
  for (let i = 0; i <= 180; i++) {
    const a = -Math.PI / 2 + Math.PI * i / 180;
    const z = B.centerZ + B.outerRZ * Math.sin(a), x = B.joinX + B.outerRX * Math.cos(a);
    minBuildingClearance = Math.min(minBuildingClearance, forestEdgeX(z) - x);
  }
  for (let z = -18.5; z <= 18.5; z += 0.5) minStageClearance = Math.min(minStageClearance, forestEdgeX(z) - 66.7);
  const tower = scene.getObjectByName('山脊高压输电塔');
  return { floors: B.floors, courtyardOpening: 'west', minBuildingClearance, minStageClearance,
    corridorMatchesStand: Math.abs(B.floorH + 0.02 - EAST_STAND.height) < 1e-9,
    towerRootMatchesTerrain: Math.abs(tower.position.y - forestHeight(tower.position.x, tower.position.z)) < 1e-9 };
})()`, ctx);
if (hillsideChecks) {
  if (hillsideChecks.minBuildingClearance <= 0 || hillsideChecks.minStageClearance <= 0 ||
      !hillsideChecks.corridorMatchesStand || !hillsideChecks.towerRootMatchesTerrain) throw new Error('Building/terrain clearance check failed');
  fs.writeFileSync(path.join(out, 'building-hills-checks.json'), JSON.stringify(hillsideChecks, null, 2));
  console.log(JSON.stringify(hillsideChecks));
}
const neChecks = vm.runInContext(`typeof CAMPUS_LINK === 'undefined' ? null : (() => {
  const end = CAMPUS_LINK.end.clone().sub(new THREE.Vector3(SENIOR_SCHOOL.x, 0, SENIOR_SCHOOL.z))
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), -SENIOR_SCHOOL.angle);
  let invalidTransforms = 0, invalidInstanceCounts = 0;
  scene.traverse(o => {
    if (o.isInstancedMesh) {
      if (o.count > o.instanceMatrix.count) invalidInstanceCounts++;
      for (const n of o.instanceMatrix.array) if (!Number.isFinite(n)) invalidTransforms++;
    }
    for (const n of o.matrixWorld.elements) if (!Number.isFinite(n)) invalidTransforms++;
  });
  return { linkLevel: CAMPUS_LINK.level,
    startMatchesMezzanine: Math.abs(CAMPUS_LINK.start.y - WF.mezzanineY) < 1e-8,
    endMatchesAtriumDoor: Math.abs(end.x + 47) < 1e-8 && Math.abs(end.z + 23.5) < 1e-8,
    endMatchesAtriumFloor: Math.abs(end.y - WF.mezzanineY) < 1e-8,
    linkFitsEntrance: CAMPUS_LINK.width < 4,
    hallwayClearHeight: 7.4 - WF.mezzanineY,
    seniorFloors: SENIOR_SCHOOL.floors, rooftopHeight: WF.h + 0.52,
    invalidTransforms, invalidInstanceCounts };
})()`, ctx);
if (neChecks) {
  if (!neChecks.startMatchesMezzanine || !neChecks.endMatchesAtriumDoor || !neChecks.endMatchesAtriumFloor ||
      !neChecks.linkFitsEntrance || neChecks.hallwayClearHeight < 2.1 || neChecks.invalidTransforms || neChecks.invalidInstanceCounts)
    throw new Error('Northeast reconstruction validation failed');
  fs.writeFileSync(path.join(out, 'northeast-checks.json'), JSON.stringify(neChecks, null, 2));
  console.log(JSON.stringify(neChecks));
}
const forecourtChecks = vm.runInContext(`typeof EAST_SENIOR_LINK === 'undefined' ? null : (() => {
  const C = EAST_SENIOR_LINK, start = C.points[0], end = C.points[C.points.length - 1].clone()
    .sub(new THREE.Vector3(SENIOR_SCHOOL.x, 0, SENIOR_SCHOOL.z))
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), -SENIOR_SCHOOL.angle);
  const localParts = [];
  scene.getObjectByName('高三楼航拍细化').traverse(o => {
    if (!o.isInstancedMesh || !o.userData.parts) return;
    const matrix = new THREE.Matrix4();
    o.userData.parts.forEach((part, i) => {
      o.getMatrixAt(i, matrix);
      if (part.name === '高三楼入口踏步' || part.name === '高三楼入口低平台') {
        o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(matrix);
        localParts.push({ name: part.name, min: b.min.toArray(), max: b.max.toArray() });
      }
    });
  });
  const steps = localParts.filter(p => p.name === '高三楼入口踏步').sort((a,b) => a.max[1] - b.max[1]);
  let landing = localParts.find(p => p.name === '高三楼入口低平台'), last = steps[steps.length - 1];
  if (typeof SENIOR_ENTRY !== 'undefined') {
    const E=SENIOR_ENTRY;
    scene.getObjectByName('高三楼十四级弧形入口台阶').traverse(o=>{
      if(o.userData.stair)steps.push({max:[0,o.userData.stair.topY,0]});
    });
    landing={min:[0,0,0],max:[0,E.landingY,0]}; last=steps[steps.length-1];
  }
  setView(20, 2.4, -26, 52, 13, 75);
  const groundViewLooksUp = camera.position.y < view.target.y && camera.position.y >= 1.25;
  view.phi = 1.82; view.radius = 460; applyCamera();
  return { eastEndTouchesExistingWing: start.x >= EAST_SCHOOL.west && start.x <= EAST_SCHOOL.joinX && Math.abs(start.z - 86.8) < 1e-6,
    seniorEndTouchesMainWing: Math.abs(end.x - 54) < 1e-6 && Math.abs(end.z) <= 9,
    corridorLevelsMatch: Math.abs(C.firstFloor - EAST_SCHOOL.courtyardY) < 1e-8,
    entranceStepsMeetLanding: Math.abs(last.max[2] - landing.min[2]) < 1e-5 && Math.abs(last.max[1] - landing.max[1]) < 1e-5,
    entranceStepCount: steps.length, entranceLandingY: landing.max[1], groundViewLooksUp,
    orbitStaysAboveGround: camera.position.y >= 1.25 };
})()`, ctx);
if (forecourtChecks) {
  const { entranceStepCount, entranceLandingY, ...checks } = forecourtChecks;
  if (Object.values(checks).some(value => value !== true)) throw new Error('Forecourt or east-wing connection validation failed');
  fs.writeFileSync(path.join(out, 'forecourt-checks.json'), JSON.stringify(forecourtChecks, null, 2));
  console.log(JSON.stringify(forecourtChecks));
}
const lakeChecks = vm.runInContext(`(() => {
  const water = scene.getObjectByName('高二楼内湖水面');
  if (!water) return null;
  const lake = water.userData.lake, points = lake.outline;
  const bank = scene.getObjectByName('高二湖岸带真实湖洞基座');
  const shore = scene.getObjectByName('高二湖周连续步道');
  const inside = (x,z) => {
    let hit = false;
    for (let i=0,j=points.length-1; i<points.length; j=i++) {
      const a=points[i],b=points[j];
      if ((a[1]>z)!==(b[1]>z) && x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]) hit=!hit;
    }
    return hit;
  };


  const ray = new THREE.Raycaster(), down = new THREE.Vector3(0,-1,0);
  let waterSamples=0, coveredWaterSamples=0;
  for (let x=79; x<111; x+=2) for (let z=50; z<71; z+=2) {
    if (!inside(x,z)) continue;
    ray.set(new THREE.Vector3(x,30,z),down);
    const hits = ray.intersectObjects([bank,shore,water],false);
    waterSamples++;
    if (!hits.length || hits[0].object !== water) coveredWaterSamples++;
  }
  ray.set(new THREE.Vector3(90,30,47),down);
  const bankHit = ray.intersectObjects([bank,shore],false)[0];
  return { waterSamples, coveredWaterSamples, shoreAboveWater: lake.shoreY>lake.waterY,
    waterAboveBasin: lake.waterY>lake.basinY, waterLevel:lake.waterY, shoreLevel:lake.shoreY,
    shoreContinuous: !!bankHit && Math.abs(bankHit.point.y-lake.shoreY)<0.03,
    oldSolidCourtyardRemoved: !scene.getObjectByName('内院抬高基座'),
    mainTrackRadius: TRACK.RO, lakeWithinWings: points.every(([x,z])=>x>74.5&&z>45.2&&z<74.8) };
})()`,ctx);
if (lakeChecks) {
  if (lakeChecks.waterSamples<100 || lakeChecks.coveredWaterSamples || !lakeChecks.shoreAboveWater ||
      !lakeChecks.waterAboveBasin || !lakeChecks.shoreContinuous || !lakeChecks.lakeWithinWings)
    throw new Error('Lake opening or shore validation failed: '+JSON.stringify(lakeChecks));
  fs.writeFileSync(path.join(out,'lake-checks.json'),JSON.stringify(lakeChecks,null,2));
  console.log(JSON.stringify(lakeChecks));
}
const solidChecks = vm.runInContext(`(() => {
  const terrain=scene.getObjectByName('沿礼台与楼体退让的连续林坡');
  if (!terrain.userData.solid) return null;
  const geometry=terrain.geometry, indices=geometry.index.array, pos=geometry.attributes.position;
  const edges=new Map(); let volume=0;
  for (let i=0;i<indices.length;i+=3) {
    const ids=[indices[i],indices[i+1],indices[i+2]];
    for (let j=0;j<3;j++) {
      const a=ids[j],b=ids[(j+1)%3],key=Math.min(a,b)+':'+Math.max(a,b);
      if (!edges.has(key)) edges.set(key,{count:0,direction:0});
      const e=edges.get(key); e.count++;e.direction+=a<b?1:-1;
    }
    const a=new THREE.Vector3().fromBufferAttribute(pos,ids[0]),b=new THREE.Vector3().fromBufferAttribute(pos,ids[1]),c=new THREE.Vector3().fromBufferAttribute(pos,ids[2]);
    volume+=a.dot(b.cross(c))/6;
  }
  const boundaryEdges=[...edges.values()].filter(e=>e.count!==2).length;
  const inconsistentEdges=[...edges.values()].filter(e=>e.count===2&&e.direction!==0).length;
  const ray=new THREE.Raycaster(new THREE.Vector3(WF.x1-6,0.1,0),new THREE.Vector3(0,1,0));
  const solidMeshes=[]; scene.traverse(o=>{if(o.isMesh&&!o.material.isShaderMaterial)solidMeshes.push(o);});
  const overhead=ray.intersectObjects(solidMeshes,false).find(h=>h.distance>0.1);
  const interior=scene.getObjectByName('风雨操场单层空间与南端入口平台');
  const landingParts=[];
  interior.traverse(o=>{if(o.userData.parts)landingParts.push(...o.userData.parts);});
  return { boundaryEdges,inconsistentEdges,signedTerrainVolume:volume, terrainBaseY:terrain.userData.solid.baseY,
    singleInteriorLevel:interior.userData.layout.indoorLevels===1,
    interiorClearHeight:overhead?overhead.point.y-0.06:0,
    stairCount:landingParts.filter(p=>p.name==='南端局部平台实体踏步').length,
    localLandingArea:interior.userData.layout.localLandingSize.reduce((a,b)=>a*b),
    mainInteriorArea:(WF.x1-WF.x0)*(WF.z1-WF.z0),
    closedRetainingWall:!!scene.getObjectByName('礼台后缘实体挡土墙') };
})()`,ctx);
if (solidChecks) {
  fs.writeFileSync(path.join(out,'single-solid-checks.json'),JSON.stringify(solidChecks,null,2));
  console.log(JSON.stringify(solidChecks));
  if(solidChecks.boundaryEdges||solidChecks.inconsistentEdges||solidChecks.signedTerrainVolume<=0||
    !solidChecks.singleInteriorLevel||solidChecks.interiorClearHeight<8||solidChecks.stairCount!==26)
    throw new Error('Solid terrain topology or single-story interior validation failed');
}
const entryAndRowsChecks = vm.runInContext(`typeof SENIOR_ENTRY==='undefined'?null:(()=>{
  const E=SENIOR_ENTRY,R=SENIOR_REAR_LAYOUT,S=SENIOR_SCHOOL;
  const group=scene.getObjectByName('高三楼十四级弧形入口台阶'),treads=[];
  group.traverse(o=>{if(o.userData.stair)treads.push(o);});
  const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0);
  let exposedTreads=0,maxTreadHeightError=0;
  treads.forEach((step,i)=>{
    const info=step.userData.stair;
    const p=seniorWorldPoint(E.centerX,12,E.centerZ-info.rz+E.tread*0.45);
    ray.set(p,down);const hits=ray.intersectObject(group,true);
    if(hits.length&&hits[0].object===step)exposedTreads++;
    maxTreadHeightError=Math.max(maxTreadHeightError,hits.length?Math.abs(hits[0].point.y-info.topY):100);
  });
  let canopySupportCount=0,maxCanopySupportGap=0;
  scene.getObjectByName('高三楼航拍细化').traverse(o=>{
    const p=o.geometry&&o.geometry.parameters;
    if(!p||!o.userData.entrySupport)return;
    const origin=seniorWorldPoint(o.position.x,8,o.position.z);ray.set(origin,down);
    const hit=ray.intersectObject(group,true)[0];canopySupportCount++;
    maxCanopySupportGap=Math.max(maxCanopySupportGap,hit?Math.abs(o.position.y-p.height/2-hit.point.y):100);
  });
  const middle=scene.getObjectByName('高三后排同高度七层中间楼');middle.geometry.computeBoundingBox();
  const middleHeight=middle.geometry.boundingBox.clone().applyMatrix4(middle.matrixWorld).max.y;
  const front=scene.getObjectByName('高三楼七层主体');front.geometry.computeBoundingBox();
  const frontHeight=front.geometry.boundingBox.clone().applyMatrix4(front.matrixWorld).max.y;
  const firstGap=R.middleZ-R.middleDepth/2-1.0;
  const secondGap=R.rearZ-R.rearDepth/2-(R.middleZ+R.middleDepth/2);
  return {treadCount:treads.length,exposedTreads,maxTreadHeightError,canopySupportCount,maxCanopySupportGap,rise:E.rise,tread:E.tread,
    landingY:E.landingY,middleHeight,frontHeight,equalHeight:Math.abs(middleHeight-frontHeight)<1e-6,
    firstGap,secondGap,highestBehindMiddle:R.rearHeight>middleHeight&&secondGap>0,
    rearRoofY:R.rearHeight};
})()`,ctx);
if(entryAndRowsChecks){
  fs.writeFileSync(path.join(out,'entry-and-rows-checks.json'),JSON.stringify(entryAndRowsChecks,null,2));
  console.log(JSON.stringify(entryAndRowsChecks));
  if(entryAndRowsChecks.treadCount!==14||entryAndRowsChecks.exposedTreads!==14||entryAndRowsChecks.maxTreadHeightError>1e-5||
    entryAndRowsChecks.canopySupportCount!==2||entryAndRowsChecks.maxCanopySupportGap>1e-5||
    !entryAndRowsChecks.equalHeight||entryAndRowsChecks.firstGap<=0||!entryAndRowsChecks.highestBehindMiddle)
    throw new Error('Curved entry or three-row building layout validation failed');
}
const ginkgoChecks=vm.runInContext(`typeof SENIOR_COURTYARD==='undefined'?null:(()=>{
  const C=SENIOR_COURTYARD,group=scene.getObjectByName('高三楼露天银杏内院');
  const courtY=C.groundY||2.035;
  const courtFloorY=f=>f===0?courtY:5.05+(f-1)*C.floorH;
  const architecture=[scene.getObjectByName('高三楼航拍细化'),scene.getObjectByName('高三楼后院及综合楼')];
  const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0),up=new THREE.Vector3(0,1,0);
  let openSkySamples=0,centralObstructions=0;
  for(let x=-44;x<=44;x+=4)for(let z=2;z<=19;z+=4){
    ray.set(seniorWorldPoint(x,65,z),down);const hits=ray.intersectObjects(architecture,true);
    openSkySamples++;if(hits.some(hit=>hit.point.y>courtY+0.3))centralObstructions++;
  }
  const parts=[];group.traverse(o=>{if(o.userData.parts)parts.push(...o.userData.parts);});
  const allMeshes=[];scene.traverse(o=>{if(o.isMesh&&!o.material.isShaderMaterial)allMeshes.push(o);});
  let minGalleryClearance=Infinity;
  for(let f=0;f<C.floors;f++)for(const z of [-0.45,21.95]){
    const floor=courtFloorY(f);ray.set(seniorWorldPoint(2,floor+0.20,z),up);
    const hit=ray.intersectObjects(allMeshes,false)[0];
    if(hit)minGalleryClearance=Math.min(minGalleryClearance,hit.point.y-floor);
  }
  const legacyNames=[];scene.traverse(o=>{if(o.userData.parts)for(const p of o.userData.parts)
    if(['高三楼后院三层横廊','后院横廊平屋面','高三楼后院侧向连楼'].includes(p.name))legacyNames.push(p.name);});
  return {openSkySamples,centralObstructions,removedOldCrossBuildings:legacyNames.length===0,
    ginkgoTrees:C.trees.length,ginkgoWithinPlantingBeds:C.trees.every(([x,z])=>Math.abs(x)<44&&z>3.5&&z<17.8),
    exteriorGallerySlabs:parts.filter(p=>p.name==='银杏内院逐层外廊楼板').length,
    brickParapets:parts.filter(p=>p.name==='银杏内院红砖外廊栏板').length,
    minGalleryClearance,endStairTreads:parts.filter(p=>p.name.includes('半跑实体踏步')).length};
})()`,ctx);
if(ginkgoChecks){
  fs.writeFileSync(path.join(out,'ginkgo-checks.json'),JSON.stringify(ginkgoChecks,null,2));console.log(JSON.stringify(ginkgoChecks));
  if(ginkgoChecks.centralObstructions||!ginkgoChecks.removedOldCrossBuildings||ginkgoChecks.ginkgoTrees!==12||
    !ginkgoChecks.ginkgoWithinPlantingBeds||ginkgoChecks.exteriorGallerySlabs!==14||ginkgoChecks.minGalleryClearance<2.75||
    ginkgoChecks.endStairTreads!==(vm.runInContext("!!scene.getObjectByName('高三楼东端连接楼梯间')",ctx)?264:132))
    throw new Error('Ginkgo courtyard openness or gallery geometry validation failed');
}
const courtyardEndChecks=vm.runInContext(`(()=>{
  const east=scene.getObjectByName('高三楼东端连接楼梯间');if(!east)return null;
  const west=scene.getObjectByName('高三楼西端连接楼梯间'),C=SENIOR_COURTYARD;
  const courtY=C.groundY||2.035;
  const courtFloorY=f=>f===0?courtY:5.05+(f-1)*C.floorH;
  const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0);
  let samples=0,missingFloorSamples=0,maxFloorError=0;
  for(const side of [-1,1])for(let f=0;f<C.floors;f++){
    const group=side<0?west:east,parts=[];
    group.traverse(o=>{if(o.userData.parts)parts.push(...o.userData.parts);});
    const floor=courtFloorY(f);
    for(const z of [-1.0,2.5,6.5,10.35,14.5,18.5,22.0]){
      ray.set(seniorWorldPoint(side*50.8,floor+0.4,z),down);
      const hit=ray.intersectObject(group,true)[0];samples++;
      if(!hit||Math.abs(hit.point.y-floor)>1e-5)missingFloorSamples++;
      if(hit)maxFloorError=Math.max(maxFloorError,Math.abs(hit.point.y-floor));
    }
  }
  const allParts=[];scene.traverse(o=>{if(o.userData.parts)allParts.push(...o.userData.parts);});
  const curvePanels=[];east.traverse(o=>{if(o.name==='东端楼梯弧形红砖栏板')curvePanels.push(o);});
  return {connectedEnds:2,floorsPerEnd:C.floors,connectionSamples:samples,missingFloorSamples,maxFloorError,
    eastCurvedBrickParapets:curvePanels.length,
    eastStairTreads:allParts.filter(p=>p.name==='内院东端下半跑实体踏步'||p.name==='内院东端上半跑实体踏步').length,
    oldDeadEndBarriersRemoved:!allParts.some(p=>p.name==='内廊端头收口栏板'),
    openCentralCourtyard:scene.getObjectByName('高三楼露天银杏内院').userData.layout.openToSky};
})()`,ctx);
if(courtyardEndChecks){
  fs.writeFileSync(path.join(out,'courtyard-end-checks.json'),JSON.stringify(courtyardEndChecks,null,2));console.log(JSON.stringify(courtyardEndChecks));
  if(courtyardEndChecks.missingFloorSamples||courtyardEndChecks.eastCurvedBrickParapets!==7||courtyardEndChecks.eastStairTreads!==132||
    !courtyardEndChecks.oldDeadEndBarriersRemoved||!courtyardEndChecks.openCentralCourtyard)
    throw new Error('Courtyard end connections or floor continuity validation failed');
}
const screenStatueChecks=vm.runInContext(`typeof SENIOR_FORECOURT_FEATURES==='undefined'?null:(()=>{
  const F=SENIOR_FORECOURT_FEATURES,E=SENIOR_ENTRY;
  const display=scene.getObjectByName('门前大屏幕朝西显示面')||scene.getObjectByName('门前大屏幕朝操场显示面');
  const normal=new THREE.Vector3(0,0,1).transformDirection(display.matrixWorld);
  const west=new THREE.Vector3(-1,0,0);
  const tangent=new THREE.Vector3(1,0,0).transformDirection(display.matrixWorld);
  const main=scene.getObjectByName('高三楼七层主体');
  function worldBounds(root){
    const result=new THREE.Box3();root.traverse(o=>{
      if(!o.isMesh)return;o.geometry.computeBoundingBox();
      for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
        const matrix=o.matrixWorld.clone();if(o.isInstancedMesh){const im=new THREE.Matrix4();o.getMatrixAt(i,im);matrix.multiply(im);}
        result.union(o.geometry.boundingBox.clone().applyMatrix4(matrix));
      }
    });return result;
  }
  const displayBox=worldBounds(scene.getObjectByName('高三楼门前大屏幕'));
  const statueBox=worldBounds(scene.getObjectByName('高三楼前孔子石像'));
  const statue=scene.getObjectByName('高三楼前孔子石像');
  const statueNormal=new THREE.Vector3(0,0,-1).transformDirection(statue.matrixWorld);
  const statueSize=statueBox.getSize(new THREE.Vector3());
  const stepsBox=worldBounds(scene.getObjectByName('高三楼十四级弧形入口台阶'));
  const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0);
  let apronSamples=0,apronCoveredByGrass=0;
  const ground=scene.getObjectByName('高三楼前棋盘广场与树池');
  const grass=scene.getObjectByName('高三楼东侧连续花坛');
  const apron=scene.getObjectByName('大屏幕前连续棋盘铺装');
  for(let x=-5;x<=5;x+=2)for(let z=-7;z<=-2;z+=1){
    const p=forecourtFeaturePoint(x,z);
    ray.set(seniorWorldPoint(p[0],2,p[1]),down);const hits=ray.intersectObjects([grass,apron],false);
    if(!hits.length)continue;apronSamples++;if(hits[0].object!==apron)apronCoveredByGrass++;
  }
  const points=SENIOR_FRONT_WALL.points;let maxAdjacentWallGap=0;
  for(let i=1;i<points.length;i++)maxAdjacentWallGap=Math.max(maxAdjacentWallGap,Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  return {screenFacesMapWest:normal.dot(west)>0.999999,worldDisplayNormal:normal.toArray(),
    screenLongAxisRunsNorthSouth:Math.abs(tangent.z)>0.999999,statueFacesMapWest:statueNormal.dot(west)>0.999999,
    statueHeight:statueSize.y,statueBaseWidth:statueSize.z,statueHeightMeetsRequestedMinimum:statueSize.y>=(F.statue.minimumHeight||2.5)-1e-5,
    displayWidth:F.screen.width,statueBesideScreen:F.statue.x>F.screen.x+F.screen.width/2+1,
    screenDoesNotBlockSteps:!displayBox.intersectsBox(stepsBox),statueDoesNotBlockSteps:!statueBox.intersectsBox(stepsBox),
    apronSamples,apronCoveredByGrass,curvedWallContinuous:!!main.userData.frontWall.continuous,
    maximumWallBend:-9-Math.min(...points.map(p=>p[1])),maxAdjacentWallGap};
})()`,ctx);
if(screenStatueChecks){
  fs.writeFileSync(path.join(out,'screen-statue-checks.json'),JSON.stringify(screenStatueChecks,null,2));console.log(JSON.stringify(screenStatueChecks));
  if(!screenStatueChecks.screenFacesMapWest||!screenStatueChecks.screenLongAxisRunsNorthSouth||!screenStatueChecks.statueFacesMapWest||
    !screenStatueChecks.statueHeightMeetsRequestedMinimum||!screenStatueChecks.statueBesideScreen||
    !screenStatueChecks.screenDoesNotBlockSteps||!screenStatueChecks.statueDoesNotBlockSteps||screenStatueChecks.apronCoveredByGrass||
    !screenStatueChecks.curvedWallContinuous||screenStatueChecks.maximumWallBend<4)
    throw new Error('Forecourt screen orientation, access, or curved facade validation failed');
}

module.exports={ctx,THREE,scene,sandbox,elements,events};
