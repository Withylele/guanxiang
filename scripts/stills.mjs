#!/usr/bin/env node
// 抽帧：每镜中点一帧（中点由 timeline 计算）→ out/render/stills/*.png，并拼总览图
import path from "node:path"; import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
const epId = process.argv[2] || "ep01-family";
const tl = JSON.parse(fs.readFileSync(path.join("episodes", epId, "timeline.json"), "utf8"));
const outDir = path.join("episodes", epId, "build/stills"); fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const inputProps = { epId };
const composition = await selectComposition({ serveUrl, id: "Episode", inputProps });
const files = [];
for (const s of tl.shots) {
  const frame = Math.round(s.mid * tl.fps);
  const output = path.join(outDir, `${s.id}.png`);
  await renderStill({ composition, serveUrl, output, frame, inputProps, imageFormat: "png" });
  files.push({ shot: s.id, frame, output });
  console.log("still", s.id, frame);
}
fs.writeFileSync(path.join(outDir, "stills.json"), JSON.stringify(files, null, 2));
