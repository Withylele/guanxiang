#!/usr/bin/env python3
"""门禁②：画面不"死" —— 2fps 采样，相邻帧平均像素差 < thresh 视为静态帧，最长连续静态段 <= max_static 秒"""
import argparse, json, subprocess, sys, datetime, os
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("--mp4", required=True)
ap.add_argument("--ep", default="ep01-family")
ap.add_argument("--fps", type=float, default=2.0)
ap.add_argument("--w", type=int, default=480)
ap.add_argument("--h", type=int, default=270)
ap.add_argument("--thresh", type=float, default=0.0004)
ap.add_argument("--max-static", type=float, default=2.5)
a = ap.parse_args()

raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.mp4, "-vf", f"fps={a.fps},scale={a.w}:{a.h}", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
fr = np.frombuffer(raw, dtype=np.uint8).reshape(-1, a.h, a.w).astype(np.float32) / 255.0
n = len(fr)
diffs = [float(np.abs(fr[i] - fr[i - 1]).mean()) for i in range(1, n)]
thr = a.thresh
static = [d < thr for d in diffs]
runs, cur = [], 0
for i, s in enumerate(static):
    if s: cur += 1
    else:
        if cur: runs.append((i - cur, cur))
        cur = 0
if cur: runs.append((len(static) - cur, cur))
runs_sorted = sorted(runs, key=lambda r: -r[1])
longest = runs_sorted[0][1] / a.fps if runs_sorted else 0.0
viol = [{"start_s": round(start / a.fps, 2), "dur_s": round(l / a.fps, 2)} for start, l in runs_sorted if l / a.fps > a.max_static]
rec = {
  "gate": "gate2-motion", "episode": a.ep, "generated_at": datetime.datetime.now().isoformat(),
  "source": os.path.basename(a.mp4), "sample_fps": a.fps, "frames_sampled": n,
  "thresh_mean_abs_diff": thr, "max_static_s": a.max_static,
  "diff_min": round(min(diffs), 6), "diff_p50": round(float(np.percentile(diffs, 50)), 6), "diff_max": round(max(diffs), 6),
  "static_frames": int(sum(static)), "longest_static_s": round(longest, 2),
  "violations": viol, "passed": len(viol) == 0,
}
d = os.path.join("episodes", a.ep, "gates"); os.makedirs(d, exist_ok=True)
json.dump(rec, open(os.path.join(d, "gate2-motion.json"), "w"), ensure_ascii=False, indent=2)
open(os.path.join(d, "gate2-motion.txt"), "w").write(f"gate2-motion  {'PASS' if rec['passed'] else 'FAIL'}\nframes={n} static={rec['static_frames']} longest_static={longest:.2f}s (limit {a.max_static}s)\ndiff min/p50/max={rec['diff_min']}/{rec['diff_p50']}/{rec['diff_max']}\nviolations={viol}\n")
print("GATE2", "PASS" if rec["passed"] else "FAIL", {k: rec[k] for k in ("frames_sampled", "static_frames", "longest_static_s", "diff_p50")})
sys.exit(0 if rec["passed"] else 1)
