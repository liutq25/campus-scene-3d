const vm=require('vm');const {ctx,THREE}=require('./inspect-scene.cjs');
const get=c=>vm.runInContext(c,ctx);
let code=get('createWalkingWorld.toString()');code=code.replace('position.addScaledVector(v,depth+0.00005);changed=true;',"if(globalThis.contacts)globalThis.contacts.push({name:t.name,p:position.toArray(),v:v.toArray(),depth,n:t.n.toArray()});position.addScaledVector(v,depth+0.00005);changed=true;");
const w=vm.runInContext('('+code+')()',ctx);get('globalThis.contacts=[]');
const b=w.createBody(new THREE.Vector3(57,-.02,-73));
for(let i=0;i<190;i++)w.move(b,0,-.048,.012);
console.log('END',b.position.toArray(),'SUPPORT',[0,.1,.2,.3,.4].map(d=>[d,w.support(57,b.position.z-d,1.9,1.2)]));
console.log('CONTACTS',JSON.stringify(get('contacts.slice(-12)')));
