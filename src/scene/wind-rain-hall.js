/* ==========================================================
   西侧风雨操场：单层通高活动空间 + 屋顶球场
   ========================================================== */
const WF = { x0: -108, x1: -52, z0: -58, z1: 73, h: 8.5, mezzanineY: 4.325 };
{
  const cx = (WF.x0 + WF.x1) / 2;
  const cz = (WF.z0 + WF.z1) / 2;
  const w = WF.x1 - WF.x0;
  const d = WF.z1 - WF.z0;
  const wallMat = new THREE.MeshLambertMaterial({ color: 0xd9d5c8 });
  const whiteMat2 = new THREE.MeshLambertMaterial({ color: 0xece8dc });

  // 底层地坪
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(w - 2, d - 2),
    new THREE.MeshLambertMaterial({ color: 0x737a73 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(cx, 0.02, cz);
  scene.add(floor);

  // 底层 200m 跑道纹理（屋顶覆盖下处于自然室内阴影亮度，对照 05 实拍）
  const indoorTex = makeTex(768, 1024, (g, cw, ch) => {
    g.fillStyle = '#313a32';
    g.fillRect(0, 0, cw, ch);
    const rrect = (x, y, ww, hh, r) => {
      g.beginPath();
      g.moveTo(x + r, y);
      g.lineTo(x + ww - r, y);
      g.quadraticCurveTo(x + ww, y, x + ww, y + r);
      g.lineTo(x + ww, y + hh - r);
      g.quadraticCurveTo(x + ww, y + hh, x + ww - r, y + hh);
      g.lineTo(x + r, y + hh);
      g.quadraticCurveTo(x, y + hh, x, y + hh - r);
      g.lineTo(x, y + r);
      g.quadraticCurveTo(x, y, x + r, y);
      g.closePath();
    };
    g.fillStyle = '#5c2a1e';
    rrect(30, 40, cw - 60, ch - 80, 260);
    g.fill();
    g.fillStyle = '#24472c';
    rrect(130, 190, cw - 260, ch - 380, 170);
    g.fill();
    g.strokeStyle = 'rgba(186,190,182,0.58)';
    g.lineWidth = 3.5;
    for (let i = 0; i <= 4; i++) {
      rrect(30 + i * 22, 40 + i * 32, cw - 60 - i * 44, ch - 80 - i * 64, 260 - i * 20);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(130, ch / 2);
    g.lineTo(cw - 130, ch / 2);
    g.stroke();
    g.beginPath();
    g.arc(cw / 2, ch / 2, 70, 0, Math.PI * 2);
    g.stroke();
  });
  const indoor = new THREE.Mesh(
    new THREE.PlaneGeometry(w - 4, d - 4),
    new THREE.MeshLambertMaterial({ map: indoorTex })
  );
  indoor.rotation.x = -Math.PI / 2;
  indoor.position.set(cx, 0.06, cz);
  scene.add(indoor);

  // 西、北、南侧外墙
  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, WF.h, d), wallMat);
  westWall.position.set(WF.x0 + 0.3, WF.h / 2, cz);
  scene.add(westWall);
  const northWall = new THREE.Mesh(new THREE.BoxGeometry(w - 6, WF.h, 0.6), wallMat);
  northWall.position.set(WF.x0 + (w - 6) / 2, WF.h / 2, WF.z1 - 0.3);
  scene.add(northWall);
  const bridgeLintel = new THREE.Mesh(new THREE.BoxGeometry(6, 1.1, 0.6), whiteMat2);
  bridgeLintel.name = '风雨操场南端连廊洞口过梁';
  bridgeLintel.position.set(WF.x1 - 3, WF.h - 0.55, WF.z1 - 0.3);
  scene.add(bridgeLintel);
  const southWall = new THREE.Mesh(new THREE.BoxGeometry(w, WF.h, 0.6), wallMat);
  southWall.position.set(cx, WF.h / 2, WF.z0 + 0.3);
  scene.add(southWall);

  // 屋顶球场下方只有一个通高使用空间，不设置贯穿操场的中间楼板。
  const interior = new THREE.Group(); interior.name = '风雨操场单层空间与南端入口平台';
  interior.userData.layout = { indoorLevels: 1, mainFloorY: 0.06, roofY: WF.h,
    localLandingY: WF.mezzanineY, localLandingSize: [6, 6] }; scene.add(interior);
  const colGeo = new THREE.BoxGeometry(0.5, WF.h, 0.5);
  const colMat = new THREE.MeshLambertMaterial({ color: 0xe6e1d5 });
  const columnZ = [];
  for (let z = WF.z0 + 3; z <= WF.z1 - 2; z += 6.5) columnZ.push(z);
  const cols = new THREE.InstancedMesh(colGeo, colMat, columnZ.length);
  cols.name = '风雨操场单层通高柱';
  const cd = new THREE.Object3D();
  columnZ.forEach((z, i) => {
    cd.position.set(WF.x1 - 1.2, WF.h / 2, z); cd.updateMatrix(); cols.setMatrixAt(i, cd.matrix);
  });
  cols.instanceMatrix.needsUpdate = true; interior.add(cols);
  campusBox(interior, '风雨操场屋顶边梁', WF.x1 - 1.2, WF.h - 0.4, cz, 0.7, 0.8, d, whiteMat2);
  const mezMat = new THREE.MeshLambertMaterial({ color: 0xcdc8bb });
  const railMat = new THREE.MeshLambertMaterial({ color: 0xc4c8c4 });
  // 仅在南端连廊入口留一个局部平台，并以落地楼梯接入单层空间。
  const landingZ = WF.z1 - 3, landingX = WF.x1 - 3;
  campusBox(interior, '风雨操场南端局部入口平台', landingX, WF.mezzanineY - 0.12, landingZ, 6, 0.24, 6, mezMat);
  [WF.x1 - 5.7, WF.x1 - 0.3].forEach(x => [WF.z1 - 5.7, WF.z1 - 0.3].forEach(z =>
    campusBox(interior, '南端局部平台落地柱', x, (WF.mezzanineY - 0.24) / 2, z,
      0.28, WF.mezzanineY - 0.24, 0.28, colMat)));
  const steps = 26, tread = 0.28, stairTopZ = WF.z1 - 6;
  for (let i = 0; i < steps; i++) {
    const top = 0.06 + (WF.mezzanineY - 0.06) * (i + 1) / steps;
    const z = stairTopZ - (steps - i - 0.5) * tread;
    campusBox(interior, '南端局部平台实体踏步', landingX, (top + 0.06) / 2, z, 2.6, top - 0.06, tread, whiteMat2);
  }
  [-1, 1].forEach(side => {
    const x = landingX + side * 1.43;
    campusBeam(interior, '南端局部平台楼梯扶手', [x, 1.12, stairTopZ - steps * tread],
      [x, WF.mezzanineY + 1.06, stairTopZ], 0.055, railMat);
    for (let i = 0; i <= steps; i += 2) {
      const z = stairTopZ - (steps - i) * tread;
      const y = 0.06 + (WF.mezzanineY - 0.06) * i / steps;
      campusBox(interior, '南端楼梯栏杆立柱', x, y + 0.53, z, 0.045, 1.06, 0.045, railMat);
    }
    const edgeX = landingX + side * 2.9;
    [0.55, 1.06].forEach(h => campusBeam(interior, '局部平台侧栏杆',
      [edgeX, WF.mezzanineY + h, WF.z1 - 6], [edgeX, WF.mezzanineY + h, WF.z1], 0.055, railMat));
    for (let z = WF.z1 - 6; z <= WF.z1; z += 1.5)
      campusBox(interior, '', edgeX, WF.mezzanineY + 0.53, z, 0.045, 1.06, 0.045, railMat);
    [0.55, 1.06].forEach(h => campusBeam(interior, '局部平台北侧栏杆',
      [landingX + side * 1.43, WF.mezzanineY + h, WF.z1 - 6],
      [edgeX, WF.mezzanineY + h, WF.z1 - 6], 0.055, railMat));
  });
  // 长椅落在首层，人员也使用相同地坪标高。
  const seatMat = new THREE.MeshLambertMaterial({ color: 0x9c6a44 });
  [-35, -5, 25, 50].forEach(z => {
    campusBox(interior, '单层空间长椅座面', WF.x1 - 2.2, 0.51, z, 0.55, 0.12, 2.6, seatMat);
    campusBox(interior, '单层空间长椅靠背', WF.x1 - 2.5, 0.84, z, 0.1, 0.5, 2.6, seatMat);
    [-1,1].forEach(k => campusBox(interior, '', WF.x1 - 2.2, 0.27, z + k * 0.95, 0.18, 0.42, 0.18, railMat));
  });
  const entrance = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.4), new THREE.MeshLambertMaterial({ color: 0x3a4b4d }));
  entrance.name = '风雨操场首层北入口'; entrance.position.set(WF.x1 - 9, 1.26, WF.z0 - 0.06);
  entrance.rotation.y = Math.PI; interior.add(entrance);
  batchStaticBoxes(interior);

  // 屋顶结构板
  const roofSlab = new THREE.Mesh(
    new THREE.BoxGeometry(w + 4, 0.5, d + 4),
    new THREE.MeshLambertMaterial({ color: 0xbfc5b8 })
  );
  roofSlab.position.set(cx, WF.h + 0.25, cz);
  scene.add(roofSlab);

  // 航拍可见屋顶北段条纹足球场，南段为红色禁区的篮球场。
  const roofTex = makeTex(1024, 2048, (g, cw, ch) => {
    const px = x => (x - WF.x0 + 1) / (w + 2) * cw;
    const pz = z => (z - WF.z0 + 1) / (d + 2) * ch;
    const sx = cw / (w + 2), sz = ch / (d + 2);
    g.fillStyle = '#318f76'; g.fillRect(0, 0, cw, ch);
    g.fillStyle = '#668959'; g.fillRect(0, 0, cw, pz(12));
    for (let i = 0; i < 10; i++) {
      g.fillStyle = i % 2 ? '#4b923e' : '#75aa46';
      g.fillRect(px(-105), pz(-55 + i * 6.3), px(-55) - px(-105), 6.3 * sz + 1);
    }
    g.strokeStyle = '#ecf0df'; g.lineWidth = 3;
    g.strokeRect(px(-104), pz(-54), 48 * sx, 61 * sz);
    g.beginPath(); g.moveTo(px(-104), pz(-23.5)); g.lineTo(px(-56), pz(-23.5)); g.stroke();
    g.beginPath(); g.ellipse(px(-80), pz(-23.5), 6.6 * sx, 6.6 * sz, 0, 0, Math.PI * 2); g.stroke();
    [[-54, 1], [7, -1]].forEach(([z, sign]) => {
      g.strokeRect(px(-94), pz(Math.min(z, z + sign * 10)), 28 * sx, 10 * sz);
      g.strokeRect(px(-87), pz(Math.min(z, z + sign * 4)), 14 * sx, 4 * sz);
    });
    g.fillStyle = '#b84a3d'; g.fillRect(0, pz(11), cw, 0.7 * sz);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
      const x0 = -106 + c * 28, x1 = x0 + 24, z0 = 17 + r * 21, z1 = z0 + 15;
      const xc = (x0 + x1) / 2, zc = (z0 + z1) / 2;
      g.fillStyle = '#37a394'; g.fillRect(px(x0 - 0.7), pz(z0 - 1), 25.4 * sx, 17 * sz);
      g.strokeStyle = '#e2f3e5'; g.lineWidth = 2.7;
      g.strokeRect(px(x0), pz(z0), 24 * sx, 15 * sz);
      g.beginPath(); g.moveTo(px(xc), pz(z0)); g.lineTo(px(xc), pz(z1)); g.stroke();
      g.beginPath(); g.ellipse(px(xc), pz(zc), 1.8 * sx, 1.8 * sz, 0, 0, Math.PI * 2);
      g.fillStyle = '#ba6459'; g.fill(); g.stroke();
      [[x0, 1], [x1, -1]].forEach(([base, sign]) => {
        const x = base + sign * 4.6;
        g.fillStyle = '#bf5b50'; g.fillRect(px(Math.min(base, x)), pz(zc - 2.4), 4.6 * sx, 4.8 * sz);
        g.strokeRect(px(Math.min(base, x)), pz(zc - 2.4), 4.6 * sx, 4.8 * sz);
        g.beginPath(); g.ellipse(px(x), pz(zc), 1.8 * sx, 1.8 * sz, 0, 0, Math.PI * 2); g.stroke();
      });
    }
  });
  const pitch = new THREE.Mesh(
    new THREE.PlaneGeometry(w + 2, d + 2),
    new THREE.MeshLambertMaterial({ map: roofTex })
  );
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.set(cx, WF.h + 0.52, cz);
  scene.add(pitch);

  // 屋顶低矮压顶；上方另接通透球场围网。
  const parapetMat = new THREE.MeshLambertMaterial({ color: 0xe8e4d8 });
  [WF.z1 + 2, WF.z0 - 2].forEach(z => {
    // The southern roof parapet leaves a six-metre stair entrance.
    const spans=z>0?[[WF.x0-2,cx-3.1],[cx+3.1,WF.x1+2]]:[[WF.x0-2,WF.x1+2]];
    spans.forEach(([a,b])=>{const r=new THREE.Mesh(new THREE.BoxGeometry(b-a,0.34,0.2),parapetMat);
      r.position.set((a+b)/2,WF.h+0.65,z);scene.add(r);});
  });
  [WF.x0 - 2, WF.x1 + 2].forEach(x => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.34, d + 4), parapetMat);
    r.position.set(x, WF.h + 0.65, cz);
    scene.add(r);
  });

  // 屋顶灯杆
  const poleMat2 = new THREE.MeshLambertMaterial({ color: 0xc8ccca });
  const lampHeadMat = new THREE.MeshBasicMaterial({ color: 0xfff4d0 });
  [-46, -18, 10, 38, 66, 78].forEach(z => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 11, 6), poleMat2);
    pole.position.set(WF.x1 - 2, WF.h + 5.8, z);
    scene.add(pole);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.2, 0.2), poleMat2);
    bar.position.set(WF.x1 - 2, WF.h + 11.2, z);
    scene.add(bar);
    [-1.0, 1.0].forEach(dx => {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.25), lampHeadMat);
      lamp.position.set(WF.x1 - 2 + dx, WF.h + 11.4, z);
      scene.add(lamp);
    });
  });

  // 南侧上屋顶楼梯：连续细踏步，顶部与屋顶活动场地齐平。
  const stairGroup = new THREE.Group(); stairGroup.name = '风雨操场南端上屋顶楼梯'; scene.add(stairGroup);
  const stairMat = new THREE.MeshLambertMaterial({ color: 0xd6d1c4 });
  const stairTop = WF.h + 0.52, stairRun = 0.3, stairCount = 45;
  const frontZ = WF.z1 + 15.5, backZ = frontZ - stairCount * stairRun;
  for (let i = 0; i < stairCount; i++) {
    const top = (i + 1) * stairTop / stairCount;
    campusBox(stairGroup, '上屋顶细踏步', cx, top / 2, frontZ - (i + 0.5) * stairRun,
      6, top, stairRun, stairMat);
  }
  [-3.05, 3.05].forEach(dx => {
    campusBeam(stairGroup, '上屋顶楼梯斜扶手', [cx + dx, 1.0, frontZ],
      [cx + dx, stairTop + 0.9, backZ], 0.065, poleMat2);
    for (let i = 0; i <= 9; i++) {
      const y = stairTop * i / 9;
      campusBox(stairGroup, '', cx + dx, y + 0.45, frontZ + (backZ - frontZ) * i / 9,
        0.05, 0.9, 0.05, poleMat2);
    }
  });
  batchStaticBoxes(stairGroup);

  // 底层室内灯光
  const indoorLightMat = new THREE.MeshBasicMaterial({ color: 0xfff2cf });
  [-30, -10, 10, 30].forEach(z => {
    const l = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 3.5), indoorLightMat);
    l.position.set(cx, WF.h - 0.3, z);
    scene.add(l);
  });
  [-20, 20].forEach(z => {
    const pl = new THREE.PointLight(0xffeccb, 0.85, 60, 1.5);
    pl.position.set(cx, 6.5, z);
    scene.add(pl);
  });

  // 风雨操场标识与横幅（朝东）
  const wfTex = makeTex(512, 128, (g, cw, ch) => {
    g.fillStyle = '#1f4f78';
    g.fillRect(0, 0, cw, ch);
    g.fillStyle = '#f2f8ff';
    g.font = 'bold 72px "Microsoft YaHei","PingFang SC",sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('风雨操场', cw / 2, ch / 2 + 4);
  });
  const wfSign = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 1.5),
    new THREE.MeshLambertMaterial({ map: wfTex })
  );
  wfSign.position.set(WF.x1 + 0.7, WF.h - 1.0, -18);
  wfSign.rotation.y = Math.PI / 2;
  scene.add(wfSign);
  const wfBannerTex = makeTex(1024, 128, (g, cw, ch) => {
    g.fillStyle = '#b5231c';
    g.fillRect(0, 0, cw, ch);
    g.fillStyle = '#ffe6a6';
    g.font = 'bold 72px "Microsoft YaHei","PingFang SC",sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('阳光体育  健康成长', cw / 2, ch / 2 + 4);
  });
  const wfBanner = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 1.6),
    new THREE.MeshLambertMaterial({ map: wfBannerTex })
  );
  wfBanner.position.set(WF.x1 + 0.7, 5.2, 14);
  wfBanner.rotation.y = Math.PI / 2;
  scene.add(wfBanner);
}
