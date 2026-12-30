// 内容哈希：渲染相关字段 + 台账 + src 组件源码（不含发布元数据）
import fs from "node:fs"; import crypto from "node:crypto";
export const contentSha = (epId) => {
  const sc = JSON.parse(fs.readFileSync("episodes/" + epId + "/script.json", "utf8"));
  const as = fs.readFileSync("episodes/" + epId + "/assertions.json");
  const src = ["src/layout.ts", "src/scenes.tsx", "src/Episode.tsx", "src/HexBars.tsx", "src/tokens.css", "src/motion.ts", "src/hex.ts"].map((f) => fs.readFileSync(f, "utf8")).join("|");
  return crypto.createHash("sha256").update(JSON.stringify({ a: sc.acts, l: sc.lines, e: { b: sc.episode.bits, f: sc.facts_bar } })).update(as).update(src).digest("hex").slice(0, 16);
};
