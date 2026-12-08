# 校园画质优化与 Vork 工程

双击 `index.html` 查看四个同机位的新旧画面对照。日常漫游仍打开上一级 `校园运动场场景还原.html`，默认使用优化画质；右上角「对比原版画质」保留当前机位切换材质和阴影模式。

原模型的独立可运行备份为 `../backups/2026-11-17_优化前_01/`，含源码、入口、运行依赖、参考照片与 SHA-256 清单。原始备份不依赖画质切换按钮，单独打开备份入口即可运行。

## 本轮内容

- 复用原有建筑几何，为整个场景应用瓷砖、蓝瓦、混凝土、钢材、玻璃和植被材质参数。
- 网页增加湖面建筑倒影、程序化微波法线、柔和阴影和天空反射，减少硬阴影的条纹；反射在湖面离开视野或距离过远时跳过，行走中限制刷新频率。
- 部分树冠重新平均表面法线，保留顶点位置和轮廓；未将简化植被冒充实拍树木扫描。
- `full/campus.glb` 是完整校园的三维资产。原始斜接区域中的剪切变换直接烘焙到顶点，保留实际形状。跑道线、细栏线和铁塔线转成细实体，浏览器天空和太阳光晕改由 Vork 物理天空与太阳表达。
- 四个 Vork 场景为 `full/bridge.json`、`lake.json`、`field.json`、`senior.json`；相机坐标和垂直视角与网页截图相同。
- GPU 结果、采样数和耗时见 `renders/*.png.meta.json`、`*.png.timings.json`。关闭降噪沿用本机兼容性处理，暗部仍可能有采样噪点。

这是画质升级。它不表示全部参考照片的建筑一致性已经通过；Vork 离线图与网页实时光照也不会完全一样。

## 重新生成

在上一级目录运行：

```powershell
node tools/build.cjs
node tools/export-vork.cjs vork-campus/full all
```

导出器读取逻辑模型并排除重复渲染批次，包含法线、纹理、材质分组和实例变换。GLB 内置贴图，可用于支持 glTF 的编辑器。参考照片没有嵌入 GLB，也没有新增第三方模型或贴图下载。导出说明见 `full/CREDITS.md`、`export-report.json`。

## Vork 渲染

当前脚本使用本机已下载的 Vork 0.6.0：`C:/Users/liutq/Desktop/GPT 临时/Vork/vork-runtime/vork.exe`。换机器时设置 `VORK_EXE`，并保留完整的 Vork 运行包；本工程不复制引擎。

双击 `渲染天桥高清图.cmd`，或在本目录执行：

```powershell
.\render.ps1 -View lake -Preview
.\render.ps1 -View bridge
.\render.ps1 -View field
.\render.ps1 -View senior
```

脚本先验证场景，使用 `std/path`、关闭降噪；预览为 900×600、32 次采样，高清为 1200×800、512 次采样。输出写入 `renders/`。本机静帧需要几十秒至约两分钟，首次着色器编译会更久；完成以返回码为零和新生成的元数据为准。

## 检查

`../.scene-review/vork-upgrade/` 保存几何核对、浏览器切换及实际行走记录，以及天桥、内院、通行和合批回归日志。汇总见 `review/验收记录.md`。
