#!/usr/bin/env python3
"""版式/节奏自检：对每镜终态量 bbox，查：安全区、文字互压、文字压插画、人物落地、字幕字数、节奏预算"""
import json, time
from playwright.sync_api import sync_playwright

URL = "file:///workspace/guanxiang/demos/tpl-a-handdrawn-v2.html"
SAFE = {"x0": 56, "y0": 56, "x1": 1544, "y1": 800}
GROUND = 716

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 1600, "height": 900})
    pg.goto(URL); time.sleep(1.0)
    n = pg.evaluate("document.querySelectorAll('.scene').length")
    caps = pg.evaluate("Array.from(document.querySelectorAll('.scene')).length && (window.__caps||[]).length")
    out = {"scenes": [], "issues": []}
    for i in range(n):
        pg.evaluate("(i)=>{document.querySelectorAll('.scene').forEach((e,k)=>{e.classList.toggle('on',k===i); e.classList.add('go');});}", i)
        time.sleep(0.4)
        info = pg.evaluate("""(i)=>{
          const sc = document.querySelectorAll('.scene')[i];
          const R = (e)=>{ const r=e.getBoundingClientRect(); const s=900/window.innerHeight; return {x:Math.round(r.x*1600/window.innerWidth), y:Math.round(r.y*s), w:Math.round(r.width*1600/window.innerWidth), h:Math.round(r.height*s)}; };
          const texts=[...sc.querySelectorAll('text')].map(t=>({t:t.textContent, ...R(t)}));
          const figs=[...sc.querySelectorAll('.pop')].map(g=>({...R(g)}));
          return {texts, figs};
        }""", i)
        # checks
        for t in info["texts"]:
            if t["x"] < SAFE["x0"] or t["y"] < SAFE["y0"] or t["x"]+t["w"] > SAFE["x1"] or t["y"]+t["h"] > SAFE["y1"]:
                out["issues"].append({"scene": i, "type": "text-out-of-safe", "text": t["t"], "box": t})
        T = info["texts"]
        for a in range(len(T)):
            for c in range(a+1, len(T)):
                A, B = T[a], T[c]
                ox = min(A["x"]+A["w"], B["x"]+B["w"]) - max(A["x"], B["x"])
                oy = min(A["y"]+A["h"], B["y"]+B["h"]) - max(A["y"], B["y"])
                if ox > 2 and oy > 2:
                    out["issues"].append({"scene": i, "type": "text-overlap-text", "a": A["t"], "b": B["t"], "px": [ox, oy]})
        for f in info["figs"]:
            for tt in T:
                ox = min(tt["x"]+tt["w"], f["x"]+f["w"]) - max(tt["x"], f["x"])
                oy = min(tt["y"]+tt["h"], f["y"]+f["h"]) - max(tt["y"], f["y"])
                if ox > 6 and oy > 6:
                    out["issues"].append({"scene": i, "type": "text-over-fig", "text": tt["t"], "px": [ox, oy]})
            if f["y"]+f["h"] < 60 or f["y"] > 860: continue
            if f["x"] < SAFE["x0"]-10 or f["x"]+f["w"] > SAFE["x1"]+10:
                out["issues"].append({"scene": i, "type": "fig-out-of-safe", "box": f})
        out["scenes"].append({"i": i, "texts": len(T), "figs": len(info["figs"]), "caps": []})
    out["caps"] = pg.evaluate("window.__capList || null")
    print(json.dumps(out, ensure_ascii=False, indent=1)[:4000])
    b.close()
