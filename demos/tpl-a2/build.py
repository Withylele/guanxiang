#!/usr/bin/env python3
import re, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent   # demos/
A = ROOT / "assets"

def strip_svg(s):
    s = re.sub(r"<\?xml[^>]*\?>", "", s)
    s = re.sub(r"<!--.*?-->", "", s, flags=re.S)
    s = re.sub(r"<title>.*?</title>", "", s, flags=re.S)
    s = re.sub(r"<desc>.*?</desc>", "", s, flags=re.S)
    s = re.sub(r"<svg[^>]*>", "", s, count=1)
    s = s[: s.rfind("</svg>")]
    return " ".join(s.split())

def peep_part(name, white="var(--yuebai)"):
    p = (A / "peeps" / (name + ".svg")).read_text()
    s = strip_svg(p)
    s = s.replace("#000000", "currentColor").replace("#FFFFFF", white).replace("#ffffff", white)
    return s

def omoji(code):
    p = (A / f"om_{code}.svg").read_text()
    s = strip_svg(p)
    s = s.replace("#000000", "currentColor")
    return s

assets = {
  "peeps": {
    "father": {"body": peep_part("body_Shirt and Coat", white="#B9C6A5"), "head": peep_part("head_Shaved 2"), "face": peep_part("face_Old")},
    "mother": {"body": peep_part("body_Dress"), "head": peep_part("head_Bun"), "face": peep_part("face_Calm")},
    "child":  {"body": peep_part("body_Sporty Tee"), "head": peep_part("head_Short 1"), "face": peep_part("face_Awe")},
  },
  "icons": {
    "fire": omoji("1F525"), "wind": omoji("1F4A8"), "pot": omoji("1F372"),
    "box": omoji("1F4E6"), "steps": omoji("1F463"),
  },
}
tpl = (pathlib.Path(__file__).parent / "template.html").read_text()
tpl = tpl.replace("/*__ASSETS__*/", "const ASSETS = " + json.dumps(assets, ensure_ascii=False) + ";")
tpl = tpl.replace('<script src="./rough.js"></script>', "<script>/* Rough.js 4.6.6 MIT */\n" + (ROOT/"rough.js").read_text() + "\n</script>")
tpl = tpl.replace('<script src="./anime.js"></script>', "<script>/* anime.js 3.2.2 MIT */\n" + (ROOT/"anime.js").read_text() + "\n</script>")
out = ROOT / "tpl-a-handdrawn-v2.html"
out.write_text(tpl)
print("built", out, len(tpl))
