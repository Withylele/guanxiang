#!/usr/bin/env node
// 交付说明 + 自审：所有数字从实际记录读取，不手填
import fs from "node:fs"; import path from "node:path";
const epId = process.argv[2] || "ep01-family";
const epDir = path.join("episodes", epId);
const sc = JSON.parse(fs.readFileSync(path.join(epDir, "script.json"), "utf8"));
const tl = JSON.parse(fs.readFileSync(path.join(epDir, "timeline.json"), "utf8"));
const as = JSON.parse(fs.readFileSync(path.join(epDir, "assertions.json"), "utf8"));
const g1 = JSON.parse(fs.readFileSync(path.join(epDir, "gates/gate1-layout.json"), "utf8"));
const g2 = JSON.parse(fs.readFileSync(path.join(epDir, "gates/gate2-motion.json"), "utf8"));
const g3 = JSON.parse(fs.readFileSync(path.join(epDir, "gates/gate3-audio.json"), "utf8"));
const g4 = JSON.parse(fs.readFileSync(path.join(epDir, "gates/gate4-spec.json"), "utf8"));
const fresh = fs.readFileSync(path.join(epDir, "gates/freshness.txt"), "utf8");
const base = sc.episode.deliver_base || ("261230观象系列-第01集-" + sc.episode.hexagram + "-宋瓷网格");
const mmss = (s) => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const cjk = tl.lines.reduce((s, l) => s + [...l.text].filter((c) => /[\u4e00-\u9fff]/.test(c)).length, 0);
const grade = as.reduce((a, x) => { a[x.grade] = (a[x.grade] || 0) + 1; return a; }, {});
const c = tl.lines.reduce((s, l) => s + (l.end - l.start), 0);
const outDir = "out";
const files = fs.readdirSync(outDir).filter((f) => f.startsWith(base.replace(/^261230/, "")) || f.includes(sc.episode.hexagram)).sort();

const delivery = `# 交付说明 · 观象 第${sc.episode.no}集《${sc.episode.hexagram}》

日期：2026-12-30（沙箱时钟）｜系列：${sc.series.name}｜音色：${sc.voice.voice_name}（${sc.voice.voice_id}，speed ${sc.voice.speed}）｜无配乐

## 清单
| 文件 | 说明 |
|---|---|
| ${base}.mp4 | 成片：${g4.width}×${g4.height} / ${g4.fps}fps / ${mmss(g4.duration_s)} / ${(g4.size_bytes / 1e6).toFixed(1)} MB / ${g4.frames} 帧 |
| ${base}-封面.png | 封面（Remotion Cover 合成渲染） |
| ${base}-抽帧总览.png | ${tl.shots.length} 镜各取中点一帧，标注镜号/时间码/帧号 |
| ${base}-发布包.md | 标题 5 条 / 长简介 / 短简介 / 标签 / 章节时间点 / 置顶评论 / 合规声明 |
| ${base}-交付说明.md | 本文件 |
| ${base}-自审.md | 机器实测数字 + 风险与遗留 |
| docs/comparison.md | 与 filmwright（水墨纸本）对比：差异在哪、为什么 |

## 这一版做了什么
- 新栈：Remotion 4 + React 18 + TypeScript + 原生 CSS 令牌（无 Tailwind、无 Playwright 截帧、无 ffmpeg 拼帧）。时间轴唯一真相 = 逐句 TTS 的 sample 时长 → timeline.json（${tl.lines.length} 句 / ${tl.shots.length} 镜 / ${tl.total_frames} 帧）。
- 新视觉：宋瓷色（月白/天青/黛/松花/灰青 + 秋香唯一强调），横排思源宋体引文、思源黑体正文、等宽数字；无书法、无印章、无留白构图、无水墨插画。
- 新文案流水线：断言台账 ${as.length} 条（T1 ${grade.T1 || 0} / T2 ${grade.T2 || 0} / T3 ${grade.T3 || 0}）→ 分幕脚本（${sc.acts.length} 幕，句均时长 ${(c / tl.lines.length).toFixed(2)}s）→ 逐句绑 refs → 上屏文案与字幕同源 → 复核。
- 四道门禁全部真跑并留档：episodes/${epId}/gates/gate{1..4}-*.json|txt + freshness.txt。

## 关键数字
- 时长 ${g4.duration_s}s（预算 ${g4.budget_s}s，偏差 ${g4.duration_dev_pct}%）｜帧数 ${g4.frames}｜码率 ${(g4.bitrate_bps / 1e6).toFixed(2)} Mbps｜${(g4.size_bytes / 1e6).toFixed(1)} MB
- 镜数 ${tl.shots.length}｜句数 ${tl.lines.length}｜旁白 ${cjk} 字｜有效语速 ${(cjk / c).toFixed(2)} 字/秒
- 门禁① ${g1.passed ? "PASS" : "FAIL"}（${g1.boxes} 个元素 / ${g1.pairs_checked} 对 / 违规 ${g1.violations.length}）
- 门禁② ${g2.passed ? "PASS" : "FAIL"}（2fps 采样 ${g2.frames_sampled} 帧，最长连续静态 ${g2.longest_static_s}s，阈值 ${g2.thresh_mean_abs_diff}）
- 门禁③ ${g3.passed ? "PASS" : "FAIL"}（${g3.integrated_lufs} LUFS / TP ${g3.true_peak_dbfs} dBFS / 削波 ${g3.clipping_samples} / 起音最大偏差 ${g3.max_av_dev_s}s / mp4 音轨偏移 ${g3.mp4_audio_lag_s}s）
- 门禁④ ${g4.passed ? "PASS" : "FAIL"}

## 复现命令（从 clone 到出片）
\`\`\`bash
git clone <repo> guanxiang && cd guanxiang
npm install && npx remotion browser ensure
node scripts/build_audio.mjs episodes/${epId}        # 逐句 TTS（缓存命中不重配）→ public/audio/${epId}.wav + timeline.json
node scripts/build_registry.mjs
npx tsx scripts/gate1_layout.ts ${epId}               # 门禁①（改内容后先跑门禁，再渲染）
node scripts/stills.mjs ${epId} && node scripts/cover.mjs ${epId} && python3 scripts/overview_sheet.py ${epId}
npx remotion render src/index.ts Episode out/render/seg1.mp4 --frames=0-1490 --props='{"epId":"${epId}"}' --concurrency=2 --crf=18
npx remotion render src/index.ts Episode out/render/seg2.mp4 --frames=1491-2981 --props='{"epId":"${epId}"}' --concurrency=2 --crf=18
npx remotion render src/index.ts Episode out/render/seg3.mp4 --frames=2982-4472 --props='{"epId":"${epId}"}' --concurrency=2 --crf=18
npx remotion render src/index.ts Episode out/render/seg4.mp4 --frames=4473-${tl.total_frames - 1} --props='{"epId":"${epId}"}' --concurrency=2 --crf=18
printf "file '%s'\\n" out/render/seg1.mp4 out/render/seg2.mp4 out/render/seg3.mp4 out/render/seg4.mp4 > out/render/concat.txt
ffmpeg -y -f concat -safe 0 -i out/render/concat.txt -c copy "out/${base}.mp4"
python3 scripts/gate2_motion.py --mp4 "out/${base}.mp4" --ep ${epId}
python3 scripts/gate3_audio.py --ep ${epId} --mp4 "out/${base}.mp4"
python3 scripts/gate4_spec.py --mp4 "out/${base}.mp4" --ep ${epId}
node scripts/freshness.mjs ${epId} "out/${base}.mp4"
node scripts/publish_pack.mjs ${epId} && node scripts/deliver.mjs ${epId}
\`\`\`
（分段命令中的帧区间可用 ffprobe/ timeline.total_frames 重算。）

## 待办
- 后续集数：\`node scripts/new-episode.mjs <集号> <卦名> --hex-no N --bits <六位>\` 出骨架，填 script.json/assertions.json 即可，版式由场景类型自动生成。
`;
fs.writeFileSync(path.join(outDir, base + "-交付说明.md"), delivery);

const audit = `# 自审 · 观象 第${sc.episode.no}集《${sc.episode.hexagram}》

## 机器实测
| 项 | 实测 | 门限 | 结果 |
|---|---|---|---|
| 布局碰撞/越界 | ${g1.violations.length} 违规，检查 ${g1.boxes} 元素 / ${g1.pairs_checked} 对 | 0 | ${g1.passed ? "PASS" : "FAIL"} |
| 文本溢出（估算） | 文本盒 ${g1.text_boxes} 个，按 CJK 1em 估行 | 0 溢出 | ${g1.passed ? "PASS" : "FAIL"} |
| 画面静止 | 最长连续静态 ${g2.longest_static_s}s；2fps 采样 ${g2.frames_sampled} 帧；静态帧 ${g2.static_frames} | ≤ ${g2.max_static_s}s | ${g2.passed ? "PASS" : "FAIL"} |
| 帧差分布 | min ${g2.diff_min} / p50 ${g2.diff_p50} / max ${g2.diff_max}（阈值 ${g2.thresh_mean_abs_diff}） | — | — |
| 响度 | ${g3.integrated_lufs} LUFS，LRA ${g3.lra} | −16 ±1 | ${-17 <= g3.integrated_lufs && g3.integrated_lufs <= -15 ? "PASS" : "FAIL"} |
| 真峰值 / 削波 | TP ${g3.true_peak_dbfs} dBFS；样本峰值 ${g3.sample_peak}；削波样本 ${g3.clipping_samples} | ≤ −1 dBFS；0 削波 | ${g3.passed ? "PASS" : "FAIL"} |
| 画音同步 | 逐句起音最大偏差 ${g3.max_av_dev_s}s；mp4 音轨相对源 wav 偏移 ${g3.mp4_audio_lag_s}s | ≤ 0.10s / ≤ 0.05s | ${g3.passed ? "PASS" : "FAIL"} |
| 句内停顿 | 逐句统计静音次数 ≤ 句内标点数（汇总见 gate3-audio.json） | 0 越界 | ${g3.passed ? "PASS" : "FAIL"} |
| 规格 | ${g4.width}×${g4.height}，${g4.fps}fps，${g4.frames} 帧，${g4.duration_s}s（预算 ${g4.budget_s}s ±5%，实测 ${g4.duration_dev_pct}%），${(g4.bitrate_bps / 1e6).toFixed(2)} Mbps，${g4.vcodec}/${g4.pix_fmt}，音轨 ${g4.audio.map((x) => x.codec + " " + x.sr + "Hz " + x.ch + "ch").join(",")} | 见 gate4 | ${g4.passed ? "PASS" : "FAIL"} |
| 新鲜度 | 见下 | 门禁新于源 | ${fresh.includes("PASS") ? "PASS" : "FAIL"} |

\`\`\`
${fresh.trim()}
\`\`\`

## 自查（人工，抽帧与视频帧）
- 抽帧总览（${tl.shots.length} 镜）：文字无重叠、无出框；每镜信息层级清楚；s02 卦画上巽（天青）/下离（秋香）语义配色；s04–s06 底部爻位条标出当前爻与上下卦边界。
- 已知观感问题：s08（上九）画面偏空；s09 中段六张变卦卡逐张出现，中点帧只到第 4–5 张（信息按旁白节奏出现，改为主动放慢/提前会与口播错位，暂保留）；s10 大标题右侧留白较大。
- 引文逐字核对（对照通行本）：桃夭三章、家人卦辞/彖/象、六爻爻辞、颜氏家训二条、后汉书乐羊子妻语、思齐句、序卦传句。台账里「假」字两读标为存疑（T2），未作定论。
- 变卦表为机械推演（阳=1 阴=0 自初爻起记）：「六个阶段」的读法标 T3，不假托经传。

## 风险与遗留
1. 差异声明：本片为经典讲读；不教人占卜、不做预测，片尾与发布包均有合规声明。若后续要服务「解卦」人群，需守住「讲底层含义、不讲断语」的边界。
2. TTS 走 connector（\`connector__matrix__batch_text_to_audio\`）；本机 \`MINIMAX_API_KEY\` 直连 open API 已报额度用尽（status_code 2056），适配层只实现了 connector 一条路。
3. 渲染耗时：2 核 / 5GB 上实测约 ${(g4.frames / (90 / 26)).toFixed(0)} 秒级（按 90 帧/26s 估算），必须分四段渲染；段间用 \`-c copy\` 拼接，已由门禁④校验帧数与时长。
4. 封面由 \`Cover\` 合成单独渲染，未走门禁①；其几何在 \`src/Cover.tsx\` 内联。
5. 第 2、3 集未做（用户指示先把本卦讲清楚）；脚手架 \`scripts/new-episode.mjs\` 可出骨架，但每卦版式需在 \`src/layout.ts\` 补场景。
`;
fs.writeFileSync(path.join(outDir, base + "-自审.md"), audit);
// 复制封面 / 总览 / 对比说明到交付目录（重新命名）
const cp = (src, dst) => { if (!fs.existsSync(src)) { console.error("缺少", src); process.exit(1); } fs.copyFileSync(src, dst); };
cp("out/render/cover.png", path.join(outDir, base + "-封面.png"));
cp(`out/render/overview-${epId}.png`, path.join(outDir, base + "-抽帧总览.png"));
cp("docs/comparison.md", path.join(outDir, base + "-对比说明.md"));
console.log("deliverables ->", path.join(outDir, base + "-交付说明.md"), ",", path.join(outDir, base + "-自审.md"));
