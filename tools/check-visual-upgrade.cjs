const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),load=require('./load-scene.cjs');
const backup=JSON.parse(fs.readFileSync(path.join(root,'backups/latest.json'),'utf8')).path;
const hash=a=>crypto.createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
function snapshot(file,mode){const x=load(file,mode),records=[];x.scene.traverse(o=>{
 if(!o.isMesh||o.userData.renderBatch)return;const g=o.geometry,p=g.attributes.position;if(!p)return;
 records.push({name:o.name,position:hash(p.array),index:g.index?hash(g.index.array):null,uv:g.attributes.uv?hash(g.attributes.uv.array):null,matrix:o.matrixWorld.toArray(),instances:o.isInstancedMesh?{count:o.count,matrix:hash(o.instanceMatrix.array)}:null});
 });return{x,records};}
const before=snapshot(path.join(backup,'校园运动场场景还原.html'),'original'),after=snapshot(path.join(root,'校园运动场场景还原.html'),'all');
assert.equal(after.records.length,before.records.length,'Logical mesh count changed');
for(let i=0;i<before.records.length;i++)if(JSON.stringify(before.records[i])!==JSON.stringify(after.records[i]))throw Error('Geometry mismatch at '+i+': '+JSON.stringify({before:before.records[i],after:after.records[i]}));
const appearance=after.x.get('campusAppearance');assert.equal(appearance.mode,'all');assert(appearance.materials>100);assert(appearance.surfaces.metal>0&&appearance.surfaces.water>0);
const water=after.x.scene.getObjectByName('高二楼内湖水面');assert(water.material.normalMap);assert.equal(water.material.customProgramCacheKey(),'campus-planar-water-v1');
const report={backup,logicalMeshesCompared:before.records.length,positionsUnchanged:true,instanceTransformsUnchanged:true,textureCoordinatesUnchanged:true,indicesUnchanged:true,appearance};
fs.mkdirSync(path.join(root,'.scene-review/vork-upgrade'),{recursive:true});fs.writeFileSync(path.join(root,'.scene-review/vork-upgrade/geometry-check.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
