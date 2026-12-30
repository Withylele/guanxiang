# 与 filmwright 的差异对比

filmwright（Withylele/filmwright）是上一代做法：Python + Playwright 逐帧截帧、自研 paper.js 宣纸舞台、水墨纸本、紫微斗数星曜系列、narration.json prosody。本仓库**不复用其任何代码/脚本/规则文本/风格**，只借其教训（如门禁要按元素出场事件采样、默认不配乐、时间轴以音频样本为准）。

| 维度 | filmwright | 观象（本仓库） |
|---|---|---|
| 渲染/合成 | Python + Playwright/CDP 抓帧 + ffmpeg 拼装 | Remotion 4 + React 18 + TS，Chrome Headless Shell + FFmpeg 编码；分段 `--frames` + `-c copy` 拼接 |
| 前端/样式 | 自研 paper.js 舞台（canvas） | React 组件 + 原生 CSS 令牌（tokens.css），几何集中在 layout.ts |
| 模板系统 | film.js 每集手写镜头 + work/*.sh | `new-episode.mjs` 一条命令出骨架；layout.ts 的 Box 定义与门禁①共用 |
| 视觉风格 | 水墨纸本：宣纸底、墨、朱砂、竖排书法、印章、毛笔字体、留白构图、水墨插画 | 宋瓷色：月白底、天青/黛/松花/灰青 + 秋香唯一强调，横排思源宋体 + 等宽数字，卡片信息网格，6-bit 卦画组件 |
| 题材 | 紫微斗数星曜（每集 3 分钟知识短课） | 《周易》单卦深讲（先做风火家人：卦辞/六爻/变卦/序卦），服务会摇金钱卦的人理解结构；不教占卜 |
| 文案流程 | facts.md → 拍 → narration.json prosody | 断言台账 assertions.json（T1/T2/T3 + 原文摘录 + 争议）→ 分幕 script.json（幕→镜→句 + refs）→ timeline.json → 上屏同源 → 复核 |
| 门禁 | anim_lint / plate_lint / layout_lint / signal_lint / join_check（浏览器/CDP 采样） | gate1 纯几何布局（Node，无浏览器）· gate2 2fps 帧差静态检测 · gate3 LUFS/削峰/包络起音同步/句内停顿 · gate4 ffprobe 规格；全部写 json+txt 记录 |
| 时长规格 | 3 分钟 | 2:45–3:20（本集 03:19，预算 ±5%） |
| 音频 | MiniMax 整拍合成 + 多音字审计 | 逐句合成 + hash 缓存 + 停顿只在句末标点；电台男主播（`Chinese (Mandarin)_Radio_Host`）speed 1.2；无配乐 |

## 为什么这样分
1. **可审计**：断言台账 + refs + 每句独立音频，改一句话只重配一句，时间轴自动重算；门禁记录可回查。
2. **可复制**：版式是数据（layout.ts 的 Box）+ 组件，不是每集手写 canvas 坐标；脚手架直接生成骨架。
3. **风格割裂**：浅色冷调宋瓷 vs 暖调宣纸水墨；横排信息卡 vs 竖排书法留白；这既是硬约束，也对应题材——卦象是结构信息，适合网格与数据化呈现（卦画就是 6-bit）。
4. **风险可控**：不依赖浏览器截帧脚本，门禁①甚至不需要浏览器，节省 2 核机器上的时间。


## 批量验证（2026-12-31）
第 02 集《巽为风》、第 03 集《火水未济》在**未改一行组件代码**的前提下完成：只写 `script.json` + `assertions.json`，跑同一条链路（build_audio → gate1 → stills → 4 段渲染 → gate2/3/4 → freshness → publish/deliver）。三集门禁全部 PASS，门禁记录以 `content_sha` 绑定内容。
