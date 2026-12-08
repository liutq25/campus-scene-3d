/* 高二楼近景：两翼开放楼梯、入口双树与二三层跨院天桥。 */
function lakeRailSegments(a,b,openings=[]){
  const cuts=[0,1],dx=b[0]-a[0];
  if(Math.abs(dx)>1e-9)for(const gap of openings)for(const x of [gap.x0,gap.x1]){
    const t=(x-a[0])/dx;if(t>0&&t<1)cuts.push(t);
  }
  const dz=b[1]-a[1];
  if(Math.abs(dz)>1e-9)for(const gap of openings)for(const z of [gap.z0,gap.z1]){
    if(z===undefined)continue;const t=(z-a[1])/dz;if(t>0&&t<1)cuts.push(t);
  }
  cuts.sort((x,y)=>x-y);const result=[];
  for(let i=0;i<cuts.length-1;i++){
    const t0=cuts[i],t1=cuts[i+1],midX=a[0]+dx*(t0+t1)/2;
    const midZ=a[1]+dz*(t0+t1)/2;
    if(openings.some(g=>midX>g.x0-1e-8&&midX<g.x1+1e-8&&(g.z0===undefined||midZ>=g.z0)&&(g.z1===undefined||midZ<=g.z1)))continue;
    result.push([t0,t1].map(t=>[a[0]+dx*t,a[1]+(b[1]-a[1])*t]));
  }
  return result;
}

function buildEastPhotoRoof(group,material){
  const B=EAST_SCHOOL,H=B.baseY+B.height,tile=eastBlueTileMaterial();
  for(const [x0,x1,z0,z1] of [[66.60,105.25,32.95,45.45],[B.west-.25,110.65,74.55,87.05]]){
    const mid=(z0+z1)/2,hip=3.0,eave=H+.36,ridge=H+1.40;
    const a=[x0,eave,z0],b=[x1,eave,z0],c=[x1,eave,z1],d=[x0,eave,z1];
    const r0=[x0+hip,ridge,mid],r1=[x1-hip,ridge,mid];
    for(const patch of [[a,b,r1,r0],[b,c,r1],[c,d,r0,r1],[d,a,r0]])
      eastRoofPatch(group,'高二楼连续蓝瓦四坡屋顶',patch,tile);
    campusBeam(group,'高二蓝瓦屋脊',r0,r1,.13,material);
  }
  for(const [x,z] of [[87,38],[88,81.2]])
    campusBox(group,'高二屋顶楼梯间蓝色小顶',x,H+2.36,z,4.9,.16,4.5,material);
}

function buildEastOpenJoin(parent,C,white,slab,blue,metal){
  const group=new THREE.Group();group.name=C.northWing?'高二北翼开放楼梯连接处':'高二南翼开放楼梯连接处';parent.add(group);
  const x0=C.x0,x1=C.x1,z0=C.z0,z1=C.z1;
  const hx0=x0+.7,hx1=x0+4.9,hz0=z0+1,hz1=z0+7.9;
  group.userData.openConnection={classrooms:false,bounds:[x0,z0,x1,z1],stairHole:[hx0,hz0,hx1,hz1]};
  for(let f=0;f<5;f++){
    const y=C.baseY+f*3.6+.02;
    // 连接段楼板中真实留楼梯洞，四边接回相邻外廊。
    [[x0,hx0,z0,z1],[hx1,x1,z0,z1],[hx0,hx1,z0,hz0],[hx0,hx1,hz1,z1]].forEach(([a,b,c,d])=>
      campusBox(group,'高二开放连接处楼板',(a+b)/2,y-.12,(c+d)/2,b-a,.24,d-c,slab));
    for(const z of [z0,z1]){
      campusBox(group,'高二开放连接处白色横梁',(x0+x1)/2,y-.16,z,x1-x0,.35,.28,white);
      if(f>0 && z!==(C.northWing?z1:z0)){
        campusBox(group,'高二开放连接处实心矮栏板',(x0+x1)/2,y+.46,z,x1-x0,.88,.18,white);
        campusBox(group,'高二开放连接处蓝色腰线',(x0+x1)/2,y+.03,z,x1-x0,.17,.21,blue);
        campusBox(group,'高二开放连接处栏杆扶手',(x0+x1)/2,y+1.06,z,x1-x0,.06,.06,metal);
      }
    }
    if(f===4)continue;
    const laneX=[x0+1.55,x0+4.05],za=z0+1.1,run=5.1,steps=12,w=1.5;
    laneX.forEach((x,lane)=>{
      for(let i=0;i<steps;i++){
        const top=y+lane*1.8+(i+1)*.15,z=lane===0?za+(i+.5)*run/steps:za+run-(i+.5)*run/steps;
        const step=campusBox(group,'高二连接处双跑楼梯踏步',x,top-.09,z,w,.18,run/steps,slab);
        step.userData.eastStair={floor:f+1,lane,index:i+1,topY:top};
      }
      for(const side of [-1,1])campusBeam(group,'高二楼梯斜扶手',
        [x+side*(w/2+.04),y+lane*1.8+1.03,lane===0?za:za+run],
        [x+side*(w/2+.04),y+(lane+1)*1.8+1.03,lane===0?za+run:za],.055,metal);
    });
    campusBox(group,'高二双跑楼梯中间平台',(laneX[0]+laneX[1])/2,y+1.8-.12,z0+6.8,4.2,.24,1.4,slab);
  }
  for(const x of [x0+.15,x1-.15])for(const z of [z0+.15,z1-.15])
    campusBox(group,'高二开放连接处通高白柱',x,C.baseY+C.height/2,z,.32,C.height,.32,white);
  batchStaticBoxes(group);
}

function buildEastPhotoEntrance(parent,white,stone,blue,metal){
  const P=EAST_SCHOOL_PHOTO,E=P.entrance;
  const group=new THREE.Group();group.name='高二实拍入口楼梯与两棵树';group.userData.photoLayout=P;parent.add(group);
  const stepD=(E.endX-E.startX)/E.steps;
  for(let i=0;i<E.steps;i++){
    const top=E.baseY+(E.topY-E.baseY)*(i+1)/E.steps;
    const step=campusBox(group,'高二正面入口石阶',E.startX+(i+.5)*stepD,(top+E.baseY)/2,E.z,stepD,top-E.baseY,E.width,stone);
    step.userData.eastEntranceStair={index:i+1,topY:top};
  }
  for(const side of [-1,1]){
    const z=E.z+side*(E.width/2+.13);
    campusBeam(group,'高二入口楼梯扶手',[E.startX,E.baseY+1.03,z],[E.endX,E.topY+1.03,z],.075,metal);
    for(let i=0;i<=6;i++){const x=E.startX+(E.endX-E.startX)*i/6,y=E.baseY+(E.topY-E.baseY)*i/6;
      campusBox(group,'高二入口扶手立柱',x,y+.5,z,.06,1.0,.06,metal);}
  }
  campusBox(group,'高二楼入口连续平台',72.05,3.50,E.z,5.3,.24,5.4,stone);
  // 蓝色薄雨棚；入口正中保持贯通，连接湖岸层而不是贴一个假门。
  const entrySheet=new THREE.MeshLambertMaterial({color:0x4d9fc2});
  eastRoofPatch(group,'高二入口蓝色薄雨棚',[[75.45,6.62,57.8],[75.45,6.62,64.2],[68.95,6.33,64.2],[68.95,6.33,57.8]],entrySheet);
  for(const z of [57.95,64.05])campusBox(group,'高二入口雨棚白柱',70.0,5.12,z,.22,3.0,.22,white);
  const labelTex=makeTex(512,128,(g,w,h)=>{g.fillStyle='#246c9a';g.fillRect(0,0,w,h);g.strokeStyle='#e2e7df';g.lineWidth=8;g.strokeRect(5,5,w-10,h-10);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='bold 74px Microsoft YaHei';g.fillText('高二教学楼',w/2,h/2);});
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.85),new THREE.MeshLambertMaterial({map:labelTex}));
  sign.name='高二教学楼入口蓝牌';sign.rotation.y=-Math.PI/2;sign.position.set(66.95,7.9,43.5);group.add(sign);
  const bark=new THREE.MeshLambertMaterial({color:0x6c5940}),leaf=new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true});
  const crownGeo=new THREE.IcosahedronGeometry(1,2);
  P.trees.forEach(([x,z,r,h],i)=>{
    const baseY=E.topY;
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22+i*.07,.42+i*.08,h*.58,9),bark);
    trunk.name='高二入口实拍大树树干';trunk.position.set(x,baseY+h*.29,z);group.add(trunk);
    [[0,0,0,1],[-.48,-.2,.22,.73],[.45,-.13,-.18,.78],[.05,.45,.1,.72]].forEach(([dx,dy,dz,s],k)=>{
      const crown=new THREE.Mesh(crownGeo,leaf);crown.name='高二入口实拍双树树冠';crown.position.set(x+dx*r,baseY+h*.68+dy*r,z+dz*r);crown.scale.set(r*s,r*s*(i?.88:.68),r*s);crown.rotation.y=i+k*1.4;
      crown.material=leaf.clone();crown.material.color.setHex([0x345938,0x426b40,0x395e34,0x4b713e][(i+k)%4]);group.add(crown);
    });
    const bed=i?{x:64.5,z,w:9.4,d:8.6}:{x:63.6,z,w:11.4,d:1.8};
    campusBox(group,'高二入口树池挡墙',bed.x,baseY/2,bed.z,bed.w,baseY,bed.d,white);
    campusBox(group,'高二入口树池',bed.x,baseY+.04,bed.z,bed.w,.08,bed.d,new THREE.MeshLambertMaterial({color:0x567346}));
  });
  batchStaticBoxes(group);
}


// 北楼临院教室不是一块整栋窗贴图。窗门按外廊柱网逐层开洞，内侧保留真正的房间深度。
function buildEastNorthGalleryClassrooms(parent,white,stone,metal){
  const body=parent.getObjectByName('临礼台横向楼翼');
  if(!body||body.userData.openGalleryClassrooms)return;
  const old=body.geometry.toNonIndexed(),positions=[],normals=[],uvs=[],groups=[];
  let offset=0;
  // BoxGeometry 的 +Z 面朝向内院；只去掉这一面，保留另外五个面及主体原始外轮廓。
  for(const part of old.groups){
    if(part.materialIndex===4)continue;
    for(let i=part.start;i<part.start+part.count;i++){
      positions.push(old.attributes.position.getX(i),old.attributes.position.getY(i),old.attributes.position.getZ(i));
      normals.push(old.attributes.normal.getX(i),old.attributes.normal.getY(i),old.attributes.normal.getZ(i));
      uvs.push(old.attributes.uv.getX(i),old.attributes.uv.getY(i));
    }
    groups.push([offset,part.count,part.materialIndex]);offset+=part.count;
  }
  const shell=new THREE.BufferGeometry();shell.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  shell.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));shell.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  groups.forEach(g=>shell.addGroup(...g));shell.computeBoundingBox();shell.computeBoundingSphere();
  old.dispose();body.geometry.dispose();body.geometry=shell;
  body.userData.openGalleryClassrooms={frontFaceRemoved:true,frontZ:42.8,bayPitch:4.1,windowSill:.88,windowHead:3.08,doorWidth:.88};
  const group=new THREE.Group();group.name='高二北楼临院真实窗洞与教室纵深';parent.add(group);
  const box=(name,x,y,z,w,h,d,mat)=>campusBox(group,name,x,y,z,w,h,d,mat);
  // 没有烘焙间接光的实时画面中，为板底保留实拍的柔和灰调，避免白顶反射成一整片白板。
  const soffit=new THREE.MeshLambertMaterial({color:0x829084});
  const floorMaterials=[stone,stone,stone,soffit,stone,stone];
  parent.traverse(o=>{
    if(!o.isMesh||Array.isArray(o.material))return;
    if(o.name==='内院外廊楼板'&&o.position.z<50)o.material=floorMaterials;
    if(o.name==='高二开放连接处楼板'&&o.position.z<50)o.material=floorMaterials;
  });
  const plaster=new THREE.MeshLambertMaterial({color:0x7c897e});
  const reveal=new THREE.MeshLambertMaterial({color:0x79867d});
  const frame=new THREE.MeshPhongMaterial({color:0xb7c2ba,shininess:48});
  const doorMat=new THREE.MeshLambertMaterial({color:0x586a5f});
  const deskMat=new THREE.MeshLambertMaterial({color:0x9b7951});
  const boardMat=new THREE.MeshLambertMaterial({color:0x2f4a3c});
  const noticeMat=new THREE.MeshLambertMaterial({color:0xb8a46f});
  const windowTex=makeTex(768,512,(g,w,h)=>{
    g.clearRect(0,0,w,h);g.fillStyle='rgba(43,67,59,.18)';g.fillRect(0,0,w,h);
    // 两侧帘子留出中间透视口，玻璃后面能看到实际后墙、课桌和楼板。
    for(const [x0,x1] of [[0,118],[w-112,w]]){
      const grad=g.createLinearGradient(x0,0,x1,0);grad.addColorStop(0,'rgba(174,185,169,.78)');grad.addColorStop(.5,'rgba(211,214,197,.84)');grad.addColorStop(1,'rgba(127,149,131,.7)');
      g.fillStyle=grad;g.fillRect(x0,110,x1-x0,h-110);
      g.strokeStyle='rgba(72,103,85,.3)';g.lineWidth=2;for(let x=x0+8;x<x1;x+=13){g.beginPath();g.moveTo(x,110);g.lineTo(x-4,h);g.stroke();}
    }
  });
  const glass=new THREE.MeshPhongMaterial({name:'北楼教室透明玻璃',map:windowTex,color:0xc8d9d1,transparent:true,opacity:.72,depthWrite:false,shininess:70,side:THREE.DoubleSide});
  const plainGlass=new THREE.MeshPhongMaterial({name:'北楼门上亮窗玻璃',color:0x526f61,transparent:true,opacity:.40,depthWrite:false,shininess:65,side:THREE.DoubleSide});
  const northX0=73.1,northX1=EAST_SCHOOL_PHOTO.openJoinX,frontZ=42.8;
  const bays=[];for(let x=northX0;x<northX1-.3;x+=4.1)bays.push([x,Math.min(x+4.1,northX1)]);
  for(let f=0;f<EAST_SCHOOL.floors;f++){
    const y=EAST_SCHOOL.baseY+f*EAST_SCHOOL.floorH;
    // 室内楼板与外廊同标高，门前没有台阶和隐形高墙。
    box('北楼教室内连续楼板',(northX0+northX1)/2,y-.10,38.0,northX1-northX0,.24,9.6,floorMaterials);
    box('北楼教室内阴影后墙',(northX0+northX1)/2,y+1.8,33.34,northX1-northX0,3.6,.16,plaster);
    bays.forEach(([a,b],i)=>{
      const door0=a+.22,door1=door0+.88,wx0=door1+.23,wx1=b-.18,wh=3.08-.88;
      const wall=(name,x0,x1,y0,y1)=>{if(x1>x0&&y1>y0)box(name,(x0+x1)/2,y+(y0+y1)/2,frontZ+.015,x1-x0,y1-y0,.18,white);};
      wall('北楼教室临廊门边白瓷砖墙墩',a,door0,0,3.6);
      wall('北楼教室门窗间白墙分格',door1,wx0,0,3.6);
      wall('北楼教室窗边白瓷砖墙墩',wx1,b,0,3.6);
      wall('北楼教室窗下白墙',wx0,wx1,0,.88);
      wall('北楼教室窗上白色过梁',wx0,wx1,3.08,3.6);
      wall('北楼教室门上白色过梁',door0,door1,2.78,3.6);
      if(wx1>wx0){
        // 浅洞口侧壁与实铝框分别有厚度，避免把暗色整板贴在外廊通路上。
        const ww=wx1-wx0,cx=(wx0+wx1)/2;
        box('北楼教室窗洞上沿阴影',cx,y+3.055,frontZ+.015,ww,.045,.22,reveal);
        box('北楼教室窗洞下沿',cx,y+.90,frontZ+.035,ww,.06,.25,frame);
        for(const x of [wx0,wx1])box('北楼教室窗洞铝合金边框',x,y+1.98,frontZ+.07,.045,2.22,.09,frame);
        for(const yy of [.91,2.48,3.055])box('北楼教室窗框横向分格',cx,y+yy,frontZ+.07,ww,.045,.09,frame);
        for(let k=1;k<4;k++)box('北楼教室窗框竖向分格',wx0+ww*k/4,y+1.98,frontZ+.07,.035,2.20,.08,frame);
        const pane=new THREE.Mesh(new THREE.PlaneGeometry(ww-.04,wh-.04),glass);pane.name='北楼教室窗洞内透明玻璃与半开窗帘';pane.position.set(cx,y+(.88+3.08)/2,frontZ+.015);group.add(pane);
      }
      for(const x of [door0,door1])box('北楼教室门洞灰绿门框',x,y+1.39,frontZ+.08,.045,2.78,.09,frame);
      box('北楼教室门洞上框',(door0+door1)/2,y+2.76,frontZ+.08,.92,.045,.09,frame);
      // 门扇向室内打开，外廊和门洞均可以真正通过。
      const hinge=new THREE.Group();hinge.name='北楼教室向室内开启门扇';hinge.position.set(door0+.035,y+.02,frontZ+.015);hinge.rotation.y=1.30;group.add(hinge);
      campusBox(hinge,'北楼教室灰绿门扇',.405,1.34,0,.81,2.68,.038,doorMat);
      campusBox(hinge,'北楼教室门扇上部玻璃',.405,1.95,.022,.51,.90,.008,plainGlass);
      campusBox(hinge,'北楼教室门扇金属拉手',.71,1.18,.045,.025,.15,.025,metal);
      box('北楼教室门侧小公告牌',door1+.12,y+1.84,frontZ+.125,.14,.28,.022,noticeMat);
      // 深处的板墙与桌面提供真实遮蔽和尺度，门后第一排保持两米以上通路。
      if(i>0)box('北楼教室间实体隔墙',a,y+1.8,38.0,.12,3.6,9.4,plaster);
      box('北楼教室后墙深绿黑板',(a+b)/2,y+1.85,33.47,Math.max(.8,b-a-.8),1.2,.04,boardMat);
      for(const z of [36.7,39.2])for(const x of [a+.78,b-.78]){
        box('北楼教室内木色课桌面',x,y+.74,z,.66,.055,.47,deskMat);
        for(const sx of [-.24,.24])box('北楼教室内课桌腿',x+sx,y+.39,z,.035,.68,.035,metal);
      }
    });
  }
  // 顶层有真实顶板，低机位透过窗口不会看到天空穿帮。
  box('北楼顶层教室天花板',(northX0+northX1)/2,EAST_SCHOOL.baseY+EAST_SCHOOL.height-.10,38.0,northX1-northX0,.18,9.6,floorMaterials);
  group.userData.classroomRebuild={floors:EAST_SCHOOL.floors,bays:bays.length,physicalWindowOpenings:true,physicalDoorOpenings:true,doorsOpenInward:true,corridorMaxZ:43.0};
  batchStaticBoxes(group);
}
