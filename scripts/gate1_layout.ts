// 门禁①：布局（重叠/越界/文本估算溢出）+ 内容完整性（refs 可解析、句末标点、镜头-句子对应）
import fs from "node:fs";
import path from "node:path";
import { boxesFor, SAFE, estLines, estWidth, type Box } from "../src/layout";
import { contentSha } from "./content_sha.mjs";

const epId = process.argv[2] || "ep01-family";
const epDir = path.join("episodes", epId);
const sc = JSON.parse(fs.readFileSync(path.join(epDir, "script.json"), "utf8"));
const asm = JSON.parse(fs.readFileSync(path.join(epDir, "assertions.json"), "utf8"));
const v: any[] = [];
let boxes = 0, pairs = 0, texts = 0, scenes = 0, textChars = 0;
const inter = (a: Box, b: Box) => {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0.5 && h > 0.5 ? { w, h } : null;
};
for (const act of sc.acts) for (const shot of act.shots) {
  scenes++;
  const bs = boxesFor(shot.kind, shot.data);
  const leaf = bs.filter((b) => b.kind !== "decor");
  for (const b of leaf) {
    boxes++;
    if (b.x < SAFE.x || b.y < SAFE.y || b.x + b.w > SAFE.x + SAFE.w || b.y + b.h > SAFE.y + SAFE.h) v.push({ scene: shot.id, type: "out-of-safe-area", id: b.id });
    if (b.kind === "text") {
      texts++; textChars += (b.text || "").length;
      const lines = estLines(b);
      if (lines > (b.maxLines || 1)) v.push({ scene: shot.id, type: "text-overflow", id: b.id, text: b.text, estLines: lines, maxLines: b.maxLines, estW: Math.round(estWidth(b.text || "", b.font || 28)), boxW: b.w });
    }
  }
  for (let i = 0; i < leaf.length; i++) for (let j = i + 1; j < leaf.length; j++) {
    const a = leaf[i], c = leaf[j];
    if (a.parent === c.id || c.parent === a.id) continue;
    pairs++;
    const it = inter(a, c);
    if (it) v.push({ scene: shot.id, type: "overlap", a: a.id, b: c.id, px: [Math.round(it.w), Math.round(it.h)] });
  }
}
// 内容完整性
const ids = new Set(asm.map((a: any) => a.id));
const lineIds = new Set(sc.lines.map((l: any) => l.id));
const used = new Set<string>();
for (const l of sc.lines) {
  if (!l.refs || !l.refs.length) v.push({ type: "line-without-refs", line: l.id });
  for (const r of l.refs || []) { used.add(r); if (!ids.has(r)) v.push({ type: "unknown-ref", line: l.id, ref: r }); }
  if (!/[。！？；：—…]$/.test(l.text.trim())) v.push({ type: "line-end-punct", line: l.id });
}
for (const a of asm) {
  if (!["T1", "T2", "T3"].includes(a.grade)) v.push({ type: "bad-grade", id: a.id, grade: a.grade });
  if (a.grade !== "T3" && !a.quote) v.push({ type: "missing-quote-for-primary", id: a.id });
  if (!used.has(a.id)) v.push({ type: "assertion-unused", id: a.id });
}
for (const act of sc.acts) for (const shot of act.shots) for (const lid of shot.lines) if (!lineIds.has(lid)) v.push({ type: "shot-lines-unknown", scene: shot.id, line: lid });
const rec = {
  gate: "gate1-layout", episode: epId, generated_at: new Date().toISOString(), source: "src/layout.ts + src/hex.ts",
  scenes, boxes, text_boxes: texts, pairs_checked: pairs, onscreen_chars: textChars, content_sha: contentSha(epId),
  rules: { overlap: "矩形相交>0 且非父子", safe_area: [SAFE.x, SAFE.y, SAFE.w, SAFE.h], text_width_est: "CJK 1em / ASCII 0.56em，行数=ceil(宽/框宽)", integrity: "refs 必须存在于 assertions；每句以句末标点结尾；非 T3 断言必须带原文摘录；断言不得悬空" },
  violations: v, passed: v.length === 0,
};
const outDir = path.join(epDir, "gates");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "gate1-layout.json"), JSON.stringify(rec, null, 2));
fs.writeFileSync(path.join(outDir, "gate1-layout.txt"), "gate1-layout  " + (rec.passed ? "PASS" : "FAIL") + "\nscenes=" + scenes + " boxes=" + boxes + " text_boxes=" + texts + " pairs=" + pairs + " violations=" + v.length + "\n" + v.map((x) => JSON.stringify(x)).join("\n"));
console.log(rec.passed ? "GATE1 PASS" : "GATE1 FAIL", { scenes, boxes, pairs, violations: v.length });
if (!rec.passed) { console.log(v.slice(0, 20)); process.exitCode = 1; }
