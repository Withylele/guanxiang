#!/usr/bin/env python3
"""模板 A v3（白描连环画）构建：裁图→缩图→base64 内联；计算内容包围盒供对位"""
import base64, io, json, pathlib, re
from PIL import Image
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
GEN = ROOT / "assets" / "gen"
OUT = ROOT / "tpl-a-baimiao-v3.html"

def load_scaled(name, max_h):
    im = Image.open(GEN / (name + ".png")).convert("RGB")
    w, h = im.size
    if h > max_h:
        im = im.resize((round(w * max_h / h), max_h), Image.LANCZOS)
    a = np.array(im.convert("L"))
    ys, xs = np.where(a < 236)
    bx, by, bx1, by1 = int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())
    buf = io.BytesIO(); im.save(buf, format="JPEG", quality=88)
    b64 = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()
    meta = {"W": im.width, "H": im.height, "bx": bx, "by": by, "bw": bx1 - bx + 1, "bh": by1 - by + 1}
    return b64, meta

IMG, META = {}, {}
for key, name, mh in [("father","fig_father",760),("mother","fig_mother",760),("child","fig_child",620),("house","house",1000)]:
    IMG[key], META[key] = load_scaled(name, mh)
print({k: (v["W"], v["H"], v["bw"], v["bh"]) for k, v in META.items()})

tpl = (pathlib.Path(__file__).parent / "template_v3.html").read_text()
tpl = tpl.replace("/*__ASSETS__*/", "const ASSETS = " + json.dumps({"icons": {"fire": re.sub(r"\s+", " ", re.sub(r"<\?xml.*?\?>|<svg[^>]*>|</svg>|<title>.*?</title>", "", (ROOT/'assets'/'om_1F525.svg').read_text(), flags=re.S)).replace('#000000','currentColor')}}, ensure_ascii=False) + ";")
tpl = tpl.replace("/*__IMG__*/", "const IMG = " + json.dumps(IMG) + ";\nconst IMG_META = " + json.dumps(META) + ";")
tpl = tpl.replace('<script src="./rough.js"></script>', "<script>/* Rough.js 4.6.6 MIT */\n" + (ROOT/"rough.js").read_text() + "\n</script>")
tpl = tpl.replace('<script src="./anime.js"></script>', "<script>/* anime.js 3.2.2 MIT */\n" + (ROOT/"anime.js").read_text() + "\n</script>")
OUT.write_text(tpl)
print("built", OUT, len(tpl))
