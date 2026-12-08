/* 目录卫星图的像素控制点，经跑道轴线换算到既有场景；平台偏东且有折角。 */
const JUNIOR_PLATFORM={origin:[297.5,603],axisX:[2.35,-.53],axisZ:[79/148,476/148],
  pixels:[[235,245],[260,226],[390,193],[416,208],[437,272],[419,312],[384,342],[330,354],[285,345],[254,318]],
  poolPixel:[351,280],floorY:.14,roofY:3.4,
  eastStair:{x:77,z0:-74,z1:-90.2,width:5.2,steps:24},rearStair:{x:16,z0:-117,z1:-109.5,width:7.2,steps:6}};
function juniorSatellitePoint(px,py){
  const P=JUNIOR_PLATFORM,a=P.axisX,b=P.axisZ,dx=px-P.origin[0],dz=py-P.origin[1],det=a[0]*b[1]-a[1]*b[0];
  return [(dx*b[1]-b[0]*dz)/det,(a[0]*dz-dx*a[1])/det];
}
function juniorPlatformOutline(){
  const p=JUNIOR_PLATFORM.pixels.map(v=>juniorSatellitePoint(...v));
  return [p[0],p[1],[12,-115.55],[12,-109.5],[20,-109.5],[20,-115.72],p[2],p[3],p[4],
    [74,-89.77],[74,-83.6],p[5],p[6],p[7],p[8],p[9]];
}
function buildJuniorSatellitePlatform(parent,slab,white){
  const P=JUNIOR_PLATFORM,group=new THREE.Group();group.name='高一楼前卫星校准折角平台';parent.add(group);
  const outline=juniorPlatformOutline(),pool=juniorSatellitePoint(...P.poolPixel);
  group.userData.platform={outline,sourceOutline:P.pixels.map(v=>juniorSatellitePoint(...v)),poolCenter:pool,
    floorY:P.floorY,roofY:P.roofY,satellite:'卫星俯视图.png',eastStair:P.eastStair,rearStair:P.rearStair};
  const shape=new THREE.Shape(outline.map(([x,z])=>new THREE.Vector2(x,-z)));shape.closePath();
  const roofMat=new THREE.MeshLambertMaterial({map:juniorConcreteTexture(85,46,74)});
  const metal=new THREE.MeshLambertMaterial({color:0xaeb8b4}),gray=new THREE.MeshLambertMaterial({color:0x868e88});
  const box=(name,x,y,z,w,h,d,m)=>campusBox(group,name,x,y,z,w,h,d,m);
  const roofGeo=new THREE.ExtrudeGeometry(shape,{depth:.24,bevelEnabled:false});roofGeo.rotateX(-Math.PI/2);
  const pos=roofGeo.attributes.position,uv=roofGeo.attributes.uv;
  for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)+2)/84,(pos.getZ(i)+118)/47);
  const roof=new THREE.Mesh(roofGeo,roofMat);roof.position.y=P.roofY-.24;roof.name='卫星轮廓平台连续屋面';group.add(roof);
  const groundGeo=new THREE.ExtrudeGeometry(shape,{depth:P.floorY+.06,bevelEnabled:false});groundGeo.rotateX(-Math.PI/2);
  const floor=new THREE.Mesh(groundGeo,slab);floor.position.y=-.06;floor.name='平台矮房实体基础地坪';group.add(floor);
  const facadeTex=makeTex(1024,256,(g,w,h)=>{
    g.fillStyle='#8c908a';g.fillRect(0,0,w,h);
    // Overhang shadow & weathering streaks under concrete platform coping (photo 02)
    const topSh=g.createLinearGradient(0,0,0,64);
    topSh.addColorStop(0,'rgba(24,28,26,0.48)');topSh.addColorStop(1,'rgba(24,28,26,0)');
    g.fillStyle=topSh;g.fillRect(0,0,w,64);
    const botSh=g.createLinearGradient(0,h-44,0,h);
    botSh.addColorStop(0,'rgba(30,32,28,0)');botSh.addColorStop(1,'rgba(30,32,28,0.34)');
    g.fillStyle=botSh;g.fillRect(0,h-44,w,44);
    speckle(g,w,h,1800,0.08,false);
    g.strokeStyle='rgba(70,74,68,0.35)';g.lineWidth=1;
    for(let y=0;y<h;y+=24){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
    for(let i=0;i<8;i++){
      const x=i*w/8+26;
      g.fillStyle='#686c66';g.fillRect(x-3,52,74,121);
      g.fillStyle='#1f2c2c';g.fillRect(x,55,68,115);
      g.strokeStyle='#bec4bc';g.lineWidth=4;g.strokeRect(x,55,68,115);
      g.beginPath();g.moveTo(x+34,55);g.lineTo(x+34,170);g.moveTo(x,84);g.lineTo(x+68,84);g.stroke();
    }
  });
  const facade=new THREE.MeshLambertMaterial({map:facadeTex});
  function wall(a,b,name,mat=facade,bottom=P.floorY,top=P.roofY-.24){
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(mat===facade){
      const map=facadeTex.clone();map.repeat.set(len/68,1);map.needsUpdate=true;
      mat=new THREE.MeshLambertMaterial({map});
    }
    const w=box(name,(a[0]+b[0])/2,(bottom+top)/2,(a[1]+b[1])/2,len,top-bottom,.20,mat);
    w.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);return w;
  }
  outline.forEach((a,i)=>{
    const b=outline[(i+1)%outline.length];
    if(i===2||i===3||i===4||i===8||i===9)return;
    if(i===12){
      const t0=.40,t1=.47,at=t=>a.map((v,k)=>v+(b[k]-v)*t);
      wall(a,at(t0),'平台下矮房窗墙');wall(at(t1),b,'平台下矮房窗墙');
      wall(at(t0),at(t1),'平台矮房门洞过梁',white,2.42,P.roofY-.24);
      group.userData.platform.door={a:at(t0),b:at(t1),bottom:P.floorY,top:2.42};
    }else wall(a,b,'平台下折角矮房窗墙');
    wall(a,b,'平台屋面灰白叠檐',white,P.roofY-.12,P.roofY+.07);
    if(i>=10||i===7||i===0)juniorRail(group,'高一折角平台金属护栏',a,b,P.roofY+.07,1.02);
  });
  for(const x of [26,48,66])for(const z of [-104,-88]){
    if(x===66&&z===-104)continue;box('平台下矮房承托方柱',x,1.64,z,.30,3.0,.30,white);
  }
  function stairs(A,base,top,label){
    const d=(A.z1-A.z0)/A.steps,dy=(top-base)/A.steps;
    for(let i=0;i<A.steps;i++){
      const y=base+(i+1)*dy,step=box(label+'踏步',A.x,(base+y)/2,A.z0+(i+.5)*d,A.width,y-base,Math.abs(d),slab);
      step.userData.juniorPlatformStep={route:label,index:i+1,topY:y};
      box(label+'防滑踏面',A.x,y-.012,A.z0+(i+.5)*d,A.width,.024,Math.abs(d),i%5===0?white:slab);
    }
    for(const sign of [-1,1]){
      const x=A.x+sign*(A.width/2+.09);
      campusBeam(group,label+'斜扶手',[x,base+1.04,A.z0],[x,top+1.04,A.z1],.06,metal);
      for(let i=0;i<=8;i++){const t=i/8;box(label+'栏杆立柱',x,base+(top-base)*t+.52,A.z0+(A.z1-A.z0)*t,.05,1.04,.05,metal);}
    }
  }
  stairs(P.eastStair,P.floorY,P.roofY,'高一平台东侧贴边石阶');
  stairs(P.rearStair,JUNIOR_SCHOOL.upperCourtY,P.roofY,'高一平台后沿连接细阶');
  const yellow=new THREE.MeshLambertMaterial({color:0xd3a338});
  for(let i=0;i<8;i++){const top=P.floorY+(P.roofY-P.floorY)*(i+1)/8;
    box('高一平台东侧黄色宽座阶',83.6,top/2,-74-(i+.5)*16.2/8,7.2,top,16.2/8,yellow);}
  const blue=new THREE.MeshLambertMaterial({color:0x526d91}),rimMat=new THREE.MeshLambertMaterial({color:0xc7cec2});
  const basin=new THREE.Mesh(new THREE.CircleGeometry(1,72),new THREE.MeshPhongMaterial({color:0x5b665d,shininess:28}));
  basin.rotation.x=-Math.PI/2;basin.scale.set(15.5,9.2,1);basin.position.set(pool[0],P.roofY+.018,pool[1]);basin.name='高一东侧平台椭圆浅水旧池';basin.userData.shallowPuddle=true;group.add(basin);
  for(const [r,w,material] of [[1,.035,rimMat],[.93,.018,blue],[.80,.012,rimMat],[.66,.012,rimMat]]){
    const ring=new THREE.Mesh(new THREE.RingGeometry(r-w,r,72),material);ring.rotation.x=-Math.PI/2;
    ring.scale.set(16.2,9.8,1);ring.position.set(pool[0],P.roofY+.035,pool[1]);ring.name='椭圆旧池同心浅色池沿';group.add(ring);
  }
  for(const x of [8,65])box('平台屋面齐平排水篦子',x,P.roofY+.015,-99,.45,.02,.70,gray);
  batchStaticBoxes(group);
}
buildJuniorGrounds();
