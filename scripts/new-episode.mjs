#!/usr/bin/env node
// 脚手架：一条命令生成新一集骨架（v2 场景化 schema）
// 用法: node scripts/new-episode.mjs 02 风天小畜 --hex-no 9 --bits 111011
import fs from "node:fs"; import path from "node:path";
const [noRaw, hex] = process.argv.slice(2);
if (!noRaw || !hex) { console.error("用法: node scripts/new-episode.mjs <集号> <卦名> [--hex-no N] [--bits 011011]"); process.exit(1); }
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const hexNo = Number(arg("--hex-no", 0));
const bits = [...String(arg("--bits", "101011"))].map(Number);
const no = String(noRaw).padStart(2, "0");
const epId = "ep" + no + "-gua" + hexNo;
const dir = path.join("episodes", epId);
if (fs.existsSync(dir)) { console.error("已存在: " + dir); process.exit(1); }
fs.mkdirSync(dir, { recursive: true });
const base = "261231观象系列-第" + no + "集-" + hex + "-宋瓷网格";
const script = {
  series: { name: "观象", tagline: "一卦一故事 · 讲给会摇卦的人听" },
  episode: { no: Number(no), code: epId, hexagram: hex, hex_no: hexNo, bits, full: "", coverSub: "待定", coverQuote: "待定", coverLine: "待定", deliver_base: base, spec: "1920x1080 / 30fps / 电台男主播" },
  voice: { voice_id: "Chinese (Mandarin)_Radio_Host", voice_name: "电台男主播", speed: 1.2, emotion: "neutral" },
  budget_s: 195,
  facts_bar: "T1 0 · T2 0 · T3 0",
  acts: [
    { id: "A0", name: "开场", shots: [{ id: "s01", kind: "quoteHero", lines: ["L01", "L02", "L03", "L04"], data: { q1: "", q1hi: "", q2: "", q2hi: "", sideTitle: "", sideItems: ["", "", ""], sideTag: "", sideHi: 2 } }] },
    { id: "A1", name: "卦象", shots: [
      { id: "s02", kind: "hexHero", lines: ["L05", "L06", "L07"], data: { name: hex, hexNo, guaci: "", guaciTag: "", xiang: "", xiangTag: "", upper: { n: "", t: "", s: "" }, lower: { n: "", t: "", s: "" } } },
      { id: "s03", kind: "twoPanel", lines: ["L08", "L09"], data: { head: "", sub: "", p1: { t: "", s: "" }, p2: { t: "", s: "" }, banner: { t: "", s: "" } } },
    ] },
    { id: "A2", name: "爻辞上", shots: [
      { id: "s04", kind: "yaoScene", lines: ["L10", "L11"], data: { cur: 0, lowerName: "", upperName: "", yao: "", note: "", quote: { t: "", src: "" }, side: { t: "", s: "" } } },
      { id: "s05", kind: "yaoScene", lines: ["L12", "L13"], data: { cur: 1, lowerName: "", upperName: "", yao: "", note: "", quote: { t: "", src: "" }, side: { t: "", s: "" } } },
    ] },
    { id: "A3", name: "爻辞下", shots: [
      { id: "s06", kind: "dualYao", lines: ["L14", "L15", "L16"], data: { c1: "", c2: "", warn: "", quote: { t: "", src: "" }, note: { t: "", s: "" } } },
      { id: "s07", kind: "singleYao", lines: ["L17"], data: { yao: "", cards: [{ t: "", s: "" }, { t: "", s: "" }] } },
    ] },
    { id: "A4", name: "变卦", shots: [
      { id: "s08", kind: "changeGrid", lines: ["L18", "L19", "L20", "L21", "L22", "L23", "L24"], data: { baseTitle: "本卦 · " + hex, titles: ["", "", "", "", "", ""], tags: ["", "", "", "", "", ""] } },
      { id: "s09", kind: "inversion", lines: ["L25", "L26"], data: { quote: "", quotesrc: "", note: "", leftLabel: "", rightLabel: "" } },
    ] },
    { id: "A5", name: "收束", shots: [{ id: "s10", kind: "endSlate", lines: ["L27", "L28"], data: { big: "", title: "", sources: "", compliance: "" } }] },
  ],
  lines: Array.from({ length: 28 }, (_, i) => ({ id: "L" + String(i + 1).padStart(2, "0"), act: "A" + Math.min(5, Math.floor(i / 5)), text: "（待写）", refs: [], caption: "" })),
};
const asm = [{ id: "A01", claim: "待填", source: "《》", grade: "T1", quote: "", locator: "", note: "" }];
fs.writeFileSync(path.join(dir, "script.json"), JSON.stringify(script, null, 2));
fs.writeFileSync(path.join(dir, "assertions.json"), JSON.stringify(asm, null, 2));
console.log("脚手架已生成:", dir, "\n下一步: 填 script.json / assertions.json → node scripts/build_audio.mjs", dir);
