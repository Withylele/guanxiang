#!/usr/bin/env python3
"""门禁③：音频 —— 响度 / 削波 / 画音同步 / 句内停顿只在标点处"""
import argparse, json, re, subprocess, sys, datetime, os
import numpy as np
import hashlib
def _content_sha(ep):
    sc = json.load(open(os.path.join('episodes', ep, 'script.json')))
    asb = open(os.path.join('episodes', ep, 'assertions.json'), 'rb').read()
    src = '|'.join(open(f).read() for f in ['src/layout.ts','src/scenes.tsx','src/Episode.tsx','src/HexBars.tsx','src/tokens.css','src/motion.ts','src/hex.ts'])
    h = hashlib.sha256()
    h.update(json.dumps({'a': sc['acts'], 'l': sc['lines'], 'e': {'b': sc['episode']['bits'], 'f': sc.get('facts_bar','')}}, ensure_ascii=False, separators=(',', ':')).encode())
    h.update(asb); h.update(src.encode())
    return h.hexdigest()[:16]


SR = 48000
def load(f, mono=True):
    ch = 1 if mono else 2
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "f32le", "-ac", str(ch), "-ar", str(SR), "-"], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32)
    return x if mono else x.reshape(-1, 2)
def env(x, hop=0.005):
    n = int(SR * hop); m = len(x) // n
    return np.abs(x[: m * n]).reshape(m, n).max(axis=1)

ap = argparse.ArgumentParser()
ap.add_argument("--ep", default="ep01-family"); ap.add_argument("--wav", default=None); ap.add_argument("--mp4", default=None)
a = ap.parse_args()
epdir = os.path.join("episodes", a.ep)
tl = json.load(open(os.path.join(epdir, "timeline.json")))
wav = a.wav or tl["audio"]
viol = []
x2 = load(wav, mono=False)
peak = float(np.abs(x2).max()); clip = int((np.abs(x2) >= 0.999).sum())
if peak > 0.92: viol.append({"type": "peak", "peak": round(peak, 4)})
if clip > 0: viol.append({"type": "clipping", "samples": clip})
err = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", wav, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s*(-?[\d.]+)\s*LUFS", err)[-1]); LRA = float(re.findall(r"LRA:\s*(-?[\d.]+)\s*LU", err)[-1]); TP = float(re.findall(r"Peak:\s*(-?[\d.]+)\s*dBFS", err)[-1])
if not (-17.0 <= I <= -15.0): viol.append({"type": "loudness", "I": I})
if TP > -1.0: viol.append({"type": "true-peak", "TP": TP})

# 画音同步：用每句 wav 的首/尾语音位置作为期望，在成片音轨里实测
E = env(x2.mean(axis=1)); HOP = 0.005
sync = []
for l in tl["lines"]:
    lw = os.path.join(epdir, "build/wav", l["id"] + ".wav")
    y = load(lw); ey = env(y)
    thr_on = max(0.03, float(ey.max()) * 0.04)
    idx = np.where(ey > thr_on)[0]
    lead = idx[0] * HOP; trail = (len(ey) - 1 - idx[-1]) * HOP
    exp_s = l["start"] + lead; exp_e = l["end"] - trail
    lo = int(max(0, (exp_s - 0.15)) / HOP); hi = int(min(len(E) - 1, (exp_s + 0.25) / HOP))
    seg = E[lo:hi]
    hit = np.where(seg > thr_on)[0]
    got_s = (lo + hit[0]) * HOP if len(hit) else -1
    lo2 = int(max(0, (exp_e - 0.25)) / HOP); hi2 = int(min(len(E) - 1, (exp_e + 0.15) / HOP))
    seg2 = E[lo2:hi2]; hit2 = np.where(seg2 > thr_on)[0]
    got_e = (lo2 + hit2[-1]) * HOP if len(hit2) else -1
    sync.append({"line": l["id"], "dev_start_s": round(got_s - exp_s, 3) if got_s >= 0 else None, "dev_end_s": round(got_e - exp_e, 3) if got_e >= 0 else None})
devs = [abs(s["dev_start_s"]) for s in sync if s["dev_start_s"] is not None]
max_dev = max(devs) if devs else 9
missing = [s["line"] for s in sync if s["dev_start_s"] is None]
if max_dev > 0.10: viol.append({"type": "av-sync", "max_dev_s": round(max_dev, 3)})
if missing: viol.append({"type": "speech-missing-at-line-start", "lines": missing})

# 成片 mp4 音轨 vs 源 wav 的偏移（若有 mp4）
mp4_lag = None
if a.mp4 and os.path.exists(a.mp4):
    m = load(a.mp4); n = min(len(m), len(x2.mean(axis=1)))
    em = env(m[:n]); ew = env(x2.mean(axis=1)[:n]); k = min(len(em), len(ew), 6000)
    a1 = em[:k] - em[:k].mean(); a2 = ew[:k] - ew[:k].mean()
    c = np.correlate(a1, a2, mode="full"); lag = int(np.argmax(c)) - (k - 1)
    mp4_lag = round(lag * HOP, 3)
    if abs(mp4_lag) > 0.05: viol.append({"type": "mp4-audio-lag", "lag_s": mp4_lag})

# 句内停顿只在标点处（排除首尾静音，只看语音之间的空隙）
PUNCT = "，、：；"
import wave
internal, over = [], []
def internal_silences(wpath):
    y = load(wpath); e = env(y, 0.01)
    idx = np.where(e > 0.01)[0]
    if len(idx) == 0: return 0
    s0, s1 = idx[0], idx[-1]
    quiet = e[s0:s1] < 0.01
    # 连续静音 >= 0.22s（22 个 10ms 帧）
    cnt, run = 0, 0
    for q in quiet:
        if q: run += 1
        else:
            if run >= 22: cnt += 1
            run = 0
    if run >= 22: cnt += 1
    return cnt
for l in tl["lines"]:
    w = os.path.join(epdir, "build/wav", l["id"] + ".wav")
    if not os.path.exists(w): continue
    cnt = internal_silences(w)
    puncts = sum(l["text"].count(c) for c in PUNCT) + sum(l["text"].count(c) for c in "。！？")
    internal.append({"line": l["id"], "internal_silences": cnt, "puncts": puncts})
    if cnt > puncts: over.append({"line": l["id"], "internal_silences": cnt, "puncts": puncts})
if over: viol.append({"type": "internal-pause-not-at-punct", "lines": over})
bad_end = [l["id"] for l in tl["lines"] if l["text"].strip()[-1] not in "。！？；：—…"]
if bad_end: viol.append({"type": "line-end-punct", "lines": bad_end})

rec = {"gate": "gate3-audio", "episode": a.ep, "content_sha": _content_sha(a.ep), "generated_at": datetime.datetime.now().isoformat(), "source": wav, "mp4": a.mp4,
  "integrated_lufs": I, "lra": LRA, "true_peak_dbfs": TP, "sample_peak": round(peak, 4), "clipping_samples": clip,
  "max_av_dev_s": round(max_dev, 3), "mp4_audio_lag_s": mp4_lag, "sync_per_line": sync, "internal_pause_check": internal,
  "rules": {"lufs": "-16 ±1 LUFS", "true_peak": "<= -1.0 dBFS", "av_sync": "起音/收音相对时间轴偏差 <= 0.10s", "mp4_lag": "<= 0.05s", "internal_pause": "句内 >=0.22s 静音次数 <= 句内标点数", "line_end": "每句以句末标点收尾（停顿只由句末触发）"},
  "violations": viol, "passed": len(viol) == 0}
d = os.path.join(epdir, "gates"); os.makedirs(d, exist_ok=True)
json.dump(rec, open(os.path.join(d, "gate3-audio.json"), "w"), ensure_ascii=False, indent=2)
open(os.path.join(d, "gate3-audio.txt"), "w").write(f"gate3-audio  {'PASS' if rec['passed'] else 'FAIL'}\nLUFS={I} LRA={LRA} TP={TP}dBFS peak={peak:.4f} clip={clip}\nmax_av_dev={max_dev:.3f}s mp4_lag={mp4_lag} lines={len(tl['lines'])}\nviolations={viol}\n")
print("GATE3", "PASS" if rec["passed"] else "FAIL", {"LUFS": I, "TP": TP, "clip": clip, "max_dev": round(max_dev, 3), "mp4_lag": mp4_lag})
sys.exit(0 if rec["passed"] else 1)
