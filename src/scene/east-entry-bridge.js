/* 西侧入口的二、三层天桥，与东端短桥分别建模。全部先按原始平面生成，统一随湖岸变形。 */
function eastBlueTileMaterial(){
  if(eastBlueTileMaterial._cached)return eastBlueTileMaterial._cached;
  const map=makeTex(512,512,(g,w,h)=>{
    g.fillStyle='#2a486b';g.fillRect(0,0,w,h);
    const cols=24,rows=10,cw=w/cols,rh=h/rows;
    for(let r=0;r<rows;r++){
      const y=r*rh;
      for(let c=0;c<cols;c++){
        const x=c*cw;
        // Cylindrical barrel-tile ridge & valley shading (琉璃筒瓦)
        const grd=g.createLinearGradient(x,0,x+cw,0);
        grd.addColorStop(0,'#172b44');
        grd.addColorStop(0.22,'#2c4e75');
        grd.addColorStop(0.48,'#567ca6');
        grd.addColorStop(0.68,'#355a84');
        grd.addColorStop(1,'#15273e');
        g.fillStyle=grd;g.fillRect(x,y,cw+.5,rh);
        // Overlapping curved barrel tile lip shadow at course bottom
        g.strokeStyle='rgba(10,20,34,0.68)';g.lineWidth=2.2;
        g.beginPath();g.moveTo(x+1,y+rh-2);g.quadraticCurveTo(x+cw*.5,y+rh+2.5,x+cw-1,y+rh-2);g.stroke();
        g.strokeStyle='rgba(130,164,198,0.25)';g.lineWidth=1;
        g.beginPath();g.moveTo(x+2,y+rh-4);g.quadraticCurveTo(x+cw*.5,y+rh,x+cw-2,y+rh-4);g.stroke();
      }
    }
    speckle(g,w,h,1200,0.035,false);
  },[1,1]);
  const bump=makeTex(256,256,(g,w,h)=>{
    const cols=24,cw=w/cols;
    for(let c=0;c<cols;c++){
      const x=c*cw,grd=g.createLinearGradient(x,0,x+cw,0);
      grd.addColorStop(0,'#202020');grd.addColorStop(0.5,'#e8e8e8');grd.addColorStop(1,'#202020');
      g.fillStyle=grd;g.fillRect(x,0,cw+.5,h);
    }
    g.fillStyle='rgba(0,0,0,0.35)';
    for(let r=1;r<=10;r++)g.fillRect(0,r*h/10-2,w,3);
  },[1,1]);
  const material=new THREE.MeshLambertMaterial({map,bumpMap:bump,bumpScale:0.035,color:0xffffff});
  material.name='实拍蓝灰陶瓦';eastBlueTileMaterial._cached=material;return material;
}

// 有厚度的斜檐，坐标、UV 一起细分，以免卫星轮廓变形后出现直线跨过弯曲屋面。
function eastRoofPatch(parent,name,points,material){
  const vertices=[],uvs=[],indices=[];
  for(let triangle=1;triangle<points.length-1;triangle++){
    const a=new THREE.Vector3(...points[0]),b=new THREE.Vector3(...points[triangle]),c=new THREE.Vector3(...points[triangle+1]);
    const n=Math.max(1,Math.ceil(Math.max(a.distanceTo(b),a.distanceTo(c),b.distanceTo(c))/1.4));
    const rows=[];
    for(let i=0;i<=n;i++){const row=[];
      for(let j=0;j<=n-i;j++){
        const p=a.clone().addScaledVector(b.clone().sub(a),i/n).addScaledVector(c.clone().sub(a),j/n);
        row.push(vertices.length/3);vertices.push(p.x,p.y,p.z);uvs.push(p.x/2.4,p.z/1.6);
      }rows.push(row);
    }
    for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){
      indices.push(rows[i][j],rows[i+1][j],rows[i][j+1]);
      if(j<n-i-1)indices.push(rows[i+1][j],rows[i+1][j+1],rows[i][j+1]);
    }
  }
  // 统一顶面朝上，底面和边框封口，避免俯视与仰视时消失。
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3;
    if((vertices[b+2]-vertices[a+2])*(vertices[c]-vertices[a])-(vertices[b]-vertices[a])*(vertices[c+2]-vertices[a+2])<0)
      [indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
  }
  const count=vertices.length/3,topIndices=indices.slice();
  for(let i=0;i<count;i++){vertices.push(vertices[i*3],vertices[i*3+1]-.10,vertices[i*3+2]);uvs.push(uvs[i*2],uvs[i*2+1]);}
  for(let i=0;i<topIndices.length;i+=3)indices.push(topIndices[i]+count,topIndices[i+2]+count,topIndices[i+1]+count);
  points.forEach((a,i)=>{const b=points[(i+1)%points.length],base=vertices.length/3;
    vertices.push(...a,...b,b[0],b[1]-.10,b[2],a[0],a[1]-.10,a[2]);
    uvs.push(0,0,1,0,1,1,0,1);indices.push(base,base+2,base+1,base,base+3,base+2);
  });
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,material);mesh.name=name;parent.add(mesh);return mesh;
}

// 「高二入口天桥平台近景.jpg」：门横在北楼走廊与天桥之间，穿门才到桥上。
function buildEastTerraceEntrance(parent,D,white,stone,blue,metal){
  const group=new THREE.Group();group.name='高二三楼天台入口门';parent.add(group);
  const centerX=(D.x0+D.x1)/2,width=D.x1-D.x0,H=EAST_SCHOOL.baseY+EAST_SCHOOL.height;
  group.userData.terraceDoor={floor:3,baseY:D.baseY,topY:D.topY,wallZ:D.z,x0:D.x0,x1:D.x1,wallEnds:[73.1,77.3],passageAxis:'north-south',from:'north-wing-gallery',to:'entrance-bridge',openDegrees:140,opens:'south-to-bridge',source:'高二入口天桥平台近景.jpg'};
  const box=(name,x,y,z,w,h,d,m)=>campusBox(group,name,x,y,z,w,h,d,m);
  const frame=new THREE.MeshLambertMaterial({color:0x879087});
  const leafMat=new THREE.MeshLambertMaterial({color:0x63736a});
  const panel=new THREE.MeshLambertMaterial({color:0x758078});
  const hoodMat=new THREE.MeshLambertMaterial({color:0x77766b});
  // 门两边封到楼体和桥侧栏杆；不存在门旁的第二条通道。
  for(const [a,b] of [[73.1,D.x0],[D.x1,77.3]])
    box('天台桥头入口门侧瓷砖实墙',(a+b)/2,(D.baseY+H)/2,D.z,b-a,H-D.baseY,.22,white);
  box('天台桥头入口门上方实墙',centerX,(D.topY+H)/2,D.z,width,H-D.topY,.22,white);
  for(const x of [D.x0-.025,D.x1+.025])box('天台入口灰色金属门框',x,D.baseY+1.30,D.z+.10,.07,2.60,.12,frame);
  box('天台入口门框上沿',centerX,D.topY,D.z+.10,width+.14,.09,.12,frame);
  box('天台门洞齐平门槛',centerX,D.baseY-.025,D.z,width+.02,.05,.30,stone);
  // 从桥上看铰链在左，门扇向桥侧打开，不能把入口朝向侧面的楼梯间。
  const leaf=new THREE.Group();leaf.name='天台向天桥开启门扇';leaf.position.set(D.x0+.015,D.baseY+.025,D.z+.145);
  leaf.rotation.y=THREE.MathUtils.degToRad(-140);group.add(leaf);
  const lb=(name,u,v,w,h,d,m,z=0)=>campusBox(leaf,name,u,v,z,w,h,d,m);
  const leafWidth=width-.06,leafHeight=2.30;
  for(const u of [.045,leafWidth-.045])lb('天台门扇竖边框',u,leafHeight/2,.09,leafHeight,.065,leafMat);
  for(const y of [.045,1.05,leafHeight-.045])lb('天台门扇横框',leafWidth/2,y,leafWidth,.09,.065,leafMat);
  lb('天台门扇下部钢板',leafWidth/2,.55,leafWidth-.16,.93,.055,panel);
  lb('天台门扇下部内凹面板',leafWidth/2,.55,leafWidth-.30,.74,.018,leafMat,.036);
  const wire=makeTex(128,128,(g,w,h)=>{g.fillStyle='#64766f';g.fillRect(0,0,w,h);g.strokeStyle='#364b45';g.lineWidth=1;g.beginPath();for(let i=0;i<=128;i+=12){g.moveTo(i,0);g.lineTo(i,h);g.moveTo(0,i);g.lineTo(w,i);}g.stroke();},[1,1]);
  const glass=new THREE.MeshPhongMaterial({map:wire,color:0xb7c2b9,transparent:true,opacity:.72,shininess:35});
  lb('天台门上半部网格玻璃',leafWidth/2,1.67,leafWidth-.16,1.10,.025,glass);
  box('天台门固定上亮横框',centerX,D.baseY+2.37,D.z+.10,width,.055,.10,frame);
  box('天台门固定上亮玻璃',centerX,D.baseY+2.49,D.z+.10,width-.08,.18,.025,glass);
  for(const side of [-1,1])lb('天台门旧金属把手',leafWidth-.17,1.10,.055,.21,.08,metal,side*.07);
  for(const y of [.35,1.15,2.00])box('天台门开启铰链',D.x0,D.baseY+y,D.z+.145,.07,.14,.09,frame);
  // 照片门顶是一块短金属挑檐，带斜撑，不把整段天桥封成雨棚。
  eastRoofPatch(group,'天台入口门顶短金属挑檐',[[D.x0-.05,D.topY+.34,D.z+.08],[D.x1+.05,D.topY+.34,D.z+.08],[D.x1+.05,D.topY+.24,D.z+.46],[D.x0-.05,D.topY+.24,D.z+.46]],hoodMat);
  for(const x of [D.x0-.03,D.x1+.03])campusBeam(group,'天台门顶挑檐细斜撑',[x,D.topY-.08,D.z+.14],[x,D.topY+.22,D.z+.43],.035,frame);
  // 门内就是北楼走廊，向东拐通往教学楼；照片中可见内侧瓷砖墙。
  const inside=new THREE.MeshLambertMaterial({color:0x6d7d74});
  inside.userData.campusSurfaceHint='tile';
  box('天台门内北楼走廊瓷砖墙',75.1,D.baseY+1.3,42.84,2.0,2.6,.035,inside);
  for(let f=3;f<=5;f++)box('天台桥头横墙浅蓝楼层线',75.2,EAST_SCHOOL.baseY+f*3.6-.05,D.z+.135,4.2,.22,.08,blue);
  batchStaticBoxes(group);batchStaticBoxes(leaf);
}

function buildEastEntryBridge(parent,white,stone,blue,metal){
  const group=new THREE.Group();group.name='高二西侧入口二三层天桥';parent.add(group);
  const x0=73.1,x1=77.3,levels=[7.24,10.84],tile=eastBlueTileMaterial();
  group.userData.entryBridge={location:'west-entrance',levels,roofTerraceY:10.84,bounds:[x0,44,x1,76.5],groundPassage:true};
  const box=(name,x,y,z,w,h,d,mat)=>campusBox(group,name,x,y,z,w,h,d,mat);
  const guardSteel=new THREE.MeshPhongMaterial({color:0x68726d,specular:0xd7ddd8,shininess:75});
  function rail(x,y,a,b,name='入口平台不锈钢护栏'){
    for(const h of [.10,1.05])campusBeam(group,name+'横杆',[x,y+h,a],[x,y+h,b],.045,guardSteel);
    const count=Math.ceil((b-a)/.24);
    for(let i=0;i<=count;i++)box(name+'立杆',x,y+.53,a+(b-a)*i/count,.035,1.06,.035,guardSteel);
  }
  // 原始平面统一使用北负南正的 Z 坐标，窗门和通道不再经过照片左右镜像。
  levels.forEach((y,i)=>{
    const floor=box('高二入口天桥可行走楼板',75.2,y-.12,60.25,4.2,.24,32.5,stone);
    floor.userData.entryBridgeFloor={floor:i+2,topY:y};
    for(const x of [x0,x1])box('入口天桥浅蓝楼板边线',x,y-.06,67.1,.18,.20,18.8,blue);
    // 长桥的湖侧实墙在小折角处终止，北端平台接不锈钢，不能一路铺蓝瓦。
    box('入口长桥临湖白瓷砖栏板',x1,y+.53,67.1,.18,1.06,18.8,white);
    // 西侧同样连续经过折角后方，不能在 52.2–56.2 留四米空档。
    box('入口长桥西侧白瓷砖栏板',x0,y+.53,64.25,.18,1.06,24.5,white);
    eastRoofPatch(group,'入口天桥临湖蓝瓦披檐',[[77.26,y-.13,57.7],[77.26,y-.13,74.8],[78.35,y-.70,74.8],[78.35,y-.70,57.7]],tile);
    // 平台近景拍到西侧护墙外同样有蓝瓦斜檐；北端透空钢栏段不铺瓦。
    eastRoofPatch(group,'入口天桥西侧蓝瓦披檐',[[73.14,y-.13,57.7],[73.14,y-.13,74.8],[72.05,y-.70,74.8],[72.05,y-.70,57.7]],tile);
    // 小折角的南端与首根立柱齐平，不能在立柱前方悬空提早收口。
    box('入口连接层局部凸出平台',77.43,y-.12,54.95,.44,.24,5.5,stone);
    box('入口连接层凸出白色实心栏板',77.65,y+.53,54.95,.18,1.06,5.5,white);
    box('入口连接层凸出栏板浅蓝底带',77.75,y-.06,54.95,.06,.20,5.5,blue);
    for(const z of [52.2,57.7])box('入口小折角短横墙',77.475,y+.53,z,.53,1.06,.20,white);
  });
  for(const x of [x0,x1])for(const z of [57.7,63.3,68.9,74.5])
    box('入口二层天桥白色立柱',x,9.02,z,.40,3.60,.40,white);
  // 三层北端是办公室顶上的露天平台，前后均用透空钢栏杆。
  // 桥侧钢栏杆封到横向门墙；门洞是北端进入天桥的唯一开口。
  rail(x0,10.84,45.2,52.25);rail(x1,10.84,44,52.25);
  buildEastTerraceEntrance(group,{baseY:10.84,topY:13.44,z:45.2,x0:75.55,x1:76.95},white,stone,blue,metal);
  box('办公室门前临湖白瓷砖矮墙',x1,7.77,48.1,.18,1.06,8.3,white);
  box('办公室门前浅蓝腰线',77.41,7.18,48.1,.06,.20,8.3,blue);
  box('办公室后墙北端接楼栏板',x0,7.77,44.75,.22,1.06,1.7,white);

  // 办公室靠西封闭，门窗朝湖；北侧门前走廊是唯一绕行路线。
  const office=new THREE.Group();office.name='高二北端二楼天桥小办公室';group.add(office);
  office.userData.office={floor:2,baseY:7.24,bounds:[73.1,45.4,75.75,52.0],door:{x:75.75,z:46.6,width:1.5},corridorX:76.5,passageSide:'lake-front-only'};
  const ob=(name,x,y,z,w,h,d,m)=>campusBox(office,name,x,y,z,w,h,d,m);
  ob('办公室封闭西后墙',73.13,8.97,48.7,.22,3.46,6.6,white);
  for(const z of [45.4,52.0])ob('办公室端部隔墙',74.42,8.97,z,2.65,3.46,.16,white);
  // 门在向西照片的右边（北边），窗在左边；门洞是真实空洞。
  ob('办公室临湖门边墙',75.75,8.97,45.625,.18,3.46,.45,white);
  ob('办公室窗下白瓷砖墙',75.75,7.77,49.75,.18,1.06,4.5,white);
  ob('办公室窗顶过梁',75.75,10.42,49.75,.18,.60,4.5,white);
  ob('办公室门窗间白柱',75.75,8.97,47.49,.22,3.46,.28,white);
  ob('办公室南侧窗边墙',75.75,8.97,51.54,.18,3.46,.92,white);
  ob('办公室门洞上梁',75.75,10.25,46.6,.18,.94,1.5,white);
  const glass=new THREE.MeshPhongMaterial({color:0x284039,transparent:true,opacity:.76,shininess:65,depthWrite:false});
  // 清晰近景中是四格铝窗，窗上部一道横档；南侧留出较宽的瓷砖窗肩。
  ob('办公室临湖铝框窗玻璃',75.76,9.19,49.34,.035,1.78,3.28,glass);
  const frame=new THREE.MeshLambertMaterial({color:0xb5c3bb});
  for(const z of [47.70,48.52,49.34,50.16,50.98])ob('办公室窗竖框',75.82,9.19,z,.06,1.84,.055,frame);
  for(const y of [8.28,9.57,10.10])ob('办公室窗横框',75.82,y,49.34,.06,.055,3.34,frame);
  for(const z of [45.85,47.35])ob('办公室浅灰门框',75.84,8.51,z,.07,2.54,.07,frame);
  ob('办公室门框上沿',75.84,9.78,46.6,.07,.07,1.57,frame);
  // 门扇贴着北端内墙敞开，门口保留足够净宽。
  const doorMat=new THREE.MeshLambertMaterial({color:0x687b72});
  ob('办公室向内开启的灰绿门扇',75.04,8.48,45.98,1.36,2.42,.055,doorMat);
  ob('办公室门扇上部玻璃',75.04,8.99,46.015,.98,.91,.025,glass);
  ob('办公室门扇下部嵌板',75.04,7.91,46.015,1.08,.68,.025,frame);
  ob('办公室门把手',75.54,8.39,46.05,.06,.18,.04,metal);
  const wood=new THREE.MeshLambertMaterial({color:0xb1a17f});
  ob('小办公室办公桌面',74.25,8.02,50.4,1.32,.08,.68,wood);
  for(const x of [73.73,74.77])for(const z of [50.17,50.63])ob('办公室桌脚',x,7.62,z,.045,.70,.045,metal);
  ob('办公室北侧矮文件柜',73.52,7.92,48.6,.48,1.36,1.3,wood);
  ob('办公室平顶灯盘',74.4,10.57,49.3,.72,.045,1.15,new THREE.MeshBasicMaterial({color:0xfff1cb}));

  // 一楼仅保留承重柱和柱间成绩橱窗；办公室正下方完全架空。
  for(const z of [45.5,52.2,57.85,63.5,68.9,74.5])for(const x of [73.26,77.14])
    box('入口天桥首层承托柱',x,5.32,z,.40,3.40,.40,white);
  // 照片 15/17 清晰可见三楼钢护栏西南转角内侧的空调外机与外立面竖向白色 PVC 雨水落管
  const acBodyMat=new THREE.MeshLambertMaterial({color:0xd8d6cc});
  const acGrilleMat=new THREE.MeshLambertMaterial({color:0x3f4745});
  box('三楼天台转角空调外机',73.56,11.20,51.52,.52,.68,.84,acBodyMat);
  box('三楼天台转角空调格栅',73.83,11.20,51.42,.02,.52,.52,acGrilleMat);
  const pvcMat=new THREE.MeshLambertMaterial({color:0xe5e5df});
  const westPipe=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,7.15,10),pvcMat);
  westPipe.position.set(72.97,7.22,52.05);westPipe.name='天桥西侧立柱白色雨水落管';group.add(westPipe);
  const pipeYellow=new THREE.MeshLambertMaterial({color:0xc9a13b});
  campusBeam(group,'二层桥檐下黄色管线',[77.18,6.52,52.2],[77.18,6.52,63.6],.045,pipeYellow);
  const noticeTex=makeTex(1024,384,(g,w,h)=>{
    g.fillStyle='#5c5b55';g.fillRect(0,0,w,h);
    // Warm cream interior backing
    g.fillStyle='#cbc8bd';g.fillRect(10,12,w-20,h-24);
    // Red school honor-roll header strip visible in photo 17
    g.fillStyle='#a8382f';g.fillRect(26,18,w-52,18);
    g.fillStyle='#f2deb0';
    for(let k=0;k<18;k++)g.fillRect(160+k*38,23,24,7);
    for(let i=0;i<12;i++){
      const x=22+i*(w-44)/12,cw=(w-44)/12-5;
      g.fillStyle=i%3===0?'#dfe2d6':'#d7dcd0';g.fillRect(x,42,cw,h-62);
      g.fillStyle='#b57c68';g.fillRect(x+4,47,cw-8,6);
      for(let row=0;row<26;row++)for(let col=0;col<4;col++){
        g.fillStyle=row%6===0?'#7c857d':'#9da49c';
        g.fillRect(x+5+col*(cw-10)/4,58+row*10.5,Math.max(4,(cw-16)/4),1.5);
      }
    }
    // Subtle glass case diagonal reflection
    const gl=g.createLinearGradient(0,0,w*.6,h);
    gl.addColorStop(0,'rgba(255,255,255,0.10)');gl.addColorStop(0.45,'rgba(255,255,255,0.02)');gl.addColorStop(1,'rgba(0,0,0,0.08)');
    g.fillStyle=gl;g.fillRect(0,0,w,h);
  });
  const notice=new THREE.MeshLambertMaterial({map:noticeTex});
  const noticeFrame=new THREE.MeshLambertMaterial({color:0x9c9d8f});
  const noticeTrim=new THREE.MeshLambertMaterial({color:0xa89280});
  for(const [a,b] of [[52.45,57.60],[58.10,63.25]]){
    const z=(a+b)/2,d=b-a;
    box('一楼柱间成绩公告栏',76.30,5.2,z,.12,1.48,d,notice);
    for(const end of [a,b]){box('成绩公告栏金属边框',76.39,5.2,end,.08,1.60,.075,noticeFrame);box('成绩公告栏支脚',76.30,4.02,end,.07,.80,.07,noticeFrame);}
    for(const y of [4.42,5.98])box('成绩公告栏横框',76.39,y,z,.08,.055,d+.08,noticeTrim);
    box('成绩公告栏浅灰雨帽',76.30,6.04,z,.30,.075,d+.18,noticeFrame);
  }
  const groundGray=new THREE.MeshLambertMaterial({color:0x90968a});
  box('桥下湖边齐平排水沟',76.82,3.645,60,.16,.018,13.6,groundGray);
  for(let z=53.4;z<66.7;z+=.32)box('桥下排水沟金属格栅',76.82,3.658,z,.16,.012,.026,metal);
  // 首层只在两块公告栏对应的临湖段设栏杆，不延伸至办公室下方或入口。
  const noticeRailStart=52.2,noticeRailEnd=63.5;
  group.userData.noticeRail={rawStart:noticeRailStart,rawEnd:noticeRailEnd};
  for(const h of [.17,.54,1.04])campusBeam(group,'桥下一楼水岸护栏横杆',[77.05,3.62+h,noticeRailStart],[77.05,3.62+h,noticeRailEnd],.045,guardSteel);
  const noticeRailPosts=Math.ceil((noticeRailEnd-noticeRailStart)/1.25);
  for(let i=0;i<=noticeRailPosts;i++)box('桥下一楼水岸护栏立柱',77.05,4.15,noticeRailStart+(noticeRailEnd-noticeRailStart)*i/noticeRailPosts,.055,1.06,.055,guardSteel);
  // 北楼首层仅有一条贴窗窄滴水蓝檐（对照 14/22/23 实拍北翼无宽大铁皮棚遮挡空调机）；南岸步道上方为连续蓝铁皮顶雨棚。
  const sheetMap=makeTex(128,128,(g,w,h)=>{g.fillStyle='#347eb0';g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=16){g.fillStyle='#6aa8cf';g.fillRect(x,0,2,h);g.fillStyle='#1f5a82';g.fillRect(x+13,0,3,h);}},[1,1]);
  const sheet=new THREE.MeshLambertMaterial({map:sheetMap});
  eastRoofPatch(group,'高二北楼首层连续蓝色雨棚',[[77.5,6.54,45.24],[100.5,6.54,45.24],[100.5,6.42,45.74],[77.5,6.42,45.74]],sheet);
  eastRoofPatch(group,'高二入口内侧首层蓝色雨棚',[[78.1,6.48,74.62],[100.5,6.48,74.62],[100.5,6.34,71.48],[78.1,6.34,71.48]],sheet);
  for(let x=80;x<=100;x+=4){
    box('入口内侧蓝棚贴楼钢柱',x,4.91,74.45,.055,2.58,.055,metal);
    campusBeam(group,'入口蓝棚高位悬挑撑',[x,6.35,74.45],[x,6.05,72.75],.045,metal);
  }
  batchStaticBoxes(group);
}

// 操场正面左侧的低层附楼接到通风孔端楼，不能留一条露出山坡的空缝。
function buildEastFieldSideAnnex(parent,white,stone,blue,metal){
  const group=new THREE.Group();group.name='高二操场侧低楼与端楼衔接';parent.add(group);
  group.userData.annex={touchesCoreZ:33.2,baseY:3.62,terraceY:7.24,backRoofY:10.84};
  const box=(name,x,y,z,w,h,d,m)=>campusBox(group,name,x,y,z,w,h,d,m);
  box('左侧附楼实体高地基座',72.5,1.81,23.2,11.0,3.62,20.0,stone);
  box('左侧低楼后部素墙',77.2,5.32,23.2,.28,3.4,20,white);
  box('左侧低楼前廊楼板',72.5,7.12,23.2,11.0,.24,20.0,stone);
  box('左侧低楼前廊蓝色檐线',66.97,7.14,23.2,.14,.22,20,blue);
  for(const z of [13.3,18.2,23.2,28.2,33.0])box('左侧低楼架空廊白柱',67.12,5.34,z,.28,3.44,.28,white);
  // 上部房间退后，下层前廊和屋顶平台保持通透。
  box('左侧附楼退后上层房间',74.8,9.04,23.2,6.0,3.6,20.0,white);
  box('左侧附楼平屋面',74.8,10.91,23.2,6.3,.14,20.2,stone);
  box('左侧附楼上部浅蓝收边',71.72,10.81,23.2,.16,.22,20.0,blue);
  for(const h of [.16,.56,1.04])campusBeam(group,'左侧附楼平台金属横栏',[66.95,7.24+h,13.2],[66.95,7.24+h,33.2],.045,metal);
  for(let z=13.2;z<=33.2;z+=.3)box('左侧附楼平台金属细栏',66.95,7.76,z,.035,1.04,.035,metal);
  const tank=new THREE.Mesh(new THREE.CylinderGeometry(.65,.65,1.55,12),metal);tank.name='操场左侧低楼屋顶水箱';tank.position.set(74.8,11.76,22.4);group.add(tank);
  for(let i=0;i<4;i++){
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.66,.025,4,12),metal);ring.rotation.x=Math.PI/2;ring.position.set(74.8,11.2+i*.34,22.4);group.add(ring);
  }
  batchStaticBoxes(group);
}
