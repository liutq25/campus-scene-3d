"""Create and verify a runnable source/assets snapshot before visual upgrades."""
from pathlib import Path
import hashlib
import json
import shutil

root = Path(__file__).resolve().parents[1]
base = root / 'backups'
base.mkdir(exist_ok=True)
index = 1
while (base / f'2026-11-17_优化前_{index:02d}').exists():
    index += 1
destination = base / f'2026-11-17_优化前_{index:02d}'
destination.mkdir()
entries = ['src', 'dist', 'vendor', 'tools', 'references', 'vork-campus', 'photo-review', 'senior-review', '校园运动场场景还原.html',
           'README.md', '构建场景.cmd', '启动校园.cmd', '卫星俯视图.png', '1.jpg', '2.jpg']
manifest = []
for name in entries:
    source = root / name
    if not source.exists():
        continue
    target = destination / name
    if source.is_dir():
        shutil.copytree(source, target, ignore=shutil.ignore_patterns('__pycache__'))
        paths = sorted(p for p in target.rglob('*') if p.is_file())
    else:
        shutil.copy2(source, target)
        paths = [target]
    for path in paths:
        relative = path.relative_to(destination)
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        assert digest == hashlib.sha256((root / relative).read_bytes()).hexdigest(), str(relative)
        manifest.append({'file': relative.as_posix(), 'bytes': path.stat().st_size, 'sha256': digest})
data = {'purpose': '逐张照片校准前，当前校园场景和 Vork 成果的可运行完整备份', 'verified': True,
        'entry': '校园运动场场景还原.html', 'files': manifest,
        'excluded': ['历史审查缓存 .scene-review', '既有大压缩包', '分享缓存', '其他备份目录']}
(destination / '备份清单.json').write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
(base / 'latest.json').write_text(json.dumps({'path': str(destination), 'verifiedFiles': len(manifest)}, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({'backup': str(destination), 'verifiedFiles': len(manifest), 'bytes': sum(p['bytes'] for p in manifest)}, ensure_ascii=False))
