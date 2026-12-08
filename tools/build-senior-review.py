"""Publish the three new senior-building references with honest camera comparisons."""
from pathlib import Path
from urllib.parse import quote
import hashlib
import json


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "senior-review"
VIEWS = [
    {
        "id": "front",
        "photo": "高三正门首层柱廊全景.jpg",
        "title": "正门全景 · 连续柱廊",
        "description": "核对台阶顶面、红色门廊、后方灰白方柱、主楼窗列数目与左右两翼长度。",
        "changed": [
            "对照 2.jpg 与卫星俯视图收束高三七层主楼左右长度（西端 -40.5 接三层外挑红檐，东端 +50.0 接三层连廊过渡段），正立面校准为右翼 3 列教室窗、左翼 9 列教室窗加左端田字格凹廊。",
            "将首层改为连续柱廊，校准红圆柱跨度与左右楹联（左砺志成才、右立德树人），露出檐下三维红漆梁格与彩绘旋子藻井。",
        ],
        "remaining": ["机位、门牌与雨棚的投影关系仍需对照校准。", "整张照片尚未通过固定建筑基本一致验收。"],
    },
    {
        "id": "close",
        "photo": "高三正门首层柱梁近景.jpg",
        "title": "正门近景 · 柱梁与窗厅",
        "description": "核对红圆柱后面的方柱、顶板下挂梁，以及窗厅与雨棚的相对位置。",
        "changed": [
            "补出首层柱梁网格与顶板、檐下三维红漆井字梁、彩绘旋子藻井及中央吸顶灯带。",
            "校准红圆柱对联方位、右侧「守正」立牌、红白折面窗厅金色大字、不锈钢防盗网及空调冷媒管细节。",
        ],
        "remaining": ["当前取景为相机近似，门牌、上方窗厅及雨棚的轮廓仍未逐项完成投影验收。", "人物、字幕和播放界面属于照片内容，不计入固定建筑验收。"],
    },
    {
        "id": "left",
        "photo": "高三上阶左转首层柱廊.jpg",
        "title": "上阶左转 · 首层柱廊与医务室",
        "description": "沿上楼梯后左转的方向，核对 6 对立柱、贴柱雕花书画屏、柱间连续石椅与尽头医务室门墙。",
        "changed": [
            "校准东翼柱廊为 6 对可见承重方柱，每根立柱内侧 0 间隙紧贴红木雕花格书画屏（左列 5 座青蓝水墨梅竹屏 + 远端第 6 根白柱斜靠红扫把，右列 6 座朱红梅花屏），外侧挑台补彩色地球仪。",
            "柱与柱之间以带弧腰石墩支脚的花岗岩石条长凳连续首尾相接（高度 0.37m 兼容跨步绕行），走廊尽头还原医务室双扇铝框玻璃门、墨绿地垫、四扇银框窗、蓝底红十字「医务室」门牌与左侧暗红展板。",
        ],
        "remaining": ["走廊机位、柱列透视和尽端局部尺度仍为视觉估计。", "屏风书画与悬挂祈福卡片为程序化纹理近似，临时展陈不计入固定建筑几何验收。"],
    },
]


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def url(path):
    return quote(path, safe="/.-_#")


def main():
    after_path = OUT / "after-captures.json"
    before_path = OUT / "before-captures.json"
    after = json.loads(after_path.read_text(encoding="utf-8-sig"))
    before = json.loads(before_path.read_text(encoding="utf-8-sig"))
    sha = digest(ROOT / "dist/campus.js")
    if after.get("sourceSha256") != sha:
        raise SystemExit("Current scene differs from after-captures.json; capture again before publishing.")
    for label, run in (("before", before), ("after", after)):
        if run.get("errors"):
            raise SystemExit(f"{label} captures contain browser errors: {run['errors']}")
    cameras = {item["id"]: item for item in after["captures"]}
    records = []
    for item in VIEWS:
        key = item["id"]
        required = [ROOT / "references" / item["photo"], OUT / f"{key}-before.png", OUT / f"{key}-after.png"]
        for path in required:
            if not path.is_file() or path.stat().st_size == 0:
                raise SystemExit(f"Missing comparison image: {path}")
        if key not in cameras:
            raise SystemExit(f"Missing camera for {key}")
        camera = cameras[key]
        records.append({
            **item,
            "reference": url("../references/" + item["photo"]),
            "before": f"{key}-before.png",
            "after": f"{key}-after.png",
            "referenceSha256": digest(required[0]),
            "camera": {k: camera[k] for k in ("eye", "target", "fov", "size")},
            "ratio": camera["size"][0] / camera["size"][1],
            "status": "needs_revision",
        })
    data = json.dumps({
        "sourceSha256": sha,
        "beforeSourceSha256": before.get("sourceSha256"),
        "approvedPhotos": 0,
        "photos": records,
    }, ensure_ascii=False).replace("</", "<\\/")
    entry = url("../校园运动场场景还原.html#entry-photo")
    colonnade = url("../校园运动场场景还原.html#senior-colonnade")
    native_link = ""
    native = ROOT / "vork-campus/renders/colonnade-final.png"
    native_report = OUT / "native-preview.json"
    if native.is_file() and native_report.is_file():
        preview = json.loads(native_report.read_text(encoding="utf-8"))
        if preview.get("sourceSha256") == sha and preview.get("imageSha256") == digest(native):
            native_link = '<a href="../vork-campus/renders/colonnade-final.png" target="_blank" rel="noopener">柱廊光影预览</a>'
    page = PAGE.replace("__REVIEW_DATA__", data).replace("__ENTRY_URL__", entry).replace("__COLONNADE_URL__", colonnade).replace("__NATIVE_LINK__", native_link)
    OUT.mkdir(exist_ok=True)
    (OUT / "index.html").write_text(page, encoding="utf-8")
    print(json.dumps({"page": "senior-review/index.html", "photos": len(records), "approvedPhotos": 0, "sourceSha256": sha}, ensure_ascii=False))


PAGE = r'''<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>高三楼首层 · 三张照片对照</title>
<style>
[hidden]{display:none!important}*{box-sizing:border-box}body{margin:0;background:#eef1ed;color:#24372e;font:15px/1.65 "Microsoft YaHei",sans-serif}main{max-width:1760px;margin:auto;padding:24px}h1{font-size:27px;margin:0 0 8px}p{margin:8px 0;color:#53665b}header{max-width:1120px}.status{display:inline-block;background:#fff0d9;color:#87531c;border:1px solid #ead1ab;border-radius:5px;padding:3px 9px;margin-bottom:7px}nav,.controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:16px 0}a,button,select{font:inherit;color:#26503b;border:1px solid #c3d0c5;background:#fff;border-radius:7px;padding:8px 13px;text-decoration:none}button,select{cursor:pointer}button[aria-pressed=true]{background:#2f5a43;color:white;border-color:#2f5a43}select{max-width:100%}a:hover,button:hover{border-color:#6d8f77}label{display:flex;align-items:center;gap:9px}input[type=range]{width:180px;accent-color:#3d6b50}.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}figure{margin:0;background:white;border:1px solid #cbd4ca;border-radius:9px;overflow:hidden}figcaption{padding:9px 13px;font-weight:600;display:flex;justify-content:space-between;gap:8px}.frame{position:relative;aspect-ratio:var(--ratio);background:#dce2dc;overflow:hidden}.frame img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block}.wipe{clip-path:inset(0 50% 0 0)}.wipe-rule{position:absolute;top:0;bottom:0;left:50%;width:2px;background:#fff;box-shadow:0 0 5px #25352c;pointer-events:none}.image-tag{position:absolute;bottom:12px;padding:3px 8px;background:#1e332ddc;color:white;border-radius:4px;font-size:13px;pointer-events:none}.tag-left{left:12px}.tag-right{right:12px}.overlay-figure{max-width:1250px;margin:auto}.notes{display:grid;grid-template-columns:1fr 1fr;gap:22px;background:white;padding:17px 20px;margin-top:17px;border:1px solid #d6dfd5;border-radius:9px}.notes h3{font-size:16px;margin:0 0 6px}.notes ul{padding-left:20px;margin:0}.notes li{margin:3px 0}details{margin-top:15px;border:1px solid #d6dfd5;padding:13px 17px;border-radius:8px;background:#fafbf8}summary{cursor:pointer}.camera{overflow-wrap:anywhere;font:13px/1.7 Consolas,monospace}.version{font-size:12px;color:#6b7c70;margin-top:13px}.caption-link{font-size:12px;font-weight:normal;padding:0;border:0;align-self:center}.loading-error{color:#9e3f30;font-weight:bold}@media(max-width:850px){main{padding:13px}.pair,.notes{grid-template-columns:1fr}h1{font-size:23px}nav,.controls{gap:7px}a,button,select{padding:7px 10px}.frame{max-height:70vh}input[type=range]{width:145px}}
</style>
</head>
<body>
<main>
<header>
<span class="status">结构修正 / 相机近似 · 尚未通过整张照片一致验收</span>
<h1>高三楼首层 · 三张照片对照</h1>
<p>这里保留原照片、本轮修改前和修改后三个画面。首层已从单一入口改为可左右通行的柱廊；可切换视图核对柱列、梁格和地面，继续查找差异。</p>
</header>
<nav aria-label="照片与场景入口">
<select id="photo" aria-label="选择参考照片"></select>
<a href="__ENTRY_URL__">进入高三正门</a>
<a href="__COLONNADE_URL__">进入首层左转柱廊</a>
__NATIVE_LINK__
<a href="../photo-review/index.html">全部照片对照</a>
</nav>
<div class="controls" aria-label="对照方式">
<button type="button" data-mode="pair" aria-pressed="true">照片 / 修改后</button>
<button type="button" data-mode="beforeafter" aria-pressed="false">修改前后滑动对比</button>
<button type="button" data-mode="overlay" aria-pressed="false">照片半透明叠图</button>
<label id="split-control" hidden>分界 <input id="split" type="range" min="0" max="100" value="50" aria-label="修改前后分界"><output id="split-value">50%</output></label>
<label id="opacity-control" hidden>场景透明度 <input id="opacity" type="range" min="0" max="100" value="50" aria-label="场景叠图透明度"><output id="opacity-value">50%</output></label>
</div>
<p id="description"></p>
<div class="pair" id="pair">
<figure><figcaption><span>用户原始照片</span><a class="caption-link" id="reference-link" target="_blank" rel="noopener">打开原图</a></figcaption><div class="frame"><img id="reference-image" alt="用户原始参考照片"></div></figure>
<figure><figcaption><span id="scene-label">修改后 · 实际场景截图</span><a class="caption-link" id="scene-link" target="_blank" rel="noopener">打开截图</a></figcaption><div class="frame" id="scene-frame"><img id="after-image" alt="修改后的实际三维场景"><img id="before-image" class="wipe" alt="修改前的实际三维场景" hidden><div class="wipe-rule" id="wipe-rule" hidden></div><span class="image-tag tag-left" id="before-tag" hidden>修改前</span><span class="image-tag tag-right" id="after-tag" hidden>修改后</span></div></figure>
</div>
<figure class="overlay-figure" id="overlay" hidden><figcaption>照片与修改后场景叠加 · 显示差异，未作为一致性通过结论</figcaption><div class="frame"><img id="overlay-photo" alt="叠图底层：原始照片"><img id="overlay-scene" alt="叠图上层：修改后场景" style="opacity:.5"></div></figure>
<div class="notes"><section><h3>本轮结构修正</h3><ul id="changes"></ul></section><section><h3>仍需核对的差异</h3><ul id="remaining"></ul></section></div>
<details><summary>拍摄机位与验收范围</summary><p id="camera" class="camera"></p><p>三维相机保存在截图记录中，画面按原比例显示。机位尚属近似，叠图可以显露轮廓偏差，但没有完成相机特征点配准，因此本页不提供整图像素相似度分数。</p><p>固定建筑按轮廓、位置、层数和可见构造核对。人物、临时展陈和灯光不计固定建筑验收；照片 3 已补书法展架，图案经过简化，悬挂纸条尚未复现，仍单独记为可见差异。当前通过整张照片验收：0 / 3。</p></details>
<p id="error" class="loading-error" role="status" hidden></p>
<p id="version" class="version"></p>
</main>
<script>
const review=__REVIEW_DATA__;
window.seniorReview=review;
const $=id=>document.getElementById(id),select=$('photo');
for(const r of review.photos){const option=document.createElement('option');option.value=r.id;option.textContent=r.title;select.append(option);}
let mode='pair';
function list(id,items){$(id).replaceChildren(...items.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));}
function ranges(){const split=Number($('split').value);$('before-image').style.clipPath=`inset(0 ${100-split}% 0 0)`;$('wipe-rule').style.left=split+'%';$('split-value').textContent=split+'%';const opacity=Number($('opacity').value);$('overlay-scene').style.opacity=opacity/100;$('opacity-value').textContent=opacity+'%';}
function render(){
 const r=review.photos.find(item=>item.id===select.value)||review.photos[0];
 document.documentElement.style.setProperty('--ratio',r.ratio);
 $('reference-image').src=r.reference;$('reference-link').href=r.reference;
 $('after-image').src=r.after;$('before-image').src=r.before;$('scene-link').href=r.after;
 $('overlay-photo').src=r.reference;$('overlay-scene').src=r.after;
 $('description').textContent=r.description;
 $('pair').hidden=mode==='overlay';$('overlay').hidden=mode!=='overlay';
 for(const id of ['before-image','wipe-rule','before-tag','after-tag','split-control'])$(id).hidden=mode!=='beforeafter';
 $('opacity-control').hidden=mode!=='overlay';$('scene-label').textContent=mode==='beforeafter'?'修改前 / 修改后 · 可拖动分界':'修改后 · 实际场景截图';
 document.querySelectorAll('[data-mode]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mode===mode)));
 list('changes',r.changed);list('remaining',r.remaining);
 const c=r.camera,point=p=>p.map(n=>Number(n).toFixed(2)).join(', ');
 $('camera').textContent=`实际截图机位（场景世界坐标）：眼睛 [${point(c.eye)}]，目标 [${point(c.target)}]；垂直视场 ${c.fov}°；截图 ${c.size[0]} × ${c.size[1]}。`;
 $('version').textContent='修改后截图对应场景版本 SHA-256：'+review.sourceSha256;
 history.replaceState(null,'','#'+r.id);ranges();
}
select.addEventListener('change',render);
document.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>{mode=button.dataset.mode;render();}));
$('split').addEventListener('input',ranges);$('opacity').addEventListener('input',ranges);
document.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{$('error').textContent='有一张对照图片未加载，请刷新页面或重新启动本地校园入口。';$('error').hidden=false;}));
const initial=location.hash.slice(1);if(review.photos.some(r=>r.id===initial))select.value=initial;render();
</script>
</body>
</html>'''


if __name__ == "__main__":
    main()
