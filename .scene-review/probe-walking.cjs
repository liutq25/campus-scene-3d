const {ctx,THREE}=require('./inspect-scene.cjs'),vm=require('vm');
vm.runInContext("createWalkingWorld=eval('('+createWalkingWorld.toString().replace('return {createBody,move,support,resolve,','return {query,createBody,move,support,resolve,')+')')",ctx);
const world=vm.runInContext('createWalkingWorld()',ctx);
const p=new THREE.Vector3(48.31587275732281,.08,117.24186512638865),tri=new THREE.Triangle(),q=new THREE.Vector3();
const candidates=world.query(p.x,p.z,.35,p.y,p.y+1.74),hits=new Map();
for(const t of candidates){
 let min=Infinity;
 for(let y=.27;y<1.5;y+=.07){const s=p.clone();s.y+=y;tri.set(t.a,t.b,t.c).closestPointToPoint(s,q);min=Math.min(min,q.distanceTo(s));}
 if(min<.3){const k=t.name+':'+t.n.toArray().map(v=>v.toFixed(2)).join(',');if(!hits.has(k))hits.set(k,{name:t.name,n:t.n.toArray(),a:t.a.toArray(),b:t.b.toArray(),c:t.c.toArray(),min});}
}console.log('CONTACTS',JSON.stringify([...hits.values()]));
