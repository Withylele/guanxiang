import React from "react";
import { staticFile, useCurrentFrame, useVideoConfig, Audio, Sequence, AbsoluteFill } from "remotion";
import { S, SAFE, TOPBAR, PROGRESS, SUBCAP, W, H, type Box } from "./layout";
import { HexBars } from "./HexBars";
import { enter, easeOut, fadeOut, IN, XF, FPS } from "./motion";
import reg from "./registry.json";
import "./tokens.css";

const R = reg as any;
type TL = any;
const TAU = 2 * Math.PI;
const f30 = (s: number) => Math.round(s * FPS);

/* ---------- 基础组件 ---------- */
const In: React.FC<{ frame: number; at?: number; children: React.ReactNode; style?: React.CSSProperties; axis?: "y" | "x"; dist?: number }> = ({ frame, at = 0, children, style, axis = "y", dist = 24 }) => {
  const e = enter(frame, at);
  const tf = axis === "y" ? `translateY(${e.y}px)` : `translateX(${-dist * (1 - easeOut(e.p))}px)`;
  return <div style={{ position: "absolute", opacity: e.o, transform: tf, ...style }}>{children}</div>;
};

const Bx: React.FC<{ b: Box; children?: React.ReactNode; style?: React.CSSProperties; className?: string }> = ({ b, children, style, className }) => (
  <div className={className} style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, ...style }}>{children}</div>
);

const Tag: React.FC<{ children: React.ReactNode; kind?: "t1" | "t2" | "t3" | "warn" | ""; style?: React.CSSProperties }> = ({ children, kind = "", style }) => (
  <span className={`chip ${kind}`} style={{ fontSize: 20, padding: "4px 12px", ...style }}>{children}</span>
);

/* ---------- 常驻框架 ---------- */
const Chrome: React.FC<{ frame: number; tl: TL; script: any }> = ({ frame, tl, script }) => {
  const total = tl.total_frames;
  const p = Math.min(1, frame / total);
  const cur = tl.lines.find((l: any) => frame >= f30(l.start) && frame < f30(l.end + l.pause)) || tl.lines[tl.lines.length - 1];
  const act = tl.acts.find((a: any) => frame >= f30(a.start) && frame < f30(a.end)) || tl.acts[tl.acts.length - 1];
  return (
    <>
      <div style={{ position: "absolute", left: TOPBAR.x, top: TOPBAR.y, width: TOPBAR.w, height: TOPBAR.h, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
          <span style={{ fontFamily: "var(--serif)", fontWeight: 800, fontSize: 30, letterSpacing: ".18em" }}>观象</span>
          <span style={{ fontFamily: "var(--sans)", fontSize: 22, color: "var(--hui)" }}>{script.episode.hexagram} · 第{script.episode.hex_no}卦</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 22, fontFamily: "var(--mono)", fontSize: 20, color: "var(--hui)" }}>
          <span>{act.name}</span>
          <span style={{ color: "var(--dai)" }}>T1 19 · T2 3 · T3 3</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: PROGRESS.x, top: PROGRESS.y, width: PROGRESS.w, height: PROGRESS.h, background: "var(--line)" }}>
        <div style={{ width: PROGRESS.w * p, height: PROGRESS.h, background: "var(--tianqing)" }} />
        <div style={{ position: "absolute", left: PROGRESS.w * p - 2, top: -3, width: 4, height: 9, background: "var(--qiuxiang)" }} />
      </div>
      <div style={{ position: "absolute", left: SUBCAP.x, top: SUBCAP.y, width: SUBCAP.w, height: SUBCAP.h, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "relative", fontFamily: "var(--sans)", fontSize: 34, fontWeight: 500, color: "var(--dai)", background: "rgba(250,251,248,.92)", padding: "10px 26px 14px", borderRadius: 6, border: "1px solid var(--line)", whiteSpace: "nowrap" }}>
          {cur.text}
          <div style={{ position: "absolute", left: 0, bottom: 0, height: 3, width: `${Math.min(1, Math.max(0, (frame - f30(cur.start)) / Math.max(1, f30(cur.end) - f30(cur.start)))) * 100}%`, background: "var(--qiuxiang)" }} />
        </div>
      </div>
    </>
  );
};

/* ---------- 镜头 ---------- */
const Shot: React.FC<{ shot: any; tl: TL; script: any; dur: number }> = ({ shot, tl, script, dur }) => {
  const frame = useCurrentFrame();
  const b = Object.fromEntries(S[shot.id].map((x) => [x.id, x])) as Record<string, Box>;
  const at = (lineId: string) => Math.max(0, f30(tl.lines.find((l: any) => l.id === lineId)!.start - shot.start));
  const out = shot.id === "s10" ? 1 : fadeOut(frame, dur);
  const wipe = Math.min(1, frame / (XF * FPS));
  const clip = `inset(0 0 0 ${(1 - easeOut(wipe)) * 100}%)`;

  const body = (() => {
    switch (shot.id) {
      case "s01": {
        return (
          <>
            <In frame={frame} at={0}><Bx b={b.q1} className="quote" style={{ fontSize: 74, color: "var(--dai)" }}>桃之夭夭，<span style={{ color: "var(--tianqing)" }}>其叶蓁蓁</span>。</Bx></In>
            <In frame={frame} at={at("L02")}><Bx b={b.q2} className="quote" style={{ fontSize: 74 }}>之子于归，<span style={{ color: "var(--qiuxiang)" }}>宜其家人</span>。</Bx></In>
            <In frame={frame} at={at("L03")}><Bx b={b.side} className="card" /></In>
            <In frame={frame} at={at("L03")}><Bx b={b.sideTitle} className="label" style={{ fontSize: 26, letterSpacing: ".06em" }}>《诗经 · 周南 · 桃夭》</Bx></In>
            {[["sideL1", "一章　宜其室家", "L03"], ["sideL2", "二章　宜其家室", "L03"], ["sideL3", "三章　宜其家人", "L03"]].map(([id, t, l], i) => (
              <In key={id} frame={frame} at={at(l) + i * 7}><Bx b={b[id]} style={{ fontFamily: "var(--serif)", fontSize: 36, fontWeight: 600, color: i === 2 ? "var(--qiuxiang)" : "var(--dai)" }}>{t}</Bx></In>
            ))}
            <In frame={frame} at={at("L04")}><Bx b={b.sideTag} style={{ fontSize: 24, color: "var(--hui)" }}>逐章收紧：室家 → 家室 → 家人</Bx></In>
          </>
        );
      }
      case "s02": {
        const lit = frame >= at("L05");
        const hiMap: Record<number, string> = lit ? { 3: "var(--tianqing)", 4: "var(--tianqing)", 5: "var(--tianqing)", 0: "var(--qiuxiang)", 1: "var(--qiuxiang)", 2: "var(--qiuxiang)" } : {};
        return (
          <>
            <In frame={frame} at={0}><Bx b={b.hex} className="card" /></In>
            <Bx b={b.hexName} className="label" style={{ fontSize: 26, letterSpacing: ".04em" }}>家人 · 第37卦</Bx>
            <HexBars bits={[1, 0, 1, 0, 1, 1]} x={252} y={252} w={176} barH={28} gap={34} hiMap={hiMap} />
            {[["上九", "九五", "六四", "九三", "六二", "初九"]][0].map((n, r) => (
              <div key={n} style={{ position: "absolute", left: 150, top: 252 + r * 62 + 4, width: 90, fontFamily: "var(--mono)", fontSize: 20, color: "var(--hui)" }}>{n}</div>
            ))}
            <div style={{ position: "absolute", left: 452, top: 250, width: 3, height: 166, background: "var(--tianqing)" }} />
            <div style={{ position: "absolute", left: 452, top: 436, width: 3, height: 166, background: "var(--songhua)" }} />
            <div style={{ position: "absolute", left: 470, top: 300, width: 150, fontFamily: "var(--mono)", fontSize: 22, color: "var(--tianqing)" }}>上卦 巽</div>
            <div style={{ position: "absolute", left: 470, top: 486, width: 150, fontFamily: "var(--mono)", fontSize: 22, color: "var(--qiuxiang)" }}>下卦 离</div>
            <In frame={frame} at={at("L06")}><Bx b={b.guaci} className="card" /></In>
            <In frame={frame} at={at("L06")}><Bx b={b.guaciText} className="quote" style={{ fontSize: 68 }}>家人：利女贞。</Bx></In>
            <In frame={frame} at={at("L06")}><Bx b={b.guaciTag} className="label" style={{ fontSize: 24, letterSpacing: ".06em" }}>卦辞 · 三个字</Bx></In>
            <In frame={frame} at={at("L06")}><Bx b={b.flow1} className="card" /></In>
            <In frame={frame} at={at("L06")}><Bx b={b.flow1t} className="quote" style={{ fontSize: 40 }}>内卦 · 离</Bx></In>
            <In frame={frame} at={at("L06")}><Bx b={b.flow1s} className="label" style={{ fontSize: 26, letterSpacing: ".04em" }}>火 / 中女</Bx></In>
            <In frame={frame} at={at("L06")}><Bx b={b.flow2} className="card" /></In>
            <In frame={frame} at={at("L06")}><Bx b={b.flow2t} className="quote" style={{ fontSize: 40 }}>外卦 · 巽</Bx></In>
            <In frame={frame} at={at("L06")}><Bx b={b.flow2s} className="label" style={{ fontSize: 26, letterSpacing: ".04em" }}>风 / 长女</Bx></In>
            <In frame={frame} at={at("L06")}><Bx b={b.arrow} style={{ display: "flex", alignItems: "center" }}><svg width={94} height={30}><line x1={0} y1={15} x2={80} y2={15} stroke="var(--qiuxiang)" strokeWidth={3} /><polygon points="80,6 94,15 80,24" fill="var(--qiuxiang)" /></svg></Bx></In>
            <In frame={frame} at={at("L06")}><Bx b={b.xiang} className="card" /></In>
            <In frame={frame} at={at("L06")}><Bx b={b.xiangText} className="quote" style={{ fontSize: 52 }}>象曰：风自火出，家人。</Bx></In>
            <In frame={frame} at={at("L10")}><Bx b={b.xiangTag} style={{ fontFamily: "var(--serif)", fontSize: 28, color: "var(--qiuxiang)" }}>火在内，风在外</Bx></In>
          </>
        );
      }
      case "s03": {
        return (
          <>
            <In frame={frame} at={at("L08")}><Bx b={b.t1} className="quote" style={{ fontSize: 66 }}>女正位乎内，男正位乎外。</Bx></In>
            <In frame={frame} at={at("L08")}><Bx b={b.t2} style={{ fontFamily: "var(--sans)", fontSize: 36, color: "var(--hui)" }}>男女正，天地之大义也。　《彖传》</Bx></In>
            <In frame={frame} at={at("L09")}><Bx b={b.p1} className="card" /></In>
            <In frame={frame} at={at("L09")}><Bx b={b.p1t} className="quote" style={{ fontSize: 42 }}>六二 · 内卦之中</Bx></In>
            <In frame={frame} at={at("L09")}><Bx b={b.p1s} style={{ fontSize: 28, color: "var(--hui)" }}>阴爻居阴位 —— 女正位乎内</Bx></In>
            <In frame={frame} at={at("L09") + 8}><Bx b={b.p2} className="card" /></In>
            <In frame={frame} at={at("L09") + 8}><Bx b={b.p2t} className="quote" style={{ fontSize: 42 }}>九五 · 外卦之中</Bx></In>
            <In frame={frame} at={at("L09") + 8}><Bx b={b.p2s} style={{ fontSize: 28, color: "var(--hui)" }}>阳爻居阳位 —— 男正位乎外</Bx></In>
            <In frame={frame} at={at("L09") + 14}><Bx b={{ ...b.p1, x: 880, y: 500, w: 160, h: 3, kind: "decor" } as Box} style={{ background: "var(--line)" }} /></In>
            <In frame={frame} at={at("L11")}><Bx b={b.x1} className="card" style={{ background: "var(--dai)", borderColor: "var(--dai)" }} /></In>
            <In frame={frame} at={at("L11")}><Bx b={b.x1t} className="quote" style={{ fontSize: 48, color: "var(--yuebai)" }}>君子以言有物，而行有恒。</Bx></In>
            <In frame={frame} at={at("L11")}><Bx b={b.x1s} style={{ fontFamily: "var(--mono)", fontSize: 24, color: "var(--tianqing)" }}>《象传》· T1</Bx></In>
          </>
        );
      }
      case "s04":
      case "s05":
      case "s06": {
        const cur = shot.id === "s04" ? 0 : shot.id === "s05" ? 1 : 2;
        const yaoLine = b.yao.text!;
        const q = b.quoteText.text!;
        const s = b.quoteSrc.text!;
        return (
          <>
            <In frame={frame} at={0}><Bx b={b.strip} className="card" style={{ background: "#EDF2EE" }} /></In>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const x = 270 + i * 176; const isCur = i === cur;
              const c = isCur ? "var(--qiuxiang)" : i < 3 ? "var(--tianqing)" : "var(--dai)";
              const bits = [1, 0, 1, 0, 1, 1];
              return (
                <React.Fragment key={i}>
                  {bits[i] === 1 ? (
                    <div style={{ position: "absolute", left: x, top: 792, width: 132, height: 16, background: c, opacity: isCur ? 1 : 0.42, borderRadius: 2 }} />
                  ) : (
                    <>
                      <div style={{ position: "absolute", left: x, top: 792, width: 50, height: 16, background: c, opacity: isCur ? 1 : 0.42, borderRadius: 2 }} />
                      <div style={{ position: "absolute", left: x + 82, top: 792, width: 50, height: 16, background: c, opacity: isCur ? 1 : 0.42, borderRadius: 2 }} />
                    </>
                  )}
                  <div style={{ position: "absolute", left: x, top: 824, width: 132, fontFamily: "var(--mono)", fontSize: 20, color: isCur ? "var(--qiuxiang)" : "var(--hui)" }}>{["初九", "六二", "九三", "六四", "九五", "上九"][i]}</div>
                  {i === 0 && <div style={{ position: "absolute", left: x, top: 862, width: 360, fontFamily: "var(--sans)", fontSize: 20, color: "var(--hui)" }}>下卦 · 离（内）</div>}
                  {i === 3 && <div style={{ position: "absolute", left: x, top: 862, width: 360, fontFamily: "var(--sans)", fontSize: 20, color: "var(--hui)" }}>上卦 · 巽（外）</div>}
                </React.Fragment>
              );
            })}
            <Bx b={b.stripNote} style={{ fontFamily: "var(--sans)", fontSize: 30, color: "var(--dai)", fontWeight: 500 }}>{b.stripNote.text}</Bx>
            <In frame={frame} at={0}><Bx b={b.yao} className="quote" style={{ fontSize: b.yao.font }}>{yaoLine}</Bx></In>
            <In frame={frame} at={at("L12") > 0 ? Math.min(at("L12"), 60) : 0}><Bx b={b.quote} className="card" style={{ background: "var(--dai)", borderColor: "var(--dai)" }} /></In>
            <In frame={frame} at={60}><Bx b={b.quoteText} className="quote" style={{ fontSize: 46, color: "var(--yuebai)" }}>「{q}」</Bx></In>
            <In frame={frame} at={90}><Bx b={b.quoteSrc} style={{ fontFamily: "var(--mono)", fontSize: 24, color: "var(--tianqing)" }}>{s}</Bx></In>
            <In frame={frame} at={at(shot.lines[1] || shot.lines[0])}><Bx b={b.side} className="card" /></In>
            <In frame={frame} at={at(shot.lines[1] || shot.lines[0])}><Bx b={b.sideT} className="quote" style={{ fontSize: b.sideT.font }}>{b.sideT.text}</Bx></In>
            <In frame={frame} at={at(shot.lines[1] || shot.lines[0]) + 10}><Bx b={b.sideS} style={{ fontSize: 28, color: "var(--hui)" }}>{b.sideS.text}</Bx></In>
          </>
        );
      }
      case "s07": {
        return (
          <>
            <In frame={frame} at={0}><Bx b={b.c1} className="card" /></In>
            <In frame={frame} at={0}><Bx b={b.c1t} className="quote" style={{ fontSize: 54 }}>六四：富家，大吉。</Bx></In>
            <In frame={frame} at={at("L23")}><Bx b={b.c2} className="card" /></In>
            <In frame={frame} at={at("L23")}><Bx b={b.c2t} className="quote" style={{ fontSize: 50 }}>九五：王假有家，勿恤，吉。</Bx></In>
            <In frame={frame} at={at("L24")}><Bx b={b.warn} style={{ border: "1.5px solid var(--qiuxiang)", background: "#FBF4E6", borderRadius: 6 }} /></In>
            <In frame={frame} at={at("L24")}><Bx b={b.warnT} style={{ fontSize: 32, color: "var(--qiuxiang)", fontFamily: "var(--sans)" }}>「假」古注两读：至 / 大　存疑，不定论</Bx></In>
            <In frame={frame} at={at("L23")}><Bx b={b.q} className="card" style={{ background: "var(--dai)", borderColor: "var(--dai)" }} /></In>
            <In frame={frame} at={at("L23")}><Bx b={b.qT} className="quote" style={{ fontSize: 52, color: "var(--yuebai)" }}>「大姒嗣徽音，则百斯男。」</Bx></In>
            <In frame={frame} at={at("L23")}><Bx b={b.qS} style={{ fontFamily: "var(--mono)", fontSize: 24, color: "var(--tianqing)" }}>《诗经 · 大雅 · 思齐》· T1</Bx></In>
            <In frame={frame} at={at("L24")}><Bx b={b.note} className="card" /></In>
            <In frame={frame} at={at("L24")}><Bx b={b.noteT} className="quote" style={{ fontSize: 40 }}>文王之家：女正位乎内</Bx></In>
            <In frame={frame} at={at("L24") + 8}><Bx b={b.noteS} style={{ fontSize: 26, color: "var(--hui)" }}>与六二、九五的「正位」互证</Bx></In>
          </>
        );
      }
      case "s08": {
        return (
          <>
            <In frame={frame} at={0}><Bx b={b.yao} className="quote" style={{ fontSize: 62 }}>上九：有孚威如，终吉。</Bx></In>
            <In frame={frame} at={at("L26") > 40 ? at("L26") - 40 : 0}><Bx b={b.a} className="card" /></In>
            <In frame={frame} at={at("L26") > 40 ? at("L26") - 40 : 0}><Bx b={b.aT} className="quote" style={{ fontSize: 46 }}>有孚 · 诚信</Bx></In>
            <In frame={frame} at={at("L26")}><Bx b={b.aS} style={{ fontSize: 24, color: "var(--hui)" }}>有孚威如，终吉（《周易·家人·上九》）</Bx></In>
            <In frame={frame} at={at("L26")}><Bx b={b.b} className="card" /></In>
            <In frame={frame} at={at("L26")}><Bx b={b.bT} className="quote" style={{ fontSize: 46 }}>威如 · 威严</Bx></In>
            <In frame={frame} at={at("L26") + 12}><Bx b={b.bS} style={{ fontSize: 26, color: "var(--hui)" }}>这个家才立得住</Bx></In>
          </>
        );
      }
      case "s09": {
        const cards = [
          ["k1", "初九 → 风山渐", "序：一步一步来", [0, 0, 1, 0, 1, 1], "L28"],
          ["k2", "六二 → 风天小畜", "积：一点一点积", [1, 1, 1, 0, 1, 1], "L29"],
          ["k3", "九三 → 风雷益", "增：严是为了增", [1, 0, 0, 0, 1, 1], "L30"],
          ["k4", "六四 → 天火同人", "和：走出去和人同", [1, 0, 1, 1, 1, 1], "L31"],
          ["k5", "九五 → 山火贲", "文：有文，有样子", [1, 0, 1, 0, 0, 1], "L32"],
          ["k6", "上九 → 水火既济", "成：家道成了", [1, 0, 1, 0, 1, 0], "L33"],
        ] as any[];
        return (
          <>
            <In frame={frame} at={0}><Bx b={b.srcHex} className="card" /></In>
            <Bx b={b.srcT} className="label" style={{ fontSize: 26, letterSpacing: ".04em" }}>本卦 · 家人</Bx>
            <HexBars bits={[1, 0, 1, 0, 1, 1]} x={146} y={262} w={260} barH={20} gap={22} />
            {cards.map(([id, t, c, bits, L], i) => {
              const atF = at(L);
              return (
                <React.Fragment key={id}>
                  <In frame={frame} at={atF}><Bx b={b[id]} className="card" /></In>
                  <In frame={frame} at={atF}>
                    <HexBars bits={bits} x={b[id].x + 288} y={b[id].y + 34} w={96} barH={8} gap={9} hi={[i]} />
                  </In>
                  <In frame={frame} at={atF}><Bx b={{ ...b[id], x: b[id].x + 28, y: b[id].y + 36, w: 250, h: 44, kind: "text" }} style={{ fontFamily: "var(--serif)", fontSize: 30, fontWeight: 700 }}>{t}</Bx></In>
                  <In frame={frame} at={atF}><Bx b={{ ...b[id], x: b[id].x + 28, y: b[id].y + 102, w: 250, h: 44, kind: "text" }} style={{ fontFamily: "var(--sans)", fontSize: 26, color: "var(--hui)" }}>{c}</Bx></In>
                </React.Fragment>
              );
            })}
          </>
        );
      }
      case "s09b": {
        return (
          <>
            <In frame={frame} at={0}><Bx b={b.kui} className="card" style={{ background: "var(--dai)", borderColor: "var(--dai)" }} /></In>
            <In frame={frame} at={0}><Bx b={b.kuiT} className="quote" style={{ fontSize: 60, color: "var(--yuebai)" }}>家道穷必乖，故受之以睽。</Bx></In>
            <In frame={frame} at={at("L35")}><Bx b={b.kuiS} className="quote" style={{ fontSize: 34, color: "var(--tianqing)" }}>睽者，乖也。——《序卦传》</Bx></In>
            <In frame={frame} at={0}><Bx b={b.kuiN} style={{ fontSize: 32, color: "var(--songhua)" }}>同一家人，正着看是家，倒着看是睽</Bx></In>
            <HexBars bits={[1, 0, 1, 0, 1, 1]} x={1200} y={250} w={160} barH={13} gap={14} color="var(--tianqing)" />
            <HexBars bits={[1, 1, 0, 1, 0, 1]} x={1500} y={250} w={160} barH={13} gap={14} color="var(--songhua)" />
            <div style={{ position: "absolute", left: 1380, top: 330, fontFamily: "var(--mono)", fontSize: 30, color: "var(--yuebai)" }}>↕</div>
            <In frame={frame} at={at("L36")}><Bx b={b.lab1} style={{ fontFamily: "var(--mono)", fontSize: 24, color: "var(--tianqing)" }}>家人 · 正看</Bx></In>
            <In frame={frame} at={at("L36")}><Bx b={b.lab2} style={{ fontFamily: "var(--mono)", fontSize: 24, color: "var(--songhua)" }}>睽 · 倒置</Bx></In>
          </>
        );
      }
      case "s10": {
        return (
          <>
            <In frame={frame} at={0}><Bx b={b.big} className="quote" style={{ fontSize: 100, letterSpacing: ".06em" }}>言有物，行有恒。</Bx></In>
            <In frame={frame} at={at("L38")}><Bx b={b.end} className="card" style={{ background: "var(--dai)", borderColor: "var(--dai)" }} /></In>
            <In frame={frame} at={at("L38")}><Bx b={b.endT} className="quote" style={{ fontSize: 34, color: "var(--yuebai)" }}>观象 · 一卦一故事 · 第37卦 家人</Bx></In>
            <In frame={frame} at={at("L38")}><Bx b={b.endS} style={{ fontSize: 24, color: "var(--tianqing)", fontFamily: "var(--mono)" }}>来源：周易正义 · 诗经 · 颜氏家训 · 后汉书 · 序卦传</Bx></In>
            <In frame={frame} at={at("L38") + 10}><Bx b={b.endC} style={{ fontSize: 24, color: "var(--hui)", fontFamily: "var(--sans)" }}>经典讲读，不构成占卜、预测或任何决策建议；引文以通行本为底本</Bx></In>
          </>
        );
      }
      default:
        return null;
    }
  })();

  return (
    <div style={{ position: "absolute", inset: 0, opacity: out, clipPath: clip }}>
      <div style={{ position: "absolute", inset: 0, background: "var(--yuebai)" }} />
      {body}
    </div>
  );
};

/* ---------- 根 ---------- */
export const Episode: React.FC<{ epId?: string }> = ({ epId }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const key = epId && R[epId] ? epId : Object.keys(R)[0];
  const ep = R[key];
  const { script, timeline } = ep;
  return (
    <AbsoluteFill>
      <Audio src={staticFile(`audio/${timeline.episode}.wav`)} />
      <div className="stage">
        <div style={{ position: "absolute", inset: 0, zIndex: 5, pointerEvents: "none" }}>
          <Chrome frame={frame} tl={timeline} script={script} />
        </div>
        {timeline.shots.map((s: any) => {
          const from = f30(s.start);
          const to = Math.min(durationInFrames, f30(s.end));
          return (
            <Sequence key={s.id} from={from} durationInFrames={Math.max(1, to - from)}>
              <Shot shot={s} tl={timeline} script={script} dur={to - from} />
            </Sequence>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
