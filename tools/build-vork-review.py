"""Assemble verified comparison artifacts, without warping or retouching any render."""
from pathlib import Path
import json
import re
import shutil
from PIL import Image, ImageDraw, ImageFont

root=Path(__file__).resolve().parents[1]
source=root/'.scene-review/vork-upgrade'
project=root/'vork-campus'
review=project/'review'
review.mkdir(exist_ok=True)
views={'lake':'高二内湖','bridge':'高二入口天桥','field':'操场与礼台','senior':'高三楼外观'}
stats={}
for key in views:
    for kind in ['original','all']:
        shutil.copy2(source/f'{kind}-{key}.png',review/f'{kind}-{key}.png')
    image=project/f'renders/{key}-final.png'
    meta=json.loads(Path(str(image)+'.meta.json').read_text(encoding='utf-8'))
    timing=json.loads(Path(str(image)+'.timings.json').read_text(encoding='utf-8'))
    assert not meta['warnings'],(key,meta['warnings'])
    assert timing['invalid_pixel_count']==0,key
    assert Image.open(image).size==tuple(timing['resolution']),key
    stats[key]={'device':timing['device'],'resolution':timing['resolution'],
                'samples':timing['render_settings']['samples'],'seconds':timing['wall_ms']/1000,
                'denoise':timing['render_settings']['denoise'],'warnings':meta['warnings'],'invalidPixels':0}

geometry=json.loads((source/'geometry-check.json').read_text(encoding='utf-8'))
browser=json.loads((source/'browser-check.json').read_text(encoding='utf-8'))
walking=json.loads((root/'.scene-review/first-person-tests.json').read_text(encoding='utf-8'))
assert all(r['pass'] for r in walking['results'])
assert not browser['errors']
for name,marker in [('entry-bridge','ENTRY_BRIDGE'),('inner-court','INNER_COURT'),('render-batches','OPTIMIZATION'),('door-corrected','TERRACE_DOOR')]:
    text=(source/f'check-{name}.log').read_text(encoding='utf-8-sig')
    assert marker in text and 'AssertionError' not in text,name

font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',21)
small=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',16)
sheet=Image.new('RGB',(1536,870),'#edf1ee')
draw=ImageDraw.Draw(sheet)
for col,title in enumerate(['原版网页','优化网页','Vork 路径追踪']):
    draw.text((col*512+12,12),title,font=font,fill='#20382d')
for row,key in enumerate(['lake','bridge']):
    y=56+row*382
    files=[review/f'original-{key}.png',review/f'all-{key}.png',project/f'renders/{key}-final.png']
    for col,file in enumerate(files):
        image=Image.open(file).convert('RGB').resize((500,333),Image.Resampling.LANCZOS)
        sheet.paste(image,(col*512+6,y))
    draw.text((12,y+337),views[key]+' · 同一相机位置与视角',font=small,fill='#425d4c')
draw.text((12,827),'本图比较画质；没有用图像变形对齐建筑，也不代表所有实拍照片已通过验收。',font=small,fill='#425d4c')
sheet.save(review/'同机位画质对照.png')

html=(project/'index.html').read_text(encoding='utf-8')
html=re.sub(r'/\*RENDER_STATS_START\*/.*?/\*RENDER_STATS_END\*/',
            '/*RENDER_STATS_START*/'+json.dumps(stats,ensure_ascii=False)+'/*RENDER_STATS_END*/',html,flags=re.S)
(project/'index.html').write_text(html,encoding='utf-8')
report={'scope':'Material, lighting, water-reflection upgrade promoted after pilot inspection',
        'photoConsistencyApproved':False,'geometry':geometry,'browser':browser,
        'walkingScenariosPassed':len(walking['results']),'nativeRenders':stats,
        'export':json.loads((project/'full/export-report.json').read_text(encoding='utf-8'))}
(review/'upgrade-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
lines=['# 画质优化验收记录','','原版备份：`../backups/2026-11-17_优化前_01/`（相对项目根目录）。',
       '',f"- 核对 {geometry['logicalMeshesCompared']} 个逻辑网格：顶点、索引、纹理坐标、世界位置与实例变换不变。",
       f"- 应用 {geometry['appearance']['materials']} 个材质配置，平滑 {geometry['appearance']['smoothedCanopies']} 个植被网格的表面法线。",
       f"- 全场 {len(walking['results'])} 项行走检查通过；入口天桥 1472 条护栏射线、内院楼梯与合批检查通过。",
       '- 实际浏览器检查原版切换、保持相机、鼠标锁定、Shift 行走和 Esc 返回；未记录脚本或着色器错误。',
       '- 旧天台门检查从护网外侧起步，在原版和新版均失败；起点改至门内走廊。门洞往返与“仅封堵门洞即断路”的拓扑检查通过，未改动建筑。',
       '- 查看四个网页机位和四个 Vork 输出后，接受材质与光照推广。噪点、简化植物与未完成的建筑实拍校准仍是限制。',
       '', '| Vork 机位 | 分辨率 | 采样 | 本机耗时 | 警告/无效像素 |','|---|---|---:|---:|---|']
for key,r in stats.items():
    lines.append(f"| {views[key]} | {'×'.join(map(str,r['resolution']))} | {r['samples']} | {r['seconds']:.1f} 秒 | 0 / 0 |")
lines+=['','Vork 使用 RTX 3050 4GB、Vulkan、std/path、关闭降噪；耗时属于本次实测，不能视为实时帧率。',
        '导出保留细线为实体，天空/太阳及反射由 Vork 渲染；浏览器雾化和离线光照不保证一致。',
        '本轮不更改 reference-audit 的逐张照片验收状态。']
(review/'验收记录.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
audit_path=root/'.scene-review/reference-audit/review-state.json'
if audit_path.exists():
    audit=json.loads(audit_path.read_text(encoding='utf-8-sig'))
    audit['appearanceUpgrade']={'date':'2026-11-17','mode':'all','geometryUnchanged':True,
                              'photoApproved':False,'report':'../../vork-campus/review/upgrade-report.json',
                              'note':'此前截图为旧画质，逐张几何复核仍未通过；需要时重截，不能视为照片一致性完成。'}
    audit_path.write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'views':stats,'geometryMeshes':geometry['logicalMeshesCompared'],'walkingPassed':len(walking['results'])},ensure_ascii=False))
