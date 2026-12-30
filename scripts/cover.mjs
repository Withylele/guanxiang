#!/usr/bin/env node
// 渲染封面（Cover 合成）→ out/render/cover.png
import path from "node:path"; import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
const epId = process.argv[2] || "ep01-family";
const script = JSON.parse(fs.readFileSync(path.join("episodes", epId, "script.json"), "utf8"));
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const tl = JSON.parse(fs.readFileSync(path.join("episodes", epId, "timeline.json"), "utf8"));
const mm = String(Math.floor(tl.total_s / 60)).padStart(2, "0") + ":" + String(Math.floor(tl.total_s % 60)).padStart(2, "0");
const inputProps = { epId, ...script.episode, bits: script.episode.bits, durText: mm };
const composition = await selectComposition({ serveUrl, id: "Cover", inputProps });
fs.mkdirSync("out/render", { recursive: true });
await renderStill({ composition, serveUrl, output: "out/render/cover.png", frame: 0, inputProps, imageFormat: "png" });
console.log("cover ok");
