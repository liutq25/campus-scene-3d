const fs=require('node:fs'),assert=require('node:assert/strict');
const root=process.argv[2]||'.scene-review/south-aerial-scene';
const {meshes,bounds}=JSON.parse(fs.readFileSync(root+'/scene.json','utf8'));
assert(!meshes.some(m=>m.name==='弧形楼外侧连续窗带'||m.name==='东侧弧形教室连接段'),'Old U-shaped classrooms remain');
for(const name of ['临礼台横向楼翼','南侧横向楼翼'])assert(bounds.some(b=>b.name===name),'Missing independent teaching block: '+name);
const openDecks=bounds.filter(b=>b.name==='高二东端短桥楼板');
assert.equal(openDecks.length,4);assert(openDecks.every(b=>b.max[2]-b.min[2]<8.1));
const treeCount=bounds.filter(b=>b.name==='高三楼前庭树干').length;
const palmCount=bounds.filter(b=>b.name==='前庭棕榈树干').length;
assert.equal(treeCount,13);assert.equal(palmCount,3);
const a=8*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
const body=meshes.find(m=>m.name==='高三楼七层主体');
let protrusion=0;
for(let i=0;i<body.vertices.length;i+=3){
  const x=body.vertices[i],z=body.vertices[i+2]-116,localZ=x*s+z*c;
  protrusion=Math.max(protrusion,-9-localZ);
}
assert(Math.abs(protrusion-6.8)<.002,'Curved solid and facade disagree');
const lake=JSON.parse(fs.readFileSync(root+'/lake-checks.json','utf8'));
assert.equal(lake.coveredWaterSamples,0);assert(lake.shoreContinuous);
const report={independentBlocks:2,oldUClassroomsRemoved:true,narrowRaisedLinkLevels:openDecks.length,forecourtBroadleafTrees:treeCount,
  forecourtPalms:palmCount,solidWallProtrusion:protrusion,lakeUncoveredSamples:lake.waterSamples};
fs.writeFileSync('.scene-review/south-aerial-checks.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report));
