#!/usr/bin/env python3
"""把成片音轨的 30fps 能量包络写回 timeline.json（rms 数组，0..1），供画面上的朗读电平条驱动。"""
import json, subprocess, sys, os
import numpy as np
ep = sys.argv[1] if len(sys.argv) > 1 else "ep01-family"
epdir = os.path.join("episodes", ep)
tl = json.load(open(os.path.join(epdir, "timeline.json")))
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", tl["audio"], "-f", "f32le", "-ac", "1", "-ar", "48000", "-"], capture_output=True).stdout
x = np.frombuffer(raw, dtype=np.float32)
fps = tl["fps"]; hop = 48000 // fps; n = len(x) // hop
e = np.sqrt((x[: n * hop].reshape(n, hop) ** 2).mean(axis=1))
p95 = float(np.percentile(e, 95)) or 1.0
rms = np.clip(e / p95, 0, 1)
tl["rms"] = [round(float(v), 3) for v in rms]
json.dump(tl, open(os.path.join(epdir, "timeline.json"), "w"), ensure_ascii=False, indent=2)
print("rms frames:", len(tl["rms"]), "p95:", round(p95, 4))
