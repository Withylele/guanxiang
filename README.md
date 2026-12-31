# 观象 · 一卦一故事

《周易》六十四卦的**单卦深讲**短视频流水线。定位：给会摇金钱卦的人补底层理解——故事是表层，卦象、本卦/变卦、爻辞的结构是里层；**片子里不教占卜、不做预测**。

已交付三集（1920×1080 / 30fps / 约 3 分 15 秒 / 每集 11 镜）：

| 集 | 卦 | 骨架 | 成片 |
|---|---|---|---|
| 01 | 风火家人（37） | 火在屋里烧 · 六爻=六个火候 · 六变卦=六级台阶 · 倒置为睽 | `out/261231观象系列-第01集-风火家人-宋瓷网格.mp4` |
| 02 | 巽为风（57） | 重巽以申命 · 风之六去处 · 倒置为兑 · 盘庚迁殷 | `out/261231观象系列-第02集-巽为风-宋瓷网格.mp4` |
| 03 | 火水未济（64） | 小狐过河 · 虽不当位刚柔应 · 与既济互为倒置错卦 | `out/261231观象系列-第03集-火水未济-宋瓷网格.mp4` |

## v3 方向（进行中）

2026-12-31 用户反馈：v2 画面文字过多、文案偏逐爻翻译、变卦讲法有误。已改做两套插画/剪影驱动的模板演示与两套文案（只写象→理→道，不含变卦），见 `demos/` 与 `docs/redesign-v3.md`，待用户确认后进 Remotion 重做。

## 新环境 3 步

```bash
npm install                      # Remotion 4.0.552 + React 18 + TS
npx remotion browser ensure      # Chrome Headless Shell（约 100MB）
npx tsx scripts/gate1_layout.ts ep01-family   # 冒烟：应 GATE1 PASS
```

音频走 connector：`mcode-tools connector call connector__matrix__batch_text_to_audio`（需已登录）。本机 `MINIMAX_API_KEY` 直连 open API 报额度 2056，适配层只实现 connector。

## 做一集（v2：只写数据，版式自动生成）

```bash
node scripts/new-episode.mjs 04 泽山咸 --hex-no 31 --bits 001110   # 1) 骨架（script.json / assertions.json）
# 2) 填断言台账 + 分幕脚本（场景类型见 docs/pipeline.md），把 script.episode 元数据填好
node scripts/build_audio.mjs episodes/ep04-gua31      # 3) 逐句 TTS（hash 缓存）→ timeline.json（含 rms 包络）
node scripts/build_registry.mjs                       # 4) 注册表
npx tsx scripts/gate1_layout.ts ep04-gua31            # 5) 门禁①（布局 + 完整性）
node scripts/stills.mjs ep04-gua31 && node scripts/cover.mjs ep04-gua31 && python3 scripts/overview_sheet.py ep04-gua31
# 6) 分四段渲染（一次一个后台任务，不并发浏览器）；帧区间按 total_frames 四等分
npx remotion render src/index.ts Episode out/render/seg1.mp4 --frames=0-1430 --props='{"epId":"ep04-gua31"}' --concurrency=2 --crf=18
# …seg2/seg3/seg4 同法，然后 concat -c copy 拼成片
python3 scripts/gate2_motion.py --mp4 out/<成片>.mp4 --ep ep04-gua31
python3 scripts/gate3_audio.py --ep ep04-gua31 --mp4 out/<成片>.mp4
python3 scripts/gate4_spec.py --mp4 out/<成片>.mp4 --ep ep04-gua31
node scripts/freshness.mjs ep04-gua31 out/<成片>.mp4
node scripts/publish_pack.mjs ep04-gua31 && node scripts/deliver.mjs ep04-gua31
```

## 目录

```
src/
  hex.ts          六十四卦表（bits 自初爻起 0=阴 1=阳）+ flip/invert/complement/byBits/yaoLabel
  layout.ts       9 种场景类型的几何（boxesFor(kind,data)），组件与门禁①共用
  scenes.tsx      参数化场景组件（quoteHero/hexHero/twoPanel/yaoScene/dualYao/singleYao/changeGrid/inversion/endSlate）
  Episode.tsx     Chrome（顶栏/进度/电平条/字幕）+ Sequence 时间轴
  HexBars.tsx     六爻卦画组件（支持逐爻语义配色）· Cover.tsx 封面合成
  tokens.css 设计令牌 · motion.ts 运动常量 · registry.json（生成）
scripts/
  build_audio.mjs 逐句 TTS + 缓存 + 按句末标点拼接 + loudnorm + timeline.json
  rms_env.py      成片音轨 30fps RMS 包络 → timeline.rms[]（驱动朗读电平条）
  build_registry.mjs · new-episode.mjs · content_sha.mjs（门禁绑定的内容哈希）
  gate1_layout.ts · gate2_motion.py · gate3_audio.py · gate4_spec.py · freshness.mjs
  stills.mjs · cover.mjs · overview_sheet.py · publish_pack.mjs · deliver.mjs
episodes/<ep>/  script.json（场景化分幕脚本）· assertions.json（断言台账）· publish.json（发布元数据）
                timeline.json（生成）· gates/（四道门禁记录）· build/（tts/wav/stills，不入库）
out/            交付物（每集：mp4 / 封面 / 抽帧总览 / 发布包 / 交付说明 / 自审 / 对比说明）；archive-v1 为家人卦首版
docs/           design-system.md · pipeline.md · adr-001-render-stack.md · comparison.md · retro.md
```

## 门禁阈值

| 门禁 | 检查 | 阈值 | 记录字段 |
|---|---|---|---|
| ① 布局+完整性 | 重叠、越界、文本估算溢出；refs 可解析、句末标点、非 T3 必带原文摘录、断言不悬空 | 0 违规；安全区 96,104,1728×840 | `content_sha` |
| ② 画面 | 2fps 采样（480×270 灰度）相邻帧平均绝对差 | 静态 = 差 < 0.0004；最长连续静态 ≤ 2.5s | `content_sha` |
| ③ 音频 | −16±1 LUFS、TP ≤ −1、0 削波、逐句起音偏差 ≤ 0.10s、mp4 音轨偏移 ≤ 0.05s、句内静音次数 ≤ 句内标点数 | 见左 | `content_sha` |
| ④ 规格 | 1920×1080、30fps、帧数=timeline、时长=预算±5%、0.3–12 Mbps、48kHz 音轨 | 见左 | `content_sha` |

**顺序规则**：门禁记录绑定 `content_sha`（渲染相关字段 + 台账 + src 组件源码）。改了内容或组件 → 哈希变化 → 必须重跑门禁；成片之后的实测（②③④）必须晚于成片且哈希一致。`scripts/freshness.mjs` 自动核对。
