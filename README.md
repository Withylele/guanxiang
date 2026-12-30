# 观象 · 一卦一故事

《周易》六十四卦的**单卦深讲**短视频流水线。定位：给会摇金钱卦的人补底层理解——故事是表层，卦象、本卦/变卦、爻辞的结构是里层；**片子里不教占卜、不做预测**。

当前落地：第 01 集《风火家人》（第37卦），198.8s / 1920×1080 / 30fps / 11 镜 / 39 句。成片与交付物在 `out/`。

## 新环境 3 步

```bash
npm install                          # Remotion 4 + React 18 + TS
npx remotion browser ensure          # 下载 Chrome Headless Shell（约 100MB）
npx tsx scripts/gate1_layout.ts ep01-family   # 冒烟：布局门禁应 PASS
```

音频走 connector（`mcode-tools` 需已登录）：`mcode-tools connector call connector__matrix__batch_text_to_audio`。本机 `MINIMAX_API_KEY` 直连 open API 会报额度（2056），适配层只用 connector。

## 做一集

```bash
node scripts/new-episode.mjs 02 风天小畜 --hex-no 9     # 1) 脚手架出骨架（script.json / assertions.json / NOTES.md）
# 2) 填台账与分幕脚本（格式见 docs/pipeline.md），在 src/layout.ts 加场景、src/Episode.tsx 加镜
node scripts/build_audio.mjs episodes/ep02-xxx           # 3) 逐句 TTS（按文本 hash 缓存）→ timeline.json
node scripts/build_registry.mjs                          # 4) 注册表
npx tsx scripts/gate1_layout.ts ep02-xxx                 # 5) 门禁①（改完内容先跑门禁，再渲染）
node scripts/stills.mjs ep02-xxx && node scripts/cover.mjs ep02-xxx && python3 scripts/overview_sheet.py ep02-xxx
# 6) 分四段渲染（一次一个后台任务，不并发浏览器）
npx remotion render src/index.ts Episode out/render/seg1.mp4 --frames=0-1490 --props='{"epId":"ep02-xxx"}' --concurrency=2 --crf=18
# …seg2/seg3/seg4 同法，帧区间按 timeline.total_frames 切四段，ffmpeg concat -c copy 拼成片
python3 scripts/gate2_motion.py --mp4 out/<成片>.mp4 --ep ep02-xxx
python3 scripts/gate3_audio.py --ep ep02-xxx --mp4 out/<成片>.mp4
python3 scripts/gate4_spec.py --mp4 out/<成片>.mp4 --ep ep02-xxx
node scripts/freshness.mjs ep02-xxx out/<成片>.mp4
node scripts/publish_pack.mjs ep02-xxx && node scripts/deliver.mjs ep02-xxx
```

## 目录

```
src/            layout.ts（全部几何，组件与门禁①共用）· Episode.tsx（11 镜）· HexBars.tsx · Cover.tsx · tokens.css · motion.ts
scripts/        build_audio.mjs（音频适配层）· build_registry.mjs · gate1_layout.ts · gate2_motion.py · gate3_audio.py · gate4_spec.py
                stills.mjs · cover.mjs · overview_sheet.py · freshness.mjs · new-episode.mjs · publish_pack.mjs · deliver.mjs
episodes/<ep>/  script.json（分幕脚本+逐句）· assertions.json（断言台账）· timeline.json（生成）· gates/（四道门禁记录）
                build/（tts / wav / stills，不入库）
public/audio/   成片音轨（生成物，不入库）
out/            交付物
docs/           design-system.md · pipeline.md · adr-001-render-stack.md · comparison.md · retro.md
```

## 门禁阈值

| 门禁 | 检查 | 阈值 |
|---|---|---|
| ① 布局 | 元素重叠、越界、文本估算溢出 | 0 违规；安全区 96,104,1728×840 |
| ② 画面 | 2fps 采样帧差 | 静态帧 = 平均像素差 < 0.0004；最长连续静态 ≤ 2.5s |
| ③ 音频 | 响度/削波/同步/停顿 | −16±1 LUFS；TP ≤ −1 dBFS；0 削波；起音偏差 ≤ 0.10s；mp4 音轨偏移 ≤ 0.05s；句内静音次数 ≤ 句内标点数 |
| ④ 规格 | 分辨率/帧率/帧数/时长/码率/音轨 | 1920×1080；30fps；帧数 = timeline；时长 = 预算 ±5%；2.5–12 Mbps；48kHz |

顺序硬规则：改内容/镜头代码 → 先跑门禁 → 再渲染；`gates/*` 的 mtime 必须新于源文件（`scripts/freshness.mjs`）；改任何时长都重跑 `build_audio` → `build_registry` → 门禁 → 抽帧/封面/总览 → 交付说明。
