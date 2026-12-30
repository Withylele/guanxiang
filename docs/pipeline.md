# 文案与事实流水线（v2）

```
选题卡 → 断言台账 assertions.json → 分幕脚本 script.json（acts→shots(kind+data)→lines(refs)）
      → 逐句 TTS（hash 缓存）→ timeline.json（+rms 包络）→ 上屏=数据里的引文 → 四道门禁 → 交付物
```

## 1. 断言台账 `episodes/<ep>/assertions.json`
每条**上屏信息**一行：`id / claim / source / grade(T1 一手 · T2 二手 · T3 本集解读) / quote / locator / note`。
`note` 写争议与限定（例：「假」字两读）。引文照原文用字；二手标 T2；推断标 T3；不编书名页码；不出现来源不明的数字。
门禁①检查：refs 必须存在；非 T3 必须有 `quote`；断言不得悬空（每条至少被一句引用）。

## 2. 分幕脚本 `script.json`
```
{ series, episode{no, hexagram, hex_no, bits[6], coverSub, coverQuote, coverLine, coverLabel, deliver_base},
  voice{voice_id, speed}, budget_s, facts_bar,
  acts:[{id, name, shots:[{id, kind, lines:[...], data{...}}]}],
  lines:[{id, act, text, refs[], caption}] }
```
- `text` 是口播原文，也是字幕原文（逐字同源）；每条必须以句末标点结尾；`refs` 指向断言 id
- `kind` 决定版式（几何在 `src/layout.ts:boxesFor`，组件在 `src/scenes.tsx`）：

| kind | 用途 | data 关键字段 |
|---|---|---|
| quoteHero | 开场引文 + 章节卡 | q1/q1hi, q2/q2hi, sideTitle, sideItems[3], sideHi, sideTag |
| hexHero | 卦画 + 卦辞 + 上/下卦流 + 象传 | name, hexNo, guaci, guaciTag, xiang, xiangTag, upper{n,t,s}, lower{n,t,s} |
| twoPanel | 彖传/结构对照 + 底部横批 | head, sub, p1{t,s}, p2{t,s}, banner{t,s} |
| yaoScene | 单爻：爻辞 + 引文卡 + 字训卡 + 爻位条 | cur, yao, note, lowerName, upperName, quote{t,src}, side{t,s} |
| dualYao | 两爻 + 存疑 chip + 引文卡 + 结语卡 | c1, c2, warn, quote{t,src}, note{t,s} |
| singleYao | 单爻 + 两张要点卡 | yao, cards[2]{t,s} |
| changeGrid | 本卦 + 六张变卦卡（卦名由 bits 自动推导） | baseTitle, bits, tags[6] |
| inversion | 序卦 + 倒置卦对比（倒置卦由 bits 自动推导） | quote, quotesrc, note, leftLabel, rightLabel |
| endSlate | 收束句 + 端卡（出处 + 合规声明） | big, title, sources, compliance |

## 3. 时间轴 `timeline.json`（生成）
逐句 TTS（cache key = hash(voice|speed|text)）→ 48k wav → ffprobe 时长 → 按句末标点停顿拼接（。！？ 0.50s，；： 0.42s，跨幕 +0.45s）→ loudnorm（−16 LUFS / −1.5 dBTP，linear）→ `public/audio/<ep>.wav` → 写 lines/acts/shots 时间码；`rms_env.py` 把 30fps RMS 包络写进 `timeline.rms[]`。
字幕、镜头切点、抽帧中点、电平条、章节时间点全部从它派生。

## 4. 上屏与字幕
字幕 = `line.text` 原文；引文卡文字 = `data` 里的引文（= 台账 quote）；门禁①按 CJK 1em / ASCII 0.56em 估算行数校验溢出。

## 5. 复核清单
1. 引文照原文用字（对照通行本）；2. 传说/小说与史实分开，二手 T2，推断 T3；3. 有争议处画面打「存疑」；4. 卦画推演可机械复核（`src/hex.ts`）；5. 数字/年份必须出自台账。
