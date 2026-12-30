#!/usr/bin/env python3
"""抽帧总览：每镜一帧（中点取自 timeline），拼成 2 列网格并标注镜号/时间码/帧号"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
ep = sys.argv[1] if len(sys.argv) > 1 else "ep01-family"
tl = json.load(open(f"episodes/{ep}/timeline.json"))
st = json.load(open(f"episodes/{ep}/build/stills/stills.json"))
cols, tw, th, pad, cap = 2, 900, 506, 20, 56
rows = (len(st) + cols - 1) // cols
W = cols * tw + (cols + 1) * pad
H = rows * (th + cap + pad) + pad
sheet = Image.new("RGB", (W, H), (242, 244, 240))
d = ImageDraw.Draw(sheet)
try:
    f = ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", 26)
except Exception:
    f = ImageFont.load_default()
for i, s in enumerate(st):
    im = Image.open(s["output"]).convert("RGB").resize((tw, th), Image.LANCZOS)
    x = pad + (i % cols) * (tw + pad); y = pad + (i // cols) * (th + cap + pad)
    sheet.paste(im, (x, y + cap))
    shot = next(k for k in tl["shots"] if k["id"] == s["shot"])
    label = f"{s['shot'].upper()}  ·  {shot['start']:.1f}s–{shot['end']:.1f}s  ·  mid {shot['mid']:.1f}s  ·  frame {s['frame']}"
    d.text((x + 4, y + 12), label, fill=(34, 50, 58), font=f)
os.makedirs("out/render", exist_ok=True)
out = f"out/render/overview-{ep}.png"
sheet.save(out, optimize=True)
print(out, sheet.size)
