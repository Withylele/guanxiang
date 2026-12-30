// 门禁①：文字/元素不重叠、不越界、文本估算不溢出（纯几何，无浏览器）
import fs from "node:fs";
import path from "node:path";
import { S, SAFE, estLines, estWidth, type Box } from "../src/layout";

const epId = process.argv[2] || "ep01-family";
const verbose = process.argv.includes("--verbose");
const violations: any[] = [];
const intersect = (a: Box, b: Box) => {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0.5 && h > 0.5 ? { w, h, area: w * h } : null;
};
let checkedBoxes = 0, checkedPairs = 0, textBoxes = 0;
for (const [scene, boxes] of Object.entries(S)) {
  const byId = Object.fromEntries(boxes.map((b) => [b.id, b]));
  const leaf = boxes.filter((b) => b.kind !== "decor");
  for (const b of leaf) {
    checkedBoxes++;
    if (b.x < SAFE.x || b.y < SAFE.y || b.x + b.w > SAFE.x + SAFE.w || b.y + b.h > SAFE.y + SAFE.h)
      violations.push({ scene, type: "out-of-safe-area", id: b.id, box: [b.x, b.y, b.w, b.h] });
    if (b.kind === "text") {
      textBoxes++;
      const lines = estLines(b);
      if (lines > (b.maxLines || 1)) violations.push({ scene, type: "text-overflow", id: b.id, estLines: lines, maxLines: b.maxLines, estW: Math.round(estWidth(b.text || "", b.font || 28)), boxW: b.w });
    }
  }
  for (let i = 0; i < leaf.length; i++) for (let j = i + 1; j < leaf.length; j++) {
    const a = leaf[i], c = leaf[j];
    if (a.parent === c.id || c.parent === a.id) continue;
    checkedPairs++;
    const it = intersect(a, c);
    if (it) violations.push({ scene, type: "overlap", a: a.id, b: c.id, overlapPx: [Math.round(it.w), Math.round(it.h)], area: Math.round(it.area) });
  }
}
const outDir = path.join("episodes", epId === "ep01-family" ? "ep01-family" : epId, "gates");
fs.mkdirSync(outDir, { recursive: true });
const rec = {
  gate: "gate1-layout", episode: epId, generated_at: new Date().toISOString(),
  source: "src/layout.ts", scenes: Object.keys(S).length, boxes: checkedBoxes, text_boxes: textBoxes, pairs_checked: checkedPairs,
  rules: { overlap: "矩形相交面积>0 且非父子包含关系", safe_area: [SAFE.x, SAFE.y, SAFE.w, SAFE.h], text_width_est: "CJK=1em, ASCII=0.56em, 行数=ceil(宽/框宽)" },
  violations, passed: violations.length === 0,
};
fs.writeFileSync(path.join(outDir, "gate1-layout.json"), JSON.stringify(rec, null, 2));
fs.writeFileSync(path.join(outDir, "gate1-layout.txt"), `gate1-layout  ${rec.passed ? "PASS" : "FAIL"}  \nscenes=${rec.scenes} boxes=${rec.boxes} text_boxes=${rec.text_boxes} pairs=${rec.pairs_checked}\nviolations=${violations.length}\n` + violations.map((v) => JSON.stringify(v)).join("\n"));
console.log(rec.passed ? "GATE1 PASS" : "GATE1 FAIL", { boxes: checkedBoxes, pairs: checkedPairs, violations: violations.length });
if (!rec.passed) { console.log(violations.slice(0, 30)); if (verbose) console.log(JSON.stringify(violations, null, 1)); process.exit(1); }
