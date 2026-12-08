/* ---------- 两个照片机位 ---------- */
{
  const btnA = document.getElementById('viewA');
  const btnB = document.getElementById('viewB');
  if (btnA) btnA.addEventListener('click', () => setView(42, 18, 42, -18, 4, -78));
  if (btnB) btnB.addEventListener('click', () => setView(0, 36, -90, -10, 2, 30));
  if (location.hash === '#b') setView(0, 36, -90, -10, 2, 30);
  const btnC = document.getElementById('viewC');
  if (btnC) btnC.addEventListener('click', () => setView(12, 38, 50, 0, 8, 132));
  if (location.hash === '#c') setView(12, 38, 50, 0, 8, 132);
  const btnD = document.getElementById('viewD');
  if (btnD) btnD.addEventListener('click', () => setView(30, 24, 30, 0, 10, -110));
  if (location.hash === '#d') setView(30, 24, 30, 0, 10, -110);
  const btnJuniorPlatform=document.getElementById('viewJuniorPlatform');
  function juniorPlatformPlan(){setView(23,140,-99.99,23,0,-100);}
  if(btnJuniorPlatform)btnJuniorPlatform.addEventListener('click',juniorPlatformPlan);
  if(location.hash==='#junior-platform')juniorPlatformPlan();
  const btnJuniorFront=document.getElementById('viewJuniorPlatformFront');
  function juniorPlatformFront(){setView(32,2.0,-42,30,11,-119);}
  if(btnJuniorFront)btnJuniorFront.addEventListener('click',juniorPlatformFront);
  if(location.hash==='#junior-platform-front')juniorPlatformFront();
  const btnJuniorPhoto=document.getElementById('viewJuniorPhoto');
  function juniorPhotoView(){setView(-46,23,-66,-35,3,-119);}
  if(btnJuniorPhoto)btnJuniorPhoto.addEventListener('click',juniorPhotoView);
  if(location.hash==='#junior-photo')juniorPhotoView();
  const btnE = document.getElementById('viewE');
  if (btnE) btnE.addEventListener('click', () => setView(-5, 22, 35, -80, 6, 0));
  if (location.hash === '#e') setView(-5, 22, 35, -80, 6, 0);
  const btnS = document.getElementById('viewS');
  if (btnS) btnS.addEventListener('click', () => setView(8, 12, 6, 58, 4, 0));
  if (location.hash === '#s') setView(8, 12, 6, 58, 4, 0);
  const btnN = document.getElementById('viewN');
  if (btnN) btnN.addEventListener('click', () => setView(-55, 12, -75, 55, 6, 25));
  if (location.hash === '#n') setView(-55, 12, -75, 55, 6, 25);
  const btnDetail = document.getElementById('viewDetail');
  if (btnDetail) btnDetail.addEventListener('click', () => setView(4, 38, -24, 60, 3, 8));
  if (location.hash === '#detail') setView(4, 38, -24, 60, 3, 8);
  const btnHills = document.getElementById('viewHills');
  if (btnHills) btnHills.addEventListener('click', () => setView(-100, 135, -140, 60, 5, 25));
  if (location.hash === '#hills') setView(-100, 135, -140, 60, 5, 25);
  const btnNE = document.getElementById('viewNE');
  if (btnNE) btnNE.addEventListener('click', () => setView(102, 166, -198, -15, 6, 15));
  if (location.hash === '#ne') setView(102, 166, -198, -15, 6, 15);
  const btnInterior = document.getElementById('viewInterior');
  if (btnInterior) btnInterior.addEventListener('click', () => setView(-57, 2.8, -38, -84, 3.6, 30));
  if (location.hash === '#interior') setView(-57, 2.8, -38, -84, 3.6, 30);
  const btnLink = document.getElementById('viewLink');
  if (btnLink) btnLink.addEventListener('click', () => setView(-5, 32, 62, -49, 5, 105));
  if (location.hash === '#link') setView(-5, 32, 62, -49, 5, 105);
  const btnScreenPlan=document.getElementById('viewScreenPlan');
  if(btnScreenPlan)btnScreenPlan.addEventListener('click',()=>{const p=seniorWorldPoint(SENIOR_FORECOURT_FEATURES.originX,0,SENIOR_FORECOURT_FEATURES.originZ);setView(p.x-5,38,p.z+0.01,p.x-5,0,p.z);});
  if(location.hash==='#screen-plan'){const p=seniorWorldPoint(SENIOR_FORECOURT_FEATURES.originX,0,SENIOR_FORECOURT_FEATURES.originZ);setView(p.x-5,38,p.z+0.01,p.x-5,0,p.z);}
  const btnMuseum=document.getElementById('viewMuseum');
  function museumView(){const p=seniorWorldPoint(9,2.8,-27.2),t=seniorWorldPoint(26,2.9,-24.8);setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  if(btnMuseum)btnMuseum.addEventListener('click',museumView);
  if(location.hash==='#museum')museumView();
  const btnScreen=document.getElementById('viewScreen');
  if(btnScreen)btnScreen.addEventListener('click',()=>{const p=seniorWorldPoint(SENIOR_FORECOURT_FEATURES.originX,0,SENIOR_FORECOURT_FEATURES.originZ);setView(p.x-24,3.0,p.z-3, p.x,2.8,p.z-3);});
  if(location.hash==='#screen'){const p=seniorWorldPoint(SENIOR_FORECOURT_FEATURES.originX,0,SENIOR_FORECOURT_FEATURES.originZ);setView(p.x-24,3.0,p.z-3, p.x,2.8,p.z-3);}
  const btnEntrySteps = document.getElementById('viewEntrySteps');
  if (btnEntrySteps) btnEntrySteps.addEventListener('click', () => setView(-47, 16, 60, -20, 2, 99));
  if (location.hash === '#entry-steps') setView(-47, 16, 60, -20, 2, 99);
  const btnEntryPhoto=document.getElementById('viewEntryPhoto');
  function entryPhotoView(){const p=seniorWorldPoint(-18,4.6,-40),t=seniorWorldPoint(-18,6.6,-9);setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  if(btnEntryPhoto)btnEntryPhoto.addEventListener('click',entryPhotoView);
  if(location.hash==='#entry-photo')entryPhotoView();
  function seniorColonnadeView(){const p=seniorWorldPoint(-15.5,3.65,-5.8),t=seniorWorldPoint(25,3.45,-11.5);camera.fov=55;camera.updateProjectionMatrix();setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  const btnColonnade=document.getElementById('viewSeniorColonnade');
  if(btnColonnade)btnColonnade.addEventListener('click',seniorColonnadeView);
  if(location.hash==='#senior-colonnade')seniorColonnadeView();
  function seniorHallView(){const p=seniorWorldPoint(-18.0,3.55,-2.6),t=seniorWorldPoint(-18.0,3.50,-18.5);camera.fov=56;camera.updateProjectionMatrix();setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  const btnSeniorHall=document.getElementById('viewSeniorHall');
  if(btnSeniorHall)btnSeniorHall.addEventListener('click',seniorHallView);
  if(location.hash==='#senior-hall')seniorHallView();
  function infirmaryView(){const p=seniorWorldPoint(31.5,3.58,-5.8),t=seniorWorldPoint(42.85,3.40,-7.8);camera.fov=58;camera.updateProjectionMatrix();setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  const btnInfirmary=document.getElementById('viewInfirmary');
  if(btnInfirmary)btnInfirmary.addEventListener('click',infirmaryView);
  if(location.hash==='#infirmary')infirmaryView();
  function infirmaryGardenView(){const y=SENIOR_ENTRY.landingY+1.64,p=seniorWorldPoint(33.2,y,1.6),t=seniorWorldPoint(45.5,y-.04,4.8);camera.fov=58;camera.updateProjectionMatrix();setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  const btnInfirmaryGarden=document.getElementById('viewInfirmaryGarden');
  if(btnInfirmaryGarden)btnInfirmaryGarden.addEventListener('click',infirmaryGardenView);
  if(location.hash==='#infirmary-garden')infirmaryGardenView();
  function secondRowHallView(){const y=SENIOR_ENTRY.landingY+1.52,p=seniorWorldPoint(-17.5,y,26.3),t=seniorWorldPoint(35.0,y-.06,26.3);camera.fov=58;camera.updateProjectionMatrix();setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  const btnSecondRowHall=document.getElementById('viewSecondRowHall');
  if(btnSecondRowHall)btnSecondRowHall.addEventListener('click',secondRowHallView);
  if(location.hash==='#second-row-hall')secondRowHallView();
  function seniorBridgeView(){const y=SENIOR_ENTRY.landingY+1.62,p=seniorWorldPoint(-18.0,y,-14.0),t=seniorWorldPoint(-19.5,y-.06,16.5);camera.fov=60;camera.updateProjectionMatrix();setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  const btnSeniorBridge=document.getElementById('viewSeniorBridge');
  if(btnSeniorBridge)btnSeniorBridge.addEventListener('click',seniorBridgeView);
  if(location.hash==='#senior-bridge')seniorBridgeView();
  const btnGinkgo = document.getElementById('viewGinkgo');
  if(btnGinkgo)btnGinkgo.addEventListener('click',()=>{const p=seniorWorldPoint(48,70,10.5),t=seniorWorldPoint(0,7,10.5);setView(p.x,p.y,p.z,t.x,t.y,t.z);});
  if(location.hash==='#ginkgo'){const p=seniorWorldPoint(48,70,19),t=seniorWorldPoint(0,7,19);setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  const btnEastEnd=document.getElementById('viewEastEnd');
  if(btnEastEnd)btnEastEnd.addEventListener('click',()=>{const p=seniorWorldPoint(20,24,2.5),t=seniorWorldPoint(51,13,10.35);setView(p.x,p.y,p.z,t.x,t.y,t.z);});
  if(location.hash==='#east-end'){const p=seniorWorldPoint(20,24,10.5),t=seniorWorldPoint(51,13,19.1);setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  const btnGallery = document.getElementById('viewGallery');
  if(btnGallery)btnGallery.addEventListener('click',()=>{const p=seniorWorldPoint(30,19.8,10.5),t=seniorWorldPoint(-48,10,10.5);setView(p.x,p.y,p.z,t.x,t.y,t.z);});
  if(location.hash==='#gallery'){const p=seniorWorldPoint(30,19.8,19),t=seniorWorldPoint(-48,10,19);setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  const btnSeniorRows = document.getElementById('viewSeniorRows');
  if (btnSeniorRows) btnSeniorRows.addEventListener('click', () => setView(-106, 124, 17, 7, 14, 154));
  if (location.hash === '#senior-rows') setView(-106, 124, 17, 7, 14, 154);
  const btnForecourt = document.getElementById('viewForecourt');
  if (btnForecourt) btnForecourt.addEventListener('click', () => setView(-64, 144, 20, 12, 4, 126));
  if (location.hash === '#forecourt') setView(-64, 144, 20, 12, 4, 126);
  const btnLake = document.getElementById('viewLake');
  const btnEastPhoto=document.getElementById('viewEastPhoto');
  function eastPhotoView(){setView(18,2.4,51,89,12,60);}
  if(btnEastPhoto)btnEastPhoto.addEventListener('click',eastPhotoView);
  if(location.hash==='#east-photo')eastPhotoView();
  const btnEastOpen=document.getElementById('viewEastOpen');
  function eastOpenView(){const a=eastCourtPlanPoint(87,55),b=eastCourtPlanPoint(104,52.2);setView(a[0],5.4,a[1],b[0],11.8,b[1]);}
  if(btnEastOpen)btnEastOpen.addEventListener('click',eastOpenView);
  if(location.hash==='#east-open-link')eastOpenView();
  const btnEastPlan=document.getElementById('viewEastPlan');
  function eastPlanView(){setView(98,100,60.01,98,0,60);}
  if(btnEastPlan)btnEastPlan.addEventListener('click',eastPlanView);
  if(location.hash==='#east-plan')eastPlanView();
  const btnTerrace=document.getElementById('viewEastTerrace');
  function terraceView(){const a=eastCourtPlanPoint(91,65),b=eastCourtPlanPoint(106,67);setView(a[0],10.4,a[1],b[0],8.0,b[1]);}
  if(btnTerrace)btnTerrace.addEventListener('click',terraceView);
  if(location.hash==='#east-terrace')terraceView();
  function eastOfficeView(){const a=eastCourtPlanPoint(94,56),b=eastCourtPlanPoint(76.3,48.8);setView(a[0],9.8,a[1],b[0],8.4,b[1]);}
  const btnOffice=document.getElementById('viewEastOffice');
  if(btnOffice)btnOffice.addEventListener('click',eastOfficeView);
  if(location.hash==='#east-office')eastOfficeView();
  function eastUnderBridgeView(){const a=eastCourtPlanPoint(89,59),b=eastCourtPlanPoint(75.8,56);setView(a[0],5.25,a[1],b[0],5.10,b[1]);}
  const btnUnder=document.getElementById('viewEastUnderBridge');
  if(btnUnder)btnUnder.addEventListener('click',eastUnderBridgeView);
  if(location.hash==='#east-under-bridge')eastUnderBridgeView();
  const btnEntryBridge=document.getElementById('viewEastEntryBridge');
  function entryBridgeView(){const a=eastCourtPlanPoint(96,65),b=eastCourtPlanPoint(74.8,59.5);setView(a[0],15.8,a[1],b[0],7.6,b[1]);}
  if(btnEntryBridge)btnEntryBridge.addEventListener('click',entryBridgeView);
  if(location.hash==='#east-entry-bridge')entryBridgeView();
  function eastTerraceDoorView(){const a=eastCourtPlanPoint(76.25,50.8),b=eastCourtPlanPoint(75.9,45.2);setView(a[0],12.8,a[1],b[0],12.1,b[1]);}
  const btnTerraceDoor=document.getElementById('viewEastTerraceDoor');
  if(btnTerraceDoor)btnTerraceDoor.addEventListener('click',eastTerraceDoorView);
  if(location.hash==='#east-terrace-door')eastTerraceDoorView();
  const btnEastInner=document.getElementById('viewEastInner');
  const eastInnerViews=[[81,5.4,68,106,8.5,49],[84,5.3,72.7,105.3,8,49.5],[87,6.5,67.7,104.1,10.5,48.5],[79,5.3,72.7,106.3,9,49.5]];
  let eastInnerViewIndex=0;
  function eastInnerView(){const p=eastInnerViews[eastInnerViewIndex],a=eastCourtPlanPoint(p[0],p[2]),b=eastCourtPlanPoint(p[3],p[5]);setView(a[0],p[1],a[1],b[0],p[4],b[1]);if(btnEastInner)btnEastInner.textContent='高二内湖向东（实拍'+(eastInnerViewIndex+1)+'/4）';eastInnerViewIndex=(eastInnerViewIndex+1)%4;}
  if(btnEastInner)btnEastInner.addEventListener('click',eastInnerView);
  if(location.hash==='#east-inner')eastInnerView();
  const btnSouthAerial=document.getElementById('viewSouthAerial');
  function southAerialView(){setView(-102,90,12,44,9,91);}
  if(btnSouthAerial)btnSouthAerial.addEventListener('click',southAerialView);
  if(location.hash==='#south-aerial')southAerialView();
  if (btnLake) btnLake.addEventListener('click', () => setView(32, 66, 12, 94, 4, 61));
  if (location.hash === '#lake') setView(32, 66, 12, 94, 4, 61);
  const btnSouthGarden = document.getElementById('viewSouthGarden');
  if (btnSouthGarden) btnSouthGarden.addEventListener('click', () => setView(-45, 100, 10, 28, 7, 108));
  if (location.hash === '#south-garden') setView(-45, 100, 10, 28, 7, 108);
  const btnStageSE = document.getElementById('viewStageSE');
  if (btnStageSE) btnStageSE.addEventListener('click', () => setView(28, 2.4, -23, 52, 13, 75));
  if (location.hash === '#stage-se') setView(28, 2.4, -23, 52, 13, 75);
  const btnNorth = document.getElementById('viewNorth');
  if (btnNorth) btnNorth.addEventListener('click', () => setView(30, 135, -155, 20, 4, 45));
  if (location.hash === '#north') setView(30, 135, -155, 20, 4, 45);
  const compareCamera=/(?:\?|&)compareCamera=([^&]+)/.exec(location.search||'');
  if(compareCamera){let p=[];try{p=decodeURIComponent(compareCamera[1]).split(',').map(Number);}catch(_){}if(p.length===7&&p.every(Number.isFinite)&&p[6]>5&&p[6]<150){camera.fov=p[6];camera.updateProjectionMatrix();setView(...p.slice(0,6));}}
  const appearanceToggle=document.getElementById('appearanceToggle');
  if(appearanceToggle){
    appearanceToggle.textContent=campusAppearance.mode==='original'?'切换优化画质':'对比原版画质';
    appearanceToggle.addEventListener('click',()=>{
      const url=new URL(location.href);url.searchParams.set('appearance',campusAppearance.mode==='original'?'all':'original');
      url.searchParams.set('compareCamera',[...camera.position.toArray(),...view.target.toArray(),camera.fov].map(v=>v.toFixed(5)).join(','));location.href=url.href;
    });
  }
}
