#!/usr/bin/env node
// 音频适配层：逐句 TTS（connector）→ wav → 按标点停顿拼接 → 响度归一 → timeline.json
// 用法: node scripts/build_audio.mjs episodes/ep01-family
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";

const epDir = process.argv[2] || "episodes/ep01-family";
const epId = path.basename(epDir);
const script = JSON.parse(fs.readFileSync(path.join(epDir, "script.json"), "utf8"));
const ttsDir = path.join(epDir, "build/tts");
const wavDir = path.join(epDir, "build/wav");
fs.mkdirSync(ttsDir, { recursive: true });
fs.mkdirSync(wavDir, { recursive: true });
fs.mkdirSync("public/audio", { recursive: true });

const key = (l) => crypto.createHash("sha1").update([script.voice.voice_id, script.voice.speed, l.text].join("|")).digest("hex").slice(0, 12);
const metaPath = path.join(ttsDir, "tts.json");
const meta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, "utf8")) : {};

function callConnector(argsObj, argsFile) {
  fs.writeFileSync(argsFile, JSON.stringify(argsObj));
  const out = execFileSync("mcode-tools", ["connector", "call", "connector__matrix__batch_text_to_audio", "--args-file", argsFile], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return JSON.parse(out);
}
function download(nodeId, dest) {
  const out = execFileSync("mcode-tools", ["get_asset_url", nodeId], { encoding: "utf8" });
  const url = JSON.parse(out).download_url;
  execFileSync("curl", ["-sS", "-m", "120", "-o", dest, url]);
}

// 1) 需要合成的句子（缓存命中 = 文本 hash 一致且文件在）
const need = script.lines.filter((l) => {
  const k = key(l);
  const f = path.join(ttsDir, l.id + ".mp3");
  return !(meta[l.id] && meta[l.id].key === k && fs.existsSync(f));
});
for (let i = 0; i < need.length; i += 10) {
  const batch = need.slice(i, i + 10);
  const args = {
    requests: batch.map((l) => ({
      text: l.text,
      voice_id: script.voice.voice_id,
      speed: script.voice.speed,
      emotion: script.voice.emotion || "neutral",
      output_file: l.id + ".mp3",
    })),
  };
  const res = callConnector(args, path.join(ttsDir, "_args.json"));
  if (res.code !== 0 || res.total_failed > 0) throw new Error("TTS 部分失败: " + JSON.stringify(res.failed_items));
  const byName = new Map(res.success_items.map((s) => [s.file_name, s.node_id]));
  for (const l of batch) {
    const nodeId = byName.get(l.id + ".mp3") || res.success_items[batch.indexOf(l)]?.node_id;
    if (!nodeId) throw new Error("no node_id for " + l.id);
    const f = path.join(ttsDir, l.id + ".mp3");
    download(nodeId, f);
    meta[l.id] = { key: key(l), node_id: nodeId, voice: script.voice.voice_id, bytes: fs.statSync(f).size };
    console.log("TTS", l.id, l.text.slice(0, 16));
  }
}
fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2));

// 2) mp3 -> wav 48k mono s16
const probe = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).trim());
for (const l of script.lines) {
  const mp3 = path.join(ttsDir, l.id + ".mp3");
  const wav = path.join(wavDir, l.id + ".wav");
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", mp3, "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", wav]);
  l._dur = probe(wav);
}

// 3) 停顿规则：只在句末标点处停
const pauseOf = (text) => {
  const t = text.trim();
  const last = t.slice(-1);
  if ("。！？".includes(last)) return 0.50;
  if (last === "；" || last === "：") return 0.42;
  if (last === "—" || last === "…") return 0.55;
  return 0.42;
};
const actIndex = Object.fromEntries(script.acts.map((a, i) => [a.id, i]));
let cursor = 0.6; // 片头留白
const timelineLines = [];
for (let i = 0; i < script.lines.length; i++) {
  const l = script.lines[i];
  const next = script.lines[i + 1];
  const start = cursor;
  const end = start + l._dur;
  let pad = pauseOf(l.text);
  if (next && next.act !== l.act) pad += 0.45;
  timelineLines.push({ id: l.id, act: l.act, text: l.text, caption: l.caption, refs: l.refs, start: +start.toFixed(3), end: +end.toFixed(3), pause: +pad.toFixed(3) });
  cursor = end + pad;
}
const totalS = +(cursor + 0.8).toFixed(3);

// 4) 拼接：silence + wav ... → raw.wav
const sil = path.join(wavDir, "_silence.wav");
execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", "0.05", "-c:a", "pcm_s16le", sil]);
const makeSil = (dur, name) => {
  const f = path.join(wavDir, name);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", String(dur), "-c:a", "pcm_s16le", f]);
  return f;
};
const list = [];
list.push(makeSil(0.6, "_lead.wav"));
timelineLines.forEach((tl, i) => {
  list.push(path.join(wavDir, tl.id + ".wav"));
  list.push(makeSil(tl.pause, "_gap_" + i + ".wav"));
});
list.push(makeSil(0.8, "_tail.wav"));
const listFile = path.join(wavDir, "_concat.txt");
fs.writeFileSync(listFile, list.map((f) => "file '" + path.resolve(f).replace(/'/g, "'\\''") + "'").join("\n"));
const rawWav = path.join(epDir, "build/raw.wav");
execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", listFile, "-c:a", "pcm_s16le", rawWav]);

// 5) 响度归一（两遍测量 → 定增益，避免动态压缩改变时长）
const measure = () => {
  const r = execFileSync("ffmpeg", ["-hide_banner", "-nostats", "-i", rawWav, "-af", "loudnorm=I=-16:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  return r;
};
let stderr = "";
try {
  stderr = execFileSync("bash", ["-c", `ffmpeg -hide_banner -nostats -i "${rawWav}" -af loudnorm=I=-16:TP=-1.5:LRA=7:print_format=json -f null - 2>&1`], { encoding: "utf8" });
} catch (e) { stderr = String(e.stdout || e.stderr || e); }
const json = JSON.parse(stderr.slice(stderr.lastIndexOf("{")));
const outWav = path.join("public/audio", epId + ".wav");
execFileSync("ffmpeg", ["-y", "-v", "error", "-i", rawWav, "-af",
  `loudnorm=I=-16:TP=-1.5:LRA=7:measured_I=${json.input_i}:measured_TP=${json.input_tp}:measured_LRA=${json.input_lra}:measured_thresh=${json.input_thresh}:offset=${json.target_offset}:linear=true`,
  "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", outWav]);

// 6) timeline.json
const shots = [];
for (const a of script.acts) {
  for (const s of a.shots) {
    const ls = timelineLines.filter((l) => s.lines.includes(l.id));
    const st = ls[0].start, en = ls[ls.length - 1].end + ls[ls.length - 1].pause;
    shots.push({ id: s.id, act: a.id, start: st, end: en, mid: +((st + en) / 2).toFixed(3), lines: s.lines });
  }
}
const acts = script.acts.map((a) => {
  const ls = timelineLines.filter((l) => l.act === a.id);
  return { id: a.id, name: a.name, start: ls[0].start, end: ls[ls.length - 1].end + ls[ls.length - 1].pause };
});
const timeline = {
  episode: epId, fps: 30, sample_rate: 48000,
  total_s: totalS, total_frames: Math.ceil(totalS * 30),
  audio: outWav, acts, shots, lines: timelineLines,
  tts: { voice_id: script.voice.voice_id, voice_name: script.voice.voice_name, speed: script.voice.speed },
};
fs.writeFileSync(path.join(epDir, "timeline.json"), JSON.stringify(timeline, null, 2));
execFileSync("python3", ["scripts/rms_env.py", epId], { stdio: "inherit" });
console.log("timeline total_s=", totalS, "frames=", timeline.total_frames);
