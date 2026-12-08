from pathlib import Path
import json, re, shutil
from PIL import Image
root=Path(__file__).resolve().parents[1]; project=root/'vork-campus'; stats={}
photo_report=json.loads((root/'photo-review/report.json').read_text(encoding='utf8'))
photo_count=photo_report['reviewedFiles']; reference_count=photo_report['referenceFolderFiles']; unique_count=photo_report['uniqueImages']
for key in ['bridge','lake','field','senior']:
    image=project/f'renders/{key}-final.png'
    assert image.stat().st_mtime >= (project/'full/campus.glb').stat().st_mtime,'Native render is stale: '+key
    timing=json.loads(Path(str(image)+'.timings.json').read_text(encoding='utf8'))
    meta=json.loads(Path(str(image)+'.meta.json').read_text(encoding='utf8'))
    assert not meta['warnings'] and timing['invalid_pixel_count']==0,key
    assert Image.open(image).size==tuple(timing['resolution'])
    stats[key]={'device':timing['device'],'resolution':timing['resolution'],'samples':timing['render_settings']['samples'],'seconds':timing['wall_ms']/1000,'denoise':False,'warnings':[],'invalidPixels':0}
    shutil.copy2(root/f'.scene-review/full-photo-audit/appearance/all-{key}.png',project/f'review/all-{key}.png')
text=(project/'index.html').read_text(encoding='utf8')
text=re.sub(r'/\*RENDER_STATS_START\*/.*?/\*RENDER_STATS_END\*/','/*RENDER_STATS_START*/'+json.dumps(stats,ensure_ascii=False)+'/*RENDER_STATS_END*/',text,flags=re.S)
text=re.sub(r'<aside>.*?<p id="renderInfo">',f'<aside>已补高三首层柱廊、横纵梁、铺地及上阶左转通路，并保留之前的建筑与园林修正。建筑实拍仍存在待校准差异。<a href="../senior-review/index.html">高三首层三图对照</a> · <a href="../photo-review/index.html">查看全部 {photo_count} 份逐张对照</a><p id="renderInfo">',text,flags=re.S)
(project/'index.html').write_text(text,encoding='utf8')
checks=json.loads((root/'.scene-review/full-photo-audit/checks/results.json').read_text(encoding='utf8'))
assert checks['allPassed']
report={'phase':'Senior ground-floor colonnade and all-photo comparison refresh','allPhotoFilesReviewed':photo_count,'photoConsistencyApproved':False,'architectureChanged':True,'botanicalEnvelopePreserved':True,'checks':checks,'nativeRenders':stats,'export':json.loads((project/'full/export-report.json').read_text(encoding='utf8'))}
(project/'review/photo-stage-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
(project/'review/本轮照片修正记录.md').write_text(f'''# 照片复核与本轮修正

已逐张查看 references 的 {reference_count} 份文件，以及根目录两张全景与卫星图，共 {photo_count} 份、{unique_count} 张独立图像。
每份有候选机位、真实 WebGL 截图、并排/半透明/轮廓叠图和未解决差异。尚未有整张照片通过固定建筑基本一致验收。

本轮包括：高二南楼保持教室进深、上层窄桥与后栏、连续护栏、两公告栏、办公室四格窗与右侧门、西侧蓝瓦披檐；北楼五层真实门窗和教室；高一梯塔与平台矮房窗距、十二层白高楼；校史馆园路、地球雕塑与剑叶植物；高三连接平台压顶接缝。叶簇仅改变冠体显示，沿用原植物碰撞包络；地面不生成叶片。

最新高三首层改为连续灰白方柱与横纵梁支撑的柱廊，地面与入口平台同高，允许上阶后左转。保留中央内院通路，缩短红色雨棚进深，重新排布蓝色门牌所在窗厅首层以上立面；增加长条灯、监控与参考展架。三图对应方向截图和修改前后滑动对照见 senior-review/index.html。柱距、机位与部分细部仍是根据照片估计，未通过整图基本一致验收。

本轮图像已经重新导出并用 Vork 实际路径追踪渲染。浏览器微表面着色、天空及水面反射在离线渲染中按物理材质/天空/光线反射近似，二者不保证逐像素相同。人物和植物仍有建模简化，采样阴影仍有噪点。

最新修改前完整备份：backups/2026-11-17_优化前_03。初始画质原版：backups/2026-11-17_优化前_01。
''',encoding='utf8')
print(json.dumps({'renders':4,'warnings':0,'photoApproved':False},ensure_ascii=False))
