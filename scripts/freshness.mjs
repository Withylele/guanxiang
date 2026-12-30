#!/usr/bin/env node
// 新鲜度检查：门禁记录必须比源文件新；成片必须比门禁记录新
import fs from "node:fs"; import path from "node:path";
const epId = process.argv[2] || "ep01-family";
const epDir = path.join("episodes", epId);
const srcs = ["script.json", "assertions.json"].map((f) => path.join(epDir, f)).concat(["src/layout.ts", "src/Episode.tsx", "src/tokens.css", "src/motion.ts", "src/HexBars.tsx"]);
const gates = ["gate1-layout.json", "gate2-motion.json", "gate3-audio.json", "gate4-spec.json"].map((f) => path.join(epDir, "gates", f));
const mp4 = process.argv[3];
const t = (p) => fs.existsSync(p) ? fs.statSync(p).mtimeMs : 0;
const newestSrc = Math.max(...srcs.map(t));
const lines = []; let ok = true;
for (const g of gates) {
  const gt = t(g); const fresh = gt > newestSrc;
  lines.push(`${path.basename(g)}: ${fs.existsSync(g) ? (fresh ? "OK (新于源)" : "STALE (旧于源)") : "MISSING"}`);
  if (!fresh) ok = false;
}
if (mp4) { const mt = t(mp4); const newestGate = Math.max(...gates.map(t)); const good = mt > newestGate; lines.push(`成片: ${good ? "OK (新于门禁)" : "STALE (旧于门禁)"}`); if (!good) ok = false; }
const out = "freshness  " + (ok ? "PASS" : "FAIL") + "\n" + lines.join("\n") + "\n";
fs.writeFileSync(path.join(epDir, "gates", "freshness.txt"), out);
console.log(out);
process.exit(ok ? 0 : 1);
