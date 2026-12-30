#!/usr/bin/env node
// 脚手架：一条命令生成新一集骨架
// 用法: node scripts/new-episode.mjs 02 风天小畜 --hex-no 9
import fs from "node:fs"; import path from "node:path";
const [noRaw, hex] = process.argv.slice(2);
if (!noRaw || !hex) { console.error("用法: node scripts/new-episode.mjs <集号> <卦名> [--hex-no N]"); process.exit(1); }
const hi = process.argv.indexOf("--hex-no"); const hexNo = hi > 0 ? Number(process.argv[hi + 1]) : 0;
const no = String(noRaw).padStart(2, "0");
const slugMap = { "风火家人": "family" };
const epId = "ep" + no + "-" + (slugMap[hex] || "gua" + hexNo);
const dir = path.join("episodes", epId);
if (fs.existsSync(dir)) { console.error("已存在: " + dir); process.exit(1); }
fs.mkdirSync(dir, { recursive: true });
const script = {
  series: { name: "观象", tagline: "一卦一故事 · 讲给会摇卦的人听" },
  episode: { no: Number(no), code: epId, hexagram: hex, hex_no: hexNo, title: hex + " · 待定", spec: "1920x1080 / 30fps / 电台男主播", deliver_base: `261230观象系列-第${no}集-${hex}-宋瓷网格` },
  voice: { voice_id: "Chinese (Mandarin)_Radio_Host", voice_name: "电台男主播", speed: 1.2, emotion: "neutral" },
  budget_s: 195,
  acts: [
    { id: "A0", name: "开场", shots: [{ id: "s01", lines: ["L01"] }] },
    { id: "A1", name: "卦象", shots: [{ id: "s02", lines: ["L02"] }] },
    { id: "A2", name: "爻辞上", shots: [{ id: "s03", lines: ["L03"] }] },
    { id: "A3", name: "爻辞下", shots: [{ id: "s04", lines: ["L04"] }] },
    { id: "A4", name: "变卦", shots: [{ id: "s05", lines: ["L05"] }] },
    { id: "A5", name: "收束", shots: [{ id: "s06", lines: ["L06"] }] },
  ],
  lines: [
    { id: "L01", act: "A0", text: "（开场：一个具体的场景或一句原文，先讲故事，不报卦名。）", refs: ["A01"], caption: "开场" },
    { id: "L02", act: "A1", text: "（卦象：上卦下卦、卦辞，落到一句白话。）", refs: ["A02"], caption: "卦象" },
    { id: "L03", act: "A2", text: "（爻辞上：初、二、三爻，每爻配一段有出处的旧事。）", refs: ["A03"], caption: "爻辞上" },
    { id: "L04", act: "A3", text: "（爻辞下：四、五、上爻。）", refs: ["A03"], caption: "爻辞下" },
    { id: "L05", act: "A4", text: "（变卦：六爻各动一次，变出哪六个卦，各一句话。）", refs: ["A04"], caption: "变卦" },
    { id: "L06", act: "A5", text: "（收束：一句能被记住的话，扣回开场。）", refs: ["A05"], caption: "收束" },
  ],
};
const assertions = [
  { id: "A01", claim: "待填：开场引文/史实", source: "《》", grade: "T1", quote: "原文照抄", locator: "篇/章", note: "" },
  { id: "A02", claim: "本卦卦画、上下卦、卦辞", source: "《周易》", grade: "T1", quote: "", locator: "卦辞", note: "" },
  { id: "A03", claim: "六爻爻辞逐条", source: "《周易》", grade: "T1", quote: "", locator: "", note: "" },
  { id: "A04", claim: "六爻变卦表 + 本集解读", source: "由卦画推得 / 本集解读", grade: "T1/T3", quote: "", locator: "", note: "解读须标 T3" },
  { id: "A05", claim: "收束句（解读）", source: "本集解读", grade: "T3", quote: "", locator: "", note: "" },
];
fs.writeFileSync(path.join(dir, "script.json"), JSON.stringify(script, null, 2));
fs.writeFileSync(path.join(dir, "assertions.json"), JSON.stringify(assertions, null, 2));
fs.writeFileSync(path.join(dir, "NOTES.md"), `# ${hex}（第 ${no} 集）工作台

1. 选题：本卦是哪一卦？给谁看？（会摇金钱卦的人，要理解本卦/变卦/爻辞的底层含义）
2. 断言台账 assertions.json：每条上屏信息一行（claim / source / grade / quote / locator）
3. 分幕脚本 script.json：acts 定预算，lines 逐句绑 refs；每句以句号结尾
4. 配音：node scripts/build_audio.mjs episodes/${epId}   （改字自动重配，未改的字走缓存）
5. 版式：src/layout.ts 加 s01..s06 的几何；src/Episode.tsx 加对应镜
6. 出片：node scripts/new-episode.mjs 之后 →
   node scripts/build_registry.mjs
   npx tsx scripts/gate1_layout.ts ${epId}
   node scripts/stills.mjs ${epId} && node scripts/cover.mjs ${epId} && python3 scripts/overview_sheet.py ${epId}
   npx remotion render src/index.ts Episode out/render/seg1.mp4 --frames=0-1490 --props='{"epId":"${epId}"}' --concurrency=2 --crf=18  （分四段）
   python3 scripts/gate2_motion.py --mp4 <成片> --ep ${epId}
   python3 scripts/gate3_audio.py --ep ${epId} --mp4 <成片>
   python3 scripts/gate4_spec.py --mp4 <成片> --ep ${epId}
`);
console.log("脚手架已生成:", dir);
console.log("下一步: 填 script.json / assertions.json → node scripts/build_audio.mjs", dir);
