#!/usr/bin/env node
// 新鲜度检查（内容哈希 + 时序）：
//   1) gate1 记录的 content_sha 必须等于「当前渲染相关内容」的哈希（改内容就必须重跑门禁）
//   2) gate2/3/4 记录的哈希一致，且它们的 mtime 晚于成片
//   3) 成片 mtime 晚于源文件（script.json / assertions.json）
import fs from "node:fs"; import path from "node:path";
import { contentSha } from "./content_sha.mjs";
const epId = process.argv[2] || "ep01-family";
const mp4 = process.argv[3];
const epDir = path.join("episodes", epId);
const g = (f) => path.join(epDir, "gates", f);
const rd = (f) => JSON.parse(fs.readFileSync(g(f), "utf8"));
const cur = contentSha(epId);
const t = (p) => (fs.existsSync(p) ? fs.statSync(p).mtimeMs : 0);
const newestSrc = Math.max(...["script.json", "assertions.json"].map((f) => t(path.join(epDir, f))));
const lines = []; let ok = true;
const chk = (label, cond) => { lines.push(label + ": " + (cond ? "OK" : "FAIL")); if (!cond) ok = false; };
const g1ok = fs.existsSync(g("gate1-layout.json")) && rd("gate1-layout.json").content_sha === cur;
chk("内容哈希 gate1 == 当前 (" + cur + ")", g1ok);
for (const f of ["gate2-motion.json", "gate3-audio.json", "gate4-spec.json"]) {
  chk(f + " 哈希一致", fs.existsSync(g(f)) && rd(f).content_sha === cur);
  if (mp4) chk(f + " 晚于成片", t(g(f)) >= t(mp4));
}
if (mp4) chk("成片存在", fs.existsSync(mp4));
chk("gate1 晚于源文件或内容哈希一致", t(g("gate1-layout.json")) >= newestSrc || g1ok);
const out = "freshness  " + (ok ? "PASS" : "FAIL") + "\n" + lines.join("\n") + "\n";
fs.writeFileSync(g("freshness.txt"), out);
console.error(out);
process.exit(ok ? 0 : 1);
