"""Publish the complete, honest photo/camera register and unwarped comparison views."""
from pathlib import Path
import hashlib, json, html, shutil
from PIL import Image, ImageOps, ImageDraw, ImageFont
import cv2
import numpy as np

root=Path(__file__).resolve().parents[1]
work=root/'.scene-review/full-photo-audit'
out=root/'photo-review'; out.mkdir(exist_ok=True)
register=[]
def append_group(group):
    folder=work/group
    for item in json.loads((folder/'summary.json').read_text(encoding='utf8')):
        config=Path(item['config'])
        if len(config.parts)==1: config=folder/config
        elif not config.is_absolute(): config=root/config
        ref=root/item['photo']
        if not ref.exists(): ref=root/'references'/item['photo']
        register.append(dict(item,id=len(register)+1,group=group,config=config.relative_to(root).as_posix(),reference=ref.relative_to(root).as_posix()))
for group in ['other','bridge','east']:
    append_group(group)
# Keep the original 31 photo identifiers stable; append new references afterwards.
register.append(dict(id=len(register)+1,photo='高二楼实际俯视轮廓.png',group='satellite',config='.scene-review/full-photo-audit/satellite/satellite.json',reference='references/高二楼实际俯视轮廓.png',status='needs_revision',changes=['南楼西端消除多余鼓出；收窄院湖时保留教室本体进深','修正局部平面过渡折叠，保留23.68米主桥间距'],remaining=['北楼檐线、东端圆头轮廓仍有明显投影偏差，未达到基本一致']))
assert len(register)==31,'The existing photo identifiers must not be reordered.'
append_group('senior')
assert len({r['reference'] for r in register})==len(register)
reviewed_count=len(register)
reference_count=sum(r['reference'].startswith('references/') for r in register)
root_count=reviewed_count-reference_count
(out/'register.json').write_text(json.dumps(register,ensure_ascii=False,indent=2),encoding='utf8')
if not (out/'capture-run.json').exists(): raise SystemExit('Register prepared; run capture-photo-audit.cjs next.')
run=json.loads((out/'capture-run.json').read_text(encoding='utf8'))
sha=hashlib.sha256((root/'dist/campus.js').read_bytes()).hexdigest()
assert run['sourceSha256']==sha,'Captures are stale; recapture the current scene.'
assert run['files']==reviewed_count,'Capture register is incomplete; capture every registered photograph.'
assert not run['errors'],run['errors']
font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',16)
sheet=Image.new('RGB',(1248,((reviewed_count+3)//4)*240),'#edf1ee');draw=ImageDraw.Draw(sheet)
for r in register:
    stem=f"{r['id']:02d}"; scene=Image.open(out/f'{stem}-scene.png').convert('RGB')
    reference=Image.open(root/r['reference']).convert('RGB')
    r['sha256']=hashlib.sha256((root/r['reference']).read_bytes()).hexdigest()
    r['scene']=f'{stem}-scene.png';r['referenceImage']=f'{stem}-reference.jpg'
    # Preserve aspect ratio. A narrow letterbox is preferable to a dishonest image warp.
    reference=ImageOps.pad(reference,scene.size,method=Image.Resampling.LANCZOS,color='#e6e9e4')
    reference.save(out/r['referenceImage'],quality=93)
    Image.blend(reference,scene,.5).save(out/f'{stem}-overlay.jpg',quality=93)
    a=cv2.Canny(np.array(reference),85,180)>0;b=cv2.Canny(np.array(scene),85,180)>0
    edges=np.zeros((scene.height,scene.width,3),np.uint8)+25
    edges[a]=[70,210,230];edges[b]=[235,105,160];edges[a&b]=[240,240,220]
    Image.fromarray(edges).save(out/f'{stem}-edges.png')
    cap=json.loads((out/f'{stem}-capture.json').read_text(encoding='utf8'))
    r['camera']=cap;r['status']='needs_revision'
    r['screenshotNote']='当前场景统一重截，版本 '+sha
    if cap['anchors']:
        error=[a['error']/cap['scale'] for a in cap['anchors']]
        r['anchorError']={'mean':sum(error)/len(error),'max':max(error),'count':len(error),'unit':'config pixels; camera registration, not photo similarity'}
    col=(r['id']-1)%4;row=(r['id']-1)//4;x=col*312;y=row*240
    pair=Image.new('RGB',(304,200),'#dce4dc')
    pair.paste(ImageOps.contain(reference,(152,200)),(0,0));pair.paste(ImageOps.contain(scene,(152,200)),(152,0))
    sheet.paste(pair,(x+4,y));draw.text((x+5,y+202),f"{stem} {r['photo'][:14]}",font=font,fill='#253c30');draw.text((x+5,y+222),'参考 / 当前 · 待校准',font=font,fill='#9b5b26')
sheet.save(out/'全部照片联系图.jpg',quality=94)
report={'reviewedFiles':reviewed_count,'referenceFolderFiles':reference_count,'rootPhotos':root_count,'uniqueImages':len({r['sha256'] for r in register}),'approvedFiles':0,'sourceSha256':sha,'criterion':'固定建筑轮廓、层数、位置及可见细节；不把人物、光照、临时展陈、树冠季节及播放图标当成建筑误差','canopyPolicy':'按用户确认保留连续蓝色首层雨棚','photos':register}
(out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
data=json.dumps(register,ensure_ascii=False).replace('</','<\\/')
page='''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>校园逐张照片对照</title>
<style>*{box-sizing:border-box}body{margin:0;background:#edf1ee;color:#20382d;font:15px/1.7 "Microsoft YaHei",sans-serif}main{max-width:1600px;margin:auto;padding:24px}h1{margin:0;font-size:26px}p{color:#52675b}nav{display:flex;gap:12px;flex-wrap:wrap;margin:16px 0}button,select,a{font:inherit;padding:8px 12px;border:1px solid #c5d3c7;border-radius:7px;background:white;color:#28523b;text-decoration:none}select{max-width:100%}.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}figure{margin:0;background:white;border:1px solid #cbd6cd;border-radius:8px;overflow:hidden}figcaption{padding:8px 12px;font-weight:bold}img{display:block;width:100%;height:62vh;object-fit:contain;background:#dce3dc}#compare img{height:75vh}aside{background:white;margin-top:16px;padding:16px;border-radius:8px}.tag{color:#965b26}ul{padding-left:22px}summary{cursor:pointer}input{width:220px}@media(max-width:800px){.pair{grid-template-columns:1fr}img{height:45vh}main{padding:12px}}</style>
<main><h1>校园逐张照片对照</h1><p>REVIEWED_COUNT 份照片已重新查看并记录机位候选。当前还没有整张照片通过“固定建筑基本一致”验收；本页保留差异，便于继续逐项修正。</p>
<nav><select id="photo" aria-label="参考照片"></select><a href="../校园运动场场景还原.html">打开校园</a><a href="../senior-review/index.html">高三首层修改前后</a><a href="../vork-campus/index.html">查看 Vork 画质</a><a href="../backups/2026-11-17_优化前_05/校园运动场场景还原.html">本轮修改前备份</a></nav>
<nav><button data-mode="pair">并排查看</button><button data-mode="overlay">半透明叠加</button><button data-mode="edges">轮廓叠加</button><span class="tag">待校准，尚未通过</span></nav>
<div class="pair" id="pair"><figure><figcaption>参考照片</figcaption><img id="reference" alt="原始参考照片"></figure><figure><figcaption>本轮场景 · 真实 WebGL 截图</figcaption><img id="scene" alt="当前建模场景截图"></figure></div>
<figure id="compare" hidden><figcaption id="compareLabel"></figcaption><img id="comparison" alt="照片与场景叠加"></figure>
<aside><b id="name"></b><p id="accuracy"></p><div id="changes"></div><div id="remaining"></div><details><summary>机位记录与核对说明</summary><p id="camera"></p><p>截图使用保存的三维相机位置、视场和裁切中心。只做等比例缩放，不对渲染图进行透视拉伸。轮廓叠图中青色为照片、粉色为场景；光照、植物、人物和未校准机位都会产生差异，因此它不是结构相似度评分。不同年份照片的蓝雨棚按已确认方案保留。</p></details></aside></main>
<script>const records=DATA;const select=document.getElementById('photo');for(const r of records){const o=document.createElement('option');o.value=r.id;o.textContent=String(r.id).padStart(2,'0')+' · '+r.photo;select.append(o)}let mode='pair';function list(label,items){const div=document.createElement('div');const b=document.createElement('b');b.textContent=label;div.append(b);const ul=document.createElement('ul');for(const text of items){const li=document.createElement('li');li.textContent=text;ul.append(li)}div.append(ul);return div}function show(){const r=records.find(r=>r.id===Number(select.value));const s=String(r.id).padStart(2,'0');document.getElementById('reference').src=r.referenceImage;document.getElementById('scene').src=r.scene;document.getElementById('name').textContent=r.photo;document.getElementById('accuracy').textContent=r.cameraAccuracy||'机位及建筑比例仍需继续校准；不能据此宣称同像素一致。';for(const [id,title,items]of[['changes','本轮已改',r.changes||[]],['remaining','仍有差异',r.remaining?.length?r.remaining:['相机裁切、建筑投影比例及细部尚未达到整图验收要求。']]])document.getElementById(id).replaceChildren(list(title,items));document.getElementById('camera').textContent='相机：'+r.camera.eye.map(n=>n.toFixed(2)).join('，')+'；视场 '+r.camera.fov.toFixed(2)+'°。'+(r.anchorError?'人工特征点投影平均偏差 '+r.anchorError.mean.toFixed(1)+' 像素（配置分辨率），不是整图相似度。':'此机位尚未完成量化特征点配准。');document.getElementById('pair').hidden=mode!=='pair';document.getElementById('compare').hidden=mode==='pair';document.getElementById('comparison').src=s+(mode==='edges'?'-edges.png':'-overlay.jpg');document.getElementById('compareLabel').textContent=mode==='edges'?'轮廓叠加 · 青色照片 / 粉色场景':'照片与场景各 50% 叠加';history.replaceState(null,'','#'+r.id)}select.addEventListener('change',show);for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{mode=b.dataset.mode;show()};if(Number(location.hash.slice(1))>=1&&Number(location.hash.slice(1))<=31)select.value=location.hash.slice(1);show();</script></html>'''.replace('DATA',data)
page=page.replace('<style>*','<style>[hidden]{display:none!important}*').replace('REVIEWED_COUNT',str(reviewed_count))
page=page.replace('<=31)select.value','<=records.length)select.value')
(out/'index.html').write_text(page,encoding='utf8')
state_path=root/'.scene-review/reference-audit/review-state.json'
state=json.loads(state_path.read_text(encoding='utf-8-sig'))
for p in state['photos']:
    match=next(r for r in register if r['photo']==p['file'])
    p.update(status='needs_revision',latestComparison=f"../../../photo-review/index.html#{match['id']}",reviewed=True)
state['fullPhotoReview']={'reviewedFiles':reviewed_count,'referenceFiles':reference_count,'approvedFiles':0,'report':'../../../photo-review/report.json','sourceSha256':sha}
state['approvedFiles']=0;state['gate']='needs_revision';state['nextPhotoAllowed']=False
state_path.write_text(json.dumps(state,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps({'reviewedFiles':reviewed_count,'referenceFolderFiles':reference_count,'uniqueImages':report['uniqueImages'],'approvedFiles':0,'output':str(out/'index.html')},ensure_ascii=False))
