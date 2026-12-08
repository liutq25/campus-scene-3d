const vm=require('vm'),{ctx,THREE,scene}=require('./inspect-scene.cjs'),get=c=>vm.runInContext(c,ctx);
let code=get('createWalkingWorld.toString()');code=code.replace('position.addScaledVector(v,depth+0.00005);changed=true;',"if(globalThis.contacts)globalThis.contacts.push({name:t.name,p:position.toArray(),lo:[t.minX,t.minY,t.minZ],hi:[t.maxX,t.maxY,t.maxZ]});position.addScaledVector(v,depth+0.00005);changed=true;");
const w=vm.runInContext('('+code+')()',ctx);get('globalThis.contacts=[]');const route=scene.getObjectByName('校史馆门前分层花园').userData.path;
const wp=p=>get(`seniorWorldPoint(${p[0]},${p[1]},${p[2]})`),b=w.createBody(wp(route[0]));
for(const p of route.slice(0,12)){const target=wp(p);for(let i=0;i<100;i++){const d=target.clone().sub(b.position);d.y=0;const l=d.length();if(l<.01)break;d.multiplyScalar(Math.min(.035,l)/l);w.move(b,d.x,d.z,.01);}}
console.log('CONTACTS',JSON.stringify(get('contacts.slice(-3)')));
