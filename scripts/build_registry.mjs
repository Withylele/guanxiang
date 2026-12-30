#!/usr/bin/env node
// 扫描 episodes/*/script.json + timeline.json，生成 src/registry.json
import fs from "node:fs";
import path from "node:path";
const reg = {};
for (const d of fs.readdirSync("episodes")) {
  const dir = path.join("episodes", d);
  const sp = path.join(dir, "script.json"), tp = path.join(dir, "timeline.json");
  if (!fs.existsSync(sp) || !fs.existsSync(tp)) continue;
  reg[d] = { script: JSON.parse(fs.readFileSync(sp, "utf8")), timeline: JSON.parse(fs.readFileSync(tp, "utf8")) };
}
fs.writeFileSync("src/registry.json", JSON.stringify(reg, null, 1));
console.log("registry:", Object.keys(reg).join(", "));
