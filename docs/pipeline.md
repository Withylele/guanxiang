# 文案与事实流水线

与 filmwright 的「facts.md → 拍 → prosody」不同：本仓库是**断言台账驱动的可审计流水线**，每一步都有机器可查的落盘文件。

```
选题卡 → 断言台账 assertions.json → 分幕脚本 script.json（幕预算+逐句+refs）→ 逐句 TTS（缓存）→ timeline.json → 上屏/字幕同源 → 四道门禁 → 交付物
```

## 1. 断言台账 `episodes/<ep>/assertions.json`
每条**上屏信息**一行：

| 字段 | 含义 |
|---|---|
| `id` | A01… |
| `claim` | 断言（一句话） |
| `source` | 出处（书名·篇名） |
| `grade` | `T1` 一手原文 / `T2` 二手注疏 / `T3` 本集解读 |
| `quote` | 原文摘录（引文照原文用字） |
| `locator` | 篇/章/爻位 |
| `note` | 争议、异说、限定条件（有争议就写，不装作确定） |

样例（第01集 A17）：
```json
{"id":"A17","claim":"「假」字古注两读：一训「至」，一训「大」","source":"《经典释文》及郑玄、马融异说","grade":"T2","quote":"假：更白反，至也。","locator":"","note":"有争议：郑玄读「大」，并存，不作定论"}
```

## 2. 分幕脚本 `script.json`
- `acts[]`：`{id, name, shots:[{id, lines:[...]}]}`——幕决定字幕章节与镜头归属
- `lines[]`：`{id, act, text, refs, caption}`；`refs` 指向断言 id；`text` 是口播原文（也是字幕原文，逐字同源）；每条必须以句末标点结尾（停顿只由句末触发）
- `voice`：`voice_id / speed`；`budget_s`：时长预算（门禁④按 ±5% 校验）
- 字数预算：本集 733 汉字 / 209s 语音；speed 1.2 时电台男主播约 4.2 字/秒（含标点停顿）

## 3. 时间轴 `timeline.json`（生成）
`build_audio.mjs` 读 `script.json` → 每句单独 TTS（按 `hash(voice|speed|text)` 缓存）→ ffmpeg 转 48k wav → 实测`duration` → 按`句末标点停顿规则`拼接（。！？ 0.50s，；： 0.42s，跨幕 +0.45s）→ loudnorm → `public/audio/<ep>.wav` → 写 `lines[{start,end,pause}]`、`acts[]`、`shots[{start,end,mid,lines}]`、`total_frames`。
**时间轴唯一真相是音频样本位置**；字幕、镜头切点、抽帧中点全部从它派生。

## 4. 上屏与字幕
- 字幕 = `line.text` 原文（不是摘要），句内进度线由 `start/end` 驱动
- 引文卡文字写在 `src/layout.ts` 的 `text` 字段，`gate1` 用它与 `maxLines` 校验溢出
- 每条上屏文字都必须能指回 `refs`

## 5. 复核清单
1. 引文是否照原文用字（对照通行本）
2. 传说/小说与史实分开，二手标 T2，推断标 T3
3. 有没有绝对结论；有争议处是否在画面打「存疑」
4. 有没有来源不明的数字；有没有编造书名页码
5. 卦画推演（变卦/倒置）是否可机械复核（阳=1 阴=0 自初爻起记）
