/* 白色高层（西北） */
{
  const x = -70, z = -122, w = 36, d = 18, h = 44;
  buildJuniorSchool();
  const pent = new THREE.Mesh(new THREE.BoxGeometry(11, 4, 8), new THREE.MeshLambertMaterial({ color: 0xe9e5db }));
  pent.position.set(x - 6, h + 2, z);
  scene.add(pent);
  const plantMat = new THREE.MeshLambertMaterial({ color: 0x4d7a3d, flatShading: true });
  const plantGeo = new THREE.IcosahedronGeometry(1.4, 0);
  for (let i = 0; i < 7; i++) {
    const p = new THREE.Mesh(plantGeo, plantMat);
    p.position.set(x + 13 - i * 3.5, h + 0.9, z + (i % 2 ? 5 : -3));
    p.scale.set(1, 0.8, 1);
    scene.add(p);
  }
}

/* 东北侧高层（照片右侧的白色高楼）及连接楼 */
{
  const rx = 96, rz = -116, rw = 30, rd = 20, rh = 44, lift = 2.6;
  // 照片 02 右侧十二层白楼：左侧面为成对内凹结构窗网，右侧面为三跨深阴影开敞阳台外廊
  const neGridTex = makeTex(1024, 2048, (g, w, h) => {
    g.fillStyle = '#d4d6d0'; g.fillRect(0, 0, w, h);
    const cols = 8, rows = 12, padX = 36, padY = 34;
    const cw = (w - padX * 2) / cols, ch = (h - padY * 2) / rows;
    for (let r = 0; r < rows; r++) {
      const y = padY + r * ch;
      g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(padX, y + 6, w - padX * 2, 5);
      g.fillStyle = '#dfe1db'; g.fillRect(0, y + ch - 10, w, 10);
      for (let c = 0; c < cols; c++) {
        const x = padX + c * cw;
        g.fillStyle = '#b4b7b0'; g.fillRect(x + cw * 0.10, y + ch * 0.16, cw * 0.80, ch * 0.62);
        const darkGlass = (r + c) % 4 === 0 ? '#37484e' : '#25343a';
        g.fillStyle = darkGlass;
        g.fillRect(x + cw * 0.15, y + ch * 0.22, cw * 0.31, ch * 0.50);
        g.fillRect(x + cw * 0.54, y + ch * 0.22, cw * 0.31, ch * 0.50);
        g.strokeStyle = '#cfd4cf'; g.lineWidth = 2;
        g.strokeRect(x + cw * 0.15, y + ch * 0.22, cw * 0.31, ch * 0.50);
        g.strokeRect(x + cw * 0.54, y + ch * 0.22, cw * 0.31, ch * 0.50);
      }
    }
    speckle(g, w, h, 2400, 0.035, false);
  });
  const neLoggiaTex = makeTex(1024, 2048, (g, w, h) => {
    g.fillStyle = '#dfe1db'; g.fillRect(0, 0, w, h);
    const rows = 12, padX = 52, padY = 34, ch = (h - padY * 2) / rows;
    const bays = [[0.14, 0.22], [0.41, 0.22], [0.68, 0.22]];
    for (let r = 0; r < rows; r++) {
      const y = padY + r * ch;
      // Side small stairwell window on far left pier (visible in photo 02)
      g.fillStyle = '#2c3b41'; g.fillRect(padX * 0.62, y + ch * 0.26, 32, ch * 0.40);
      g.strokeStyle = '#cfd4cf'; g.lineWidth = 2; g.strokeRect(padX * 0.62, y + ch * 0.26, 32, ch * 0.40);
      bays.forEach(([bx, bw], bIdx) => {
        const x = w * bx, ww = w * bw;
        const lg = g.createLinearGradient(0, y + ch * 0.14, 0, y + ch * 0.58);
        lg.addColorStop(0, '#222d31'); lg.addColorStop(0.55, '#354348'); lg.addColorStop(1, '#4b585c');
        g.fillStyle = lg; g.fillRect(x, y + ch * 0.14, ww, ch * 0.44);
        // Back wall door/window frames inside recessed balcony
        g.strokeStyle = 'rgba(195,204,200,0.45)'; g.lineWidth = 2;
        g.strokeRect(x + ww * 0.14, y + ch * 0.20, ww * 0.34, ch * 0.36);
        g.strokeRect(x + ww * 0.54, y + ch * 0.20, ww * 0.32, ch * 0.36);
        // Top guardrail bar + solid white balcony parapet & drip shadow
        g.fillStyle = '#9aa3a0'; g.fillRect(x, y + ch * 0.52, ww, 3);
        g.fillStyle = '#e7e9e3'; g.fillRect(x, y + ch * 0.58, ww, ch * 0.32);
        g.fillStyle = '#b4b9b3'; g.fillRect(x, y + ch * 0.90, ww, ch * 0.05);
      });
      g.fillStyle = '#e4e6e0'; g.fillRect(0, y + ch - 8, w, 8);
    }
    speckle(g, w, h, 2200, 0.03, false);
  });
  const neGridMat = new THREE.MeshLambertMaterial({ map: neGridTex });
  const neLoggiaMat = new THREE.MeshLambertMaterial({ map: neLoggiaTex });
  const neCapMat = new THREE.MeshLambertMaterial({ color: 0xd4d5ce });
  const tower = new THREE.Mesh(
    new THREE.BoxGeometry(rw, rh, rd),
    [neLoggiaMat, neGridMat, neCapMat, neCapMat, neLoggiaMat, neGridMat]
  );
  tower.position.set(rx, lift + rh / 2, rz);
  scene.add(tower);
  const towerCap = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.6, 0.5, rd + 0.6), neCapMat);
  towerCap.position.set(rx, lift + rh + 0.25, rz);
  scene.add(towerCap);
  tower.name='高一楼东北侧十二层白色高楼';tower.userData.photoReference='操场看高一平台与矮房.png';tower.userData.floors=12;
  const podium = new THREE.Mesh(
    new THREE.BoxGeometry(rw + 2, 2.6, rd + 2),
    new THREE.MeshLambertMaterial({ color: 0xc8cac3 })
  );
  podium.position.set(rx, 1.3, rz);
  scene.add(podium);
  const pent = new THREE.Mesh(new THREE.BoxGeometry(11, 2.2, 8), new THREE.MeshLambertMaterial({ color: 0xdfe0d8 }));
  pent.position.set(rx + 2, lift + rh + 1.4, rz + 2);pent.name='东北白高楼低矮屋面机房';
  scene.add(pent);
  const parapet=new THREE.MeshLambertMaterial({color:0xdcdfd8});
  for(const z of [rz-rd/2,rz+rd/2])campusBox(scene,'东北白高楼平屋顶女儿墙',rx,lift+rh+.7,z,rw+.6,.45,.28,parapet);
  for(const x of [rx-rw/2,rx+rw/2])campusBox(scene,'东北白高楼平屋顶女儿墙',x,lift+rh+.7,rz,.28,.45,rd+.6,parapet);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.2, 5), new THREE.MeshLambertMaterial({ color: 0x8e9498 }));
  ant.position.set(rx + 10, lift + rh + 1.6, rz - 3);
  scene.add(ant);
  const plantMat2 = new THREE.MeshLambertMaterial({ color: 0x3b632f, flatShading: true });
  for (let i = 0; i < 5; i++) {
    const p = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3, 0), plantMat2);
    p.position.set(rx + 11 - i * 4, lift + rh + 0.9, rz + (i % 2 ? 5 : -4));
    p.scale.set(1, 0.8, 1);
    scene.add(p);
  }

  // 长楼与右侧高层之间的三层白色横窗连接裙楼（对照 02 实拍中央偏右低层裙房）
  const cx2 = 72, cz2 = -124, w2 = 18, d2 = 18, h2 = 10.8;
  const podiumWinTex = makeTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#dcded8'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 3; r++) {
      const fh = h / 3, y = r * fh;
      g.fillStyle = '#253338'; g.fillRect(36, y + fh * 0.22, w - 72, fh * 0.44);
      g.fillStyle = '#e4e6e0';
      for (let c = 1; c < 6; c++) g.fillRect(36 + c * (w - 72) / 6 - 5, y + fh * 0.20, 10, fh * 0.48);
      g.fillRect(0, y + fh * 0.68, w, fh * 0.28);
      g.fillStyle = '#adb2ac'; g.fillRect(0, y + fh - 6, w, 6);
    }
  });
  addBuilding(cx2, cz2, w2, d2, h2, podiumWinTex, 0xd4d6cf, lift);
  const pod2 = new THREE.Mesh(
    new THREE.BoxGeometry(w2 + 2, 2.6, d2 + 2),
    new THREE.MeshLambertMaterial({ color: 0xc8cac3 })
  );
  pod2.position.set(cx2, 1.3, cz2);
  scene.add(pod2);
}

/* 东北航拍补充：高一楼背面、错层屋顶、高层转翼与东端屋顶格架。 */
{
  const group = new THREE.Group(); group.name = '高一楼背面及屋顶细节'; scene.add(group);
  const white = new THREE.MeshLambertMaterial({ color: 0xece9df });
  const gray = new THREE.MeshLambertMaterial({ color: 0x88948f });
  const red = new THREE.MeshLambertMaterial({ color: 0xa94e3c });
  const metal = new THREE.MeshLambertMaterial({ color: 0xc4ccc8 });
  const rear = new THREE.Mesh(new THREE.PlaneGeometry(100, 21.6),
    new THREE.MeshLambertMaterial({ map: campusWindows(5, 25, '#a54d3d') }));
  rear.name = '高一楼北向背立面'; rear.rotation.y = Math.PI; rear.position.set(12, 13.4, -139.025); group.add(rear);
  campusBox(group, '高一楼西端楼梯间', -44.5, 14.7, -130, 13, 24.2, 21, white);
  campusBox(group, '西端楼梯间平屋面', -44.5, 26.96, -130, 13.5, 0.3, 21.5, gray);
  [-140.5, -119.5].forEach(z => campusBox(group, '', -44.5, 27.35, z, 13.5, 0.5, 0.22, red));
  const stairWin = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 21),
    new THREE.MeshLambertMaterial({ map: campusWindows(6, 3) }));
  stairWin.rotation.y = Math.PI; stairWin.position.set(-44.5, 14.1, -140.515); group.add(stairWin);
  const southStairWin=new THREE.Mesh(new THREE.PlaneGeometry(13,24.2),new THREE.MeshLambertMaterial({map:juniorWindowTexture(6,3)}));
  southStairWin.position.set(-44.5,14.7,-119.48);southStairWin.name='高一楼白色转角楼南窗墙';group.add(southStairWin);
  for (let f = 0; f < 5; f++) for (let c = 0; c < 8; c++) {
    campusBox(group, '高一楼背面空调', -31 + c * 12, 4.1 + f * 3.9, -139.28, 0.70, 0.46, 0.42, metal);
  }

  // 西北高层向北折出一翼，内凹处保留低层平台和外露管线。
  const highFacade = new THREE.MeshLambertMaterial({ map: campusWindows(12, 5) });
  campusBox(group, '西北高层北向转翼', -61, 22, -148, 18, 44, 34, highFacade);
  campusBox(group, '高层转翼屋顶平台', -61, 44.18, -148, 18.4, 0.36, 34.4, gray);
  campusBox(group, '高层转翼内凹低层平台', -79, 3.6, -148, 18, 7.2, 33.8, white);
  campusBox(group, '内凹平台灰色屋面', -79, 7.36, -148, 18, 0.32, 33.8, gray);
  for (let y = 4; y <= 40; y += 7.2) {
    campusBox(group, '高层转翼外露横管', -69.9, y, -147.5, 0.08, 0.08, 32.5, white);
    campusBox(group, '', -70.02, y + 0.24, -132.2, 0.08, 0.48, 0.08, white);
  }
  [-164.8, -131.2].forEach(z => campusBox(group, '', -61, 44.8, z, 18.5, 0.9, 0.18, white));
  [-69.8, -52.2].forEach(x => campusBox(group, '', x, 44.8, -148, 0.18, 0.9, 34, white));

  // 东端屋顶为规则白色格架与设备区，透出灰色屋面。
  const roofY = 26.15;
  campusBox(group, '东端设备屋面', 96, roofY, -116, 30.2, 0.25, 20.2, gray);
  for (let x = 81; x <= 111; x += 3.75) {
    campusBox(group, '东端屋顶纵向格架', x, roofY + 1.05, -116, 0.16, 0.25, 20.4, white);
  }
  for (let z = -126; z <= -106; z += 3.3) {
    campusBox(group, '东端屋顶横向格架', 96, roofY + 1.05, z, 30.4, 0.25, 0.16, white);
  }
  [[82, -125], [110, -125], [82, -107], [110, -107]].forEach(([x, z]) =>
    campusBox(group, '屋顶格架短柱', x, roofY + 0.55, z, 0.22, 1.1, 0.22, white));
  campusBox(group, '高一楼东端后附属楼', 95, 11.6, -140, 32, 18, 20, new THREE.MeshLambertMaterial({ map: campusWindows(5, 9) }));
  campusBox(group, '附属楼设备屋面', 95, 20.78, -140, 32.6, 0.36, 20.6, gray);
  for (let i = 0; i < 5; i++) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.8, 10), metal);
    tank.position.set(83 + i * 5.8, 22.1, -143); group.add(tank);
    campusBox(group, '屋顶设备机座', 83 + i * 5.8, 20.9, -143, 2.3, 0.3, 2.3, white);
  }
  batchStaticBoxes(group);
}

/* 旗杆 */
{
  const poleMat = new THREE.MeshLambertMaterial({ color: 0xc8c8c4 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.10, 13, 6), poleMat);
  pole.position.set(32, 9.1, -108);
  scene.add(pole);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 4), new THREE.MeshLambertMaterial({ color: 0xd8b04a }));
  top.position.set(32, 15.6, -108);
  scene.add(top);
  const fg = new THREE.PlaneGeometry(3.6, 2.2, 10, 4);
  const p = fg.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setZ(i, Math.sin((x + 1.8) * 1.9) * 0.16);
  }
  fg.computeVertexNormals();
  const flag = new THREE.Mesh(fg, new THREE.MeshLambertMaterial({ map: flagTex, side: THREE.DoubleSide }));
  flag.position.set(33.85, 13.8, -108);
  flag.rotation.y = 0.25;
  scene.add(flag);
}

/* ==========================================================
   东侧小礼台（升旗台，约一层半高）
   ========================================================== */
{
  const cx = 60, cz = 0;
  const stoneMat = new THREE.MeshLambertMaterial({ color: 0xd4b58c });
  const stoneDark = new THREE.MeshLambertMaterial({ color: 0xb8a087 });
  const trimMat = new THREE.MeshLambertMaterial({ color: 0xe9d8bd });

  // 两侧石柱
  [-14.5, 14.5].forEach(z => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(12, 7.8, 7), stoneMat);
    pier.position.set(cx, 3.9, z);
    scene.add(pier);
    const base = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.6, 7.4), stoneDark);
    base.position.set(cx, 0.3, z);
    scene.add(base);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.5, 7.4), trimMat);
    cap.position.set(cx, 7.55, z);
    scene.add(cap);
  });
  // 顶部横梁与背墙
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(12, 1.6, 22), stoneMat);
  lintel.position.set(cx, 7.0, cz);
  scene.add(lintel);
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.8, 7.8, 36), stoneMat);
  backWall.position.set(65, 3.9, cz);
  scene.add(backWall);
  // 舞台地坪、红毯、台阶
  const stageFloor = new THREE.Mesh(new THREE.BoxGeometry(11, 0.9, 22), stoneDark);
  stageFloor.position.set(59.5, 0.45, cz);
  scene.add(stageFloor);
  const carpet = new THREE.Mesh(
    new THREE.PlaneGeometry(10.2, 21.2),
    new THREE.MeshLambertMaterial({ color: 0xcab18f })
  );
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(59.6, 0.915, cz);
  scene.add(carpet);
  const stepMat = new THREE.MeshLambertMaterial({ color: 0xbdb6a7 });
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.3, 22), stepMat);
    s.position.set(51.7 + i * 0.9, 0.15 + i * 0.3, cz);
    scene.add(s);
  }
  // 背墙浮雕
  const muralTex = makeTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#d5bb90';
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, 1400, 0.10, false);
    speckle(g, w, h, 500, 0.07, true);
    g.fillStyle = 'rgba(135,99,55,0.55)';
    for (let i = 0; i < 11; i++) {
      const x = 50 + i * 84;
      const y = 230 + Math.sin(i * 1.7) * 30;
      g.beginPath();
      g.arc(x, y - 60, 22, 0, Math.PI * 2);
      g.fill();
      g.fillRect(x - 12, y - 36, 24, 90);
      g.beginPath();
      g.moveTo(x - 12, y + 54);
      g.lineTo(x - 34, y + 130);
      g.lineTo(x - 22, y + 138);
      g.lineTo(x - 2, y + 66);
      g.lineTo(x + 18, y + 138);
      g.lineTo(x + 30, y + 130);
      g.lineTo(x + 12, y + 54);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(x - 12, y - 20);
      g.lineTo(x - 44, y + 40);
      g.lineTo(x - 34, y + 48);
      g.lineTo(x - 8, y - 4);
      g.closePath();
      g.fill();
    }
    g.strokeStyle = 'rgba(70,64,55,0.35)';
    g.lineWidth = 4;
    g.strokeRect(10, 10, w - 20, h - 20);
  });
  const mural = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 4.8),
    new THREE.MeshLambertMaterial({ map: muralTex })
  );
  mural.position.set(64.04, 3.55, cz);
  mural.rotation.y = -Math.PI / 2;
  scene.add(mural);

  // LED 横幅
  const ledTex = makeTex(2048, 128, (g, w, h) => {
    g.fillStyle = '#151515';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#f0f2e8';
    g.font = 'bold 54px "Microsoft YaHei","PingFang SC",sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('汕头市潮阳实验学校小学部  “铭记历史 奋发图强” 升旗仪式', w / 2, h / 2 + 4);
  });
  const ledBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.5, 28),
    new THREE.MeshLambertMaterial({ color: 0x1b1b1b })
  );
  ledBoard.position.set(53.72, 7.25, cz);
  scene.add(ledBoard);
  const led = new THREE.Mesh(
    new THREE.PlaneGeometry(27.6, 0.42),
    new THREE.MeshBasicMaterial({ map: ledTex })
  );
  led.position.set(53.585, 7.25, cz);
  led.rotation.y = -Math.PI / 2;
  scene.add(led);

  // 侧匾
  const makePlaque = text => makeTex(128, 512, (g, w, h) => {
    g.fillStyle = '#cfc7b7';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(90,82,70,0.45)';
    g.lineWidth = 4;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#6e2b24';
    g.font = 'bold 62px "Microsoft YaHei","PingFang SC",sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let i = 0; i < text.length; i++) {
      g.fillText(text[i], w / 2, 78 + i * 105);
    }
  });
  const plaques = [
    ['育人家园', -16.6], ['成长乐园', -13.4],
    ['厚德博学', 13.4], ['笃行致远', 16.6]
  ];
  plaques.forEach(p => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1.45, 4.6),
      new THREE.MeshLambertMaterial({ map: makePlaque(p[0]) })
    );
    m.position.set(53.94, 4.8, p[1]);
    m.rotation.y = -Math.PI / 2;
    scene.add(m);
  });
  // 照片中的两侧竖窗：浅色窗框、上下分格。
  const glassMat = new THREE.MeshLambertMaterial({ color: 0x435a60 });
  [-14.5, 14.5].forEach(z => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.7, 1.7), trimMat);
    frame.position.set(53.91, 4.3, z);
    scene.add(frame);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 4.35), glassMat);
    win.position.set(53.84, 4.3, z);
    win.rotation.y = -Math.PI / 2;
    scene.add(win);
    for (let i = 1; i < 5; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.055, 1.4), trimMat);
      bar.position.set(53.80, 2.12 + i * 0.87, z);
      scene.add(bar);
    }
  });
  const wallLampMat = new THREE.MeshBasicMaterial({ color: 0xfff1c8 });
  [-10.6, 10.6].forEach(z => {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.35, 0.3), wallLampMat);
    l.position.set(53.8, 5.4, z);
    scene.add(l);
  });

  // 新航拍中为可上人的灰色平屋顶，米白檐口和前后金属护栏。
  const canopyMat = new THREE.MeshLambertMaterial({ color: 0xb0b4aa });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(13, 0.32, 37), canopyMat);
  roof.position.set(60.2, 7.98, cz);
  roof.name = '礼台屋顶平台';
  scene.add(roof);
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 37.3), trimMat);
  fascia.position.set(53.61, 7.93, cz);
  scene.add(fascia);
  const railMat = new THREE.MeshLambertMaterial({ color: 0xc4c8c4 });
  const flagColors = [0xd23b32, 0xf2c14e, 0x4fae5b, 0xe86aa3, 0x4f8ed8, 0xf08a3c];
  const flagGeo = new THREE.BufferGeometry();
  flagGeo.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0, 0, 0, -1.1, 0, 0, -0.45, 0.9
  ], 3));
  flagGeo.computeVertexNormals();
  for (let i = 0; i < 11; i++) {
    const z = -17 + i * 3.4;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.3, 5), railMat);
    pole.position.set(54.3, 9.1, z);
    scene.add(pole);
    const flag = new THREE.Mesh(
      flagGeo,
      new THREE.MeshLambertMaterial({ color: flagColors[i % flagColors.length], side: THREE.DoubleSide })
    );
    flag.position.set(54.3, 10.2, z);
    scene.add(flag);
  }
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 36), railMat);
  topRail.position.set(54.3, 9.0, cz);
  scene.add(topRail);
  const rearRail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 36.8), railMat);
  rearRail.position.set(66.5, 9.5, cz);
  scene.add(rearRail);
  for (let z = -18.2; z <= 18.2; z += 0.38) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.36, 0.035), railMat);
    bar.position.set(66.5, 8.82, z);
    scene.add(bar);
  }
  [-18.25, 18.25].forEach(z => {
    const endRail = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.07, 0.07), railMat);
    endRail.position.set(60.4, 9.0, z);
    scene.add(endRail);
    for (let x = 54.4; x <= 66.4; x += 1.2) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.86, 0.045), railMat);
      post.position.set(x, 8.57, z);
      scene.add(post);
    }
  });

  // 前置国旗杆
  const poleMat2 = new THREE.MeshLambertMaterial({ color: 0xc8c8c4 });
  const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 12, 6), poleMat2);
  fp.position.set(48.5, 6.0, cz);
  scene.add(fp);
  const flagBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 3.6), stoneDark);
  flagBase.position.set(48.5, 0.11, cz);
  scene.add(flagBase);
  const fpTop = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 4), new THREE.MeshLambertMaterial({ color: 0xd8b04a }));
  fpTop.position.set(48.5, 12, cz);
  scene.add(fpTop);
  const fg2 = new THREE.PlaneGeometry(3.6, 2.2, 10, 4);
  const fp2 = fg2.attributes.position;
  for (let i = 0; i < fp2.count; i++) {
    const x = fp2.getX(i);
    fp2.setZ(i, Math.sin((x + 1.8) * 1.9) * 0.16);
  }
  fg2.computeVertexNormals();
  const flag2 = new THREE.Mesh(fg2, new THREE.MeshLambertMaterial({ map: flagTex, side: THREE.DoubleSide }));
  flag2.position.set(50.35, 10.4, cz);
  flag2.rotation.y = 0.3;
  scene.add(flag2);
  // 前庭地坪
  const forecourt = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 32),
    new THREE.MeshLambertMaterial({ color: 0xc7c2b5 })
  );
  forecourt.rotation.x = -Math.PI / 2;
  forecourt.position.set(49.0, 0.025, cz);
  scene.add(forecourt);
}
