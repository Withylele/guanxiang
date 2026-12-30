#!/usr/bin/env python3
"""门禁④：成片规格 —— 分辨率 / 帧率 / 帧数 / 时长=预算±5% / 码率 / 音轨"""
import argparse, json, subprocess, sys, datetime, os
import hashlib
def _content_sha(ep):
    sc = json.load(open(os.path.join('episodes', ep, 'script.json')))
    asb = open(os.path.join('episodes', ep, 'assertions.json'), 'rb').read()
    src = '|'.join(open(f).read() for f in ['src/layout.ts','src/scenes.tsx','src/Episode.tsx','src/HexBars.tsx','src/tokens.css','src/motion.ts','src/hex.ts'])
    h = hashlib.sha256()
    h.update(json.dumps({'a': sc['acts'], 'l': sc['lines'], 'e': {'b': sc['episode']['bits'], 'f': sc.get('facts_bar','')}}, ensure_ascii=False, separators=(',', ':')).encode())
    h.update(asb); h.update(src.encode())
    return h.hexdigest()[:16]

ap = argparse.ArgumentParser()
ap.add_argument("--mp4", required=True); ap.add_argument("--ep", default="ep01-family")
a = ap.parse_args()
epdir = os.path.join("episodes", a.ep)
tl = json.load(open(os.path.join(epdir, "timeline.json")))
sc = json.load(open(os.path.join(epdir, "script.json")))
budget = float(sc.get("budget_s", 195))
p = json.loads(subprocess.run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", a.mp4], capture_output=True, text=True).stdout)
v = [s for s in p["streams"] if s["codec_type"] == "video"][0]
au = [s for s in p["streams"] if s["codec_type"] == "audio"]
num, den = map(int, v["r_frame_rate"].split("/")); fps = num / den
dur = float(p["format"]["duration"]); size = os.path.getsize(a.mp4); br = int(p["format"]["bit_rate"])
viol = []
def chk(cond, t, **kw):
    if not cond: viol.append({"type": t, **kw})
chk(v["width"] == 1920 and v["height"] == 1080, "resolution", got=[v["width"], v["height"]])
chk(abs(fps - 30) < 0.01, "fps", got=fps)
chk(int(v["nb_frames"]) == int(tl["total_frames"]), "frame-count", got=v["nb_frames"], want=tl["total_frames"])
chk(v["codec_name"] == "h264", "vcodec", got=v["codec_name"])
chk(v["pix_fmt"] == "yuv420p", "pix_fmt", got=v["pix_fmt"])
chk(abs(dur - budget) / budget <= 0.05, "duration-budget", got=round(dur, 2), budget=budget)
chk(300_000 <= br <= 12_000_000, "bitrate", got=br)
chk(len(au) == 1 and int(au[0]["sample_rate"]) == 48000, "audio-stream", got=[s.get("sample_rate") for s in au])
rec = {"gate": "gate4-spec", "episode": a.ep, "content_sha": _content_sha(a.ep), "generated_at": datetime.datetime.now().isoformat(), "source": os.path.basename(a.mp4),
  "width": v["width"], "height": v["height"], "fps": fps, "frames": int(v["nb_frames"]), "duration_s": round(dur, 3), "budget_s": budget,
  "duration_dev_pct": round((dur - budget) / budget * 100, 2), "bitrate_bps": br, "size_bytes": size, "vcodec": v["codec_name"], "pix_fmt": v["pix_fmt"],
  "audio": [{"codec": s["codec_name"], "sr": s["sample_rate"], "ch": s["channels"]} for s in au], "violations": viol, "passed": len(viol) == 0}
d = os.path.join(epdir, "gates"); os.makedirs(d, exist_ok=True)
json.dump(rec, open(os.path.join(d, "gate4-spec.json"), "w"), ensure_ascii=False, indent=2)
open(os.path.join(d, "gate4-spec.txt"), "w").write(f"gate4-spec  {'PASS' if rec['passed'] else 'FAIL'}\n{v['width']}x{v['height']} {fps}fps frames={rec['frames']} dur={rec['duration_s']}s (budget {budget}s, dev {rec['duration_dev_pct']}%) bitrate={br/1e6:.2f}Mbps size={size/1e6:.1f}MB\nviolations={viol}\n")
print("GATE4", "PASS" if rec["passed"] else "FAIL", {k: rec[k] for k in ("frames", "duration_s", "duration_dev_pct", "bitrate_bps", "size_bytes")})
sys.exit(0 if rec["passed"] else 1)
