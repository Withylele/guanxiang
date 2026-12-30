import React from "react";
import { type Box } from "./layout";
import { enter, easeOut } from "./motion";
import { HexBars } from "./HexBars";
import { byBits, flip, invert, yaoLabel } from "./hex";
import { gridTitle } from "./layout";

export const In: React.FC<{ frame: number; at?: number; children: React.ReactNode; style?: React.CSSProperties; axis?: "y" | "x"; dist?: number }> = ({ frame, at = 0, children, style, axis = "y", dist = 24 }) => {
  const e = enter(frame, at);
  const tf = axis === "y" ? "translateY(" + e.y + "px)" : "translateX(" + -dist * (1 - easeOut(e.p)) + "px)";
  return <div style={{ position: "absolute", opacity: e.o, transform: tf, ...style }}>{children}</div>;
};
export const Bx: React.FC<{ b: Box; children?: React.ReactNode; style?: React.CSSProperties; className?: string }> = ({ b, children, style, className }) => (
  <div className={className} style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, ...style }}>{children}</div>
);
const Hi: React.FC<{ b: Box; text: string; hi?: string; color?: string; style?: React.CSSProperties }> = ({ b, text, hi, color = "var(--qiuxiang)", style }) => {
  if (!hi || !text.includes(hi)) return <Bx b={b} className="quote" style={{ fontSize: b.font, ...style }}>{text}</Bx>;
  const i = text.indexOf(hi);
  return (
    <Bx b={b} className="quote" style={{ fontSize: b.font, ...style }}>
      {text.slice(0, i)}<span style={{ color }}>{hi}</span>{text.slice(i + hi.length)}
    </Bx>
  );
};

type P = { kind: string; d: any; b: Record<string, Box>; frame: number; dur: number; at: (id: string) => number; lines: string[]; meta: any };

export const SceneBody: React.FC<P> = ({ kind, d, b, frame, at, lines, meta }) => {
  switch (kind) {
    case "quoteHero": {
      const qAt = 0;
      return (
        <>
          <In frame={frame} at={qAt}><Hi b={b.q1} text={d.q1} hi={d.q1hi} color="var(--tianqing)" /></In>
          <In frame={frame} at={qAt + 26}><Hi b={b.q2} text={d.q2} hi={d.q2hi} /></In>
          <In frame={frame} at={qAt + 8}><Bx b={b.side} className="card" /></In>
          <In frame={frame} at={qAt + 8}><Bx b={b.sideTitle} className="label" style={{ fontSize: 26, letterSpacing: ".06em" }}>{d.sideTitle}</Bx></In>
          {[1, 2, 3].map((n, i) => (
            <In key={n} frame={frame} at={qAt + 8 + i * 7}><Bx b={b["sideL" + n]} style={{ fontFamily: "var(--serif)", fontSize: 36, fontWeight: 600, color: i === d.sideHi ? "var(--qiuxiang)" : "var(--dai)" }}>{d.sideItems[i]}</Bx></In>
          ))}
          <In frame={frame} at={qAt + 40}><Bx b={b.sideTag} style={{ fontSize: 24, color: "var(--hui)" }}>{d.sideTag}</Bx></In>
        </>
      );
    }
    case "hexHero": {
      const lit = frame >= at(lines[1] || lines[0]);
      const hiMap: Record<number, string> = lit ? { 3: "var(--tianqing)", 4: "var(--tianqing)", 5: "var(--tianqing)", 0: "var(--qiuxiang)", 1: "var(--qiuxiang)", 2: "var(--qiuxiang)" } : {};
      const names = [0, 1, 2, 3, 4, 5].map((i) => yaoLabel(meta.bits, i));
      return (
        <>
          <In frame={frame} at={0}><Bx b={b.hex} className="card" /></In>
          <Bx b={b.hexName} className="label" style={{ fontSize: 26, letterSpacing: ".04em" }}>{d.name} · 第{d.hexNo}卦</Bx>
          <HexBars bits={meta.bits} x={252} y={252} w={176} barH={28} gap={34} hiMap={hiMap} />
          {[5, 4, 3, 2, 1, 0].map((li, r) => (
            <div key={li} style={{ position: "absolute", left: 150, top: 252 + r * 62 + 4, width: 90, fontFamily: "var(--mono)", fontSize: 20, color: "var(--hui)" }}>{names[li]}</div>
          ))}
          <div style={{ position: "absolute", left: 452, top: 250, width: 3, height: 166, background: "var(--tianqing)" }} />
          <div style={{ position: "absolute", left: 452, top: 436, width: 3, height: 166, background: "var(--songhua)" }} />
          <div style={{ position: "absolute", left: 470, top: 300, width: 150, fontFamily: "var(--mono)", fontSize: 22, color: "var(--tianqing)" }}>上卦 {d.upper.n}</div>
          <div style={{ position: "absolute", left: 470, top: 486, width: 150, fontFamily: "var(--mono)", fontSize: 22, color: "var(--qiuxiang)" }}>下卦 {d.lower.n}</div>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.guaci} className="card" /></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.guaciText} className="quote" style={{ fontSize: 68 }}>{d.guaci}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.guaciTag} className="label" style={{ fontSize: 24, letterSpacing: ".06em" }}>{d.guaciTag}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.flow1} className="card" /></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.flow1t} className="quote" style={{ fontSize: 40 }}>{d.lower.t}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.flow1s} className="label" style={{ fontSize: 26, letterSpacing: ".04em" }}>{d.lower.s}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.flow2} className="card" /></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.flow2t} className="quote" style={{ fontSize: 40 }}>{d.upper.t}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.flow2s} className="label" style={{ fontSize: 26, letterSpacing: ".04em" }}>{d.upper.s}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.arrow} style={{ display: "flex", alignItems: "center" }}><svg width={94} height={30}><line x1={0} y1={15} x2={80} y2={15} stroke="var(--qiuxiang)" strokeWidth={3} /><polygon points="80,6 94,15 80,24" fill="var(--qiuxiang)" /></svg></Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.xiang} className="card" /></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.xiangText} className="quote" style={{ fontSize: 52 }}>{d.xiang}</Bx></In>
          <In frame={frame} at={at(lines[3] || lines[1] || lines[0])}><Bx b={b.xiangTag} style={{ fontFamily: "var(--serif)", fontSize: 28, color: "var(--qiuxiang)" }}>{d.xiangTag}</Bx></In>
        </>
      );
    }
    case "twoPanel":
      return (
        <>
          <In frame={frame} at={at(lines[0])}><Bx b={b.t1} className="quote" style={{ fontSize: 66 }}>{d.head}</Bx></In>
          <In frame={frame} at={at(lines[0])}><Bx b={b.t2} style={{ fontFamily: "var(--sans)", fontSize: 36, color: "var(--hui)" }}>{d.sub}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.p1} className="card" /></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.p1t} className="quote" style={{ fontSize: 42 }}>{d.p1.t}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.p1s} style={{ fontSize: 28, color: "var(--hui)" }}>{d.p1.s}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0]) + 8}><Bx b={b.p2} className="card" /></In>
          <In frame={frame} at={at(lines[1] || lines[0]) + 8}><Bx b={b.p2t} className="quote" style={{ fontSize: 42 }}>{d.p2.t}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0]) + 8}><Bx b={b.p2s} style={{ fontSize: 28, color: "var(--hui)" }}>{d.p2.s}</Bx></In>
          <In frame={frame} at={at(lines[lines.length - 1])}><Bx b={b.x1} className="card" style={{ background: "var(--dai)", borderColor: "var(--dai)" }} /></In>
          <In frame={frame} at={at(lines[lines.length - 1])}><Bx b={b.x1t} className="quote" style={{ fontSize: 48, color: "var(--yuebai)" }}>{d.banner.t}</Bx></In>
          <In frame={frame} at={at(lines[lines.length - 1])}><Bx b={b.x1s} style={{ fontFamily: "var(--mono)", fontSize: 24, color: "var(--tianqing)" }}>{d.banner.s}</Bx></In>
        </>
      );
    case "yaoScene": {
      const cur = d.cur;
      const bits = meta.bits;
      return (
        <>
          <In frame={frame} at={0}><Bx b={b.strip} className="card" style={{ background: "#EDF2EE" }} /></In>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const x = 270 + i * 176; const isCur = i === cur;
            const c = isCur ? "var(--qiuxiang)" : i < 3 ? "var(--tianqing)" : "var(--dai)";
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
                <div style={{ position: "absolute", left: x, top: 824, width: 132, fontFamily: "var(--mono)", fontSize: 20, color: isCur ? "var(--qiuxiang)" : "var(--hui)" }}>{yaoLabel(bits, i)}</div>
                {i === 0 && <div style={{ position: "absolute", left: x, top: 862, width: 360, fontFamily: "var(--sans)", fontSize: 20, color: "var(--hui)" }}>下卦 · {d.lowerName}（内）</div>}
                {i === 3 && <div style={{ position: "absolute", left: x, top: 862, width: 360, fontFamily: "var(--sans)", fontSize: 20, color: "var(--hui)" }}>上卦 · {d.upperName}（外）</div>}
              </React.Fragment>
            );
          })}
          <Bx b={b.stripNote} style={{ fontFamily: "var(--sans)", fontSize: 30, color: "var(--dai)", fontWeight: 500 }}>{d.note}</Bx>
          <In frame={frame} at={0}><Bx b={b.yao} className="quote" style={{ fontSize: b.yao.font }}>{d.yao}</Bx></In>
          <In frame={frame} at={60}><Bx b={b.quote} className="card" style={{ background: "var(--dai)", borderColor: "var(--dai)" }} /></In>
          <In frame={frame} at={60}><Bx b={b.quoteText} className="quote" style={{ fontSize: b.quoteText.font, color: "var(--yuebai)" }}>「{d.quote.t}」</Bx></In>
          <In frame={frame} at={90}><Bx b={b.quoteSrc} style={{ fontFamily: "var(--mono)", fontSize: 24, color: "var(--tianqing)" }}>{d.quote.src}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.side} className="card" /></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.sideT} className="quote" style={{ fontSize: b.sideT.font }}>{d.side.t}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0]) + 10}><Bx b={b.sideS} style={{ fontSize: 28, color: "var(--hui)" }}>{d.side.s}</Bx></In>
        </>
      );
    }
    case "dualYao":
      return (
        <>
          <In frame={frame} at={0}><Bx b={b.c1} className="card" /></In>
          <In frame={frame} at={0}><Bx b={b.c1t} className="quote" style={{ fontSize: b.c1t.font }}>{d.c1}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.c2} className="card" /></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.c2t} className="quote" style={{ fontSize: b.c2t.font }}>{d.c2}</Bx></In>
          <In frame={frame} at={at(lines[2] || lines[0])}><Bx b={b.warn} style={{ border: "1.5px solid var(--qiuxiang)", background: "#FBF4E6", borderRadius: 6 }} /></In>
          <In frame={frame} at={at(lines[2] || lines[0])}><Bx b={b.warnT} style={{ fontSize: 32, color: "var(--qiuxiang)", fontFamily: "var(--sans)" }}>{d.warn}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.q} className="card" style={{ background: "var(--dai)", borderColor: "var(--dai)" }} /></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.qT} className="quote" style={{ fontSize: 52, color: "var(--yuebai)" }}>「{d.quote.t}」</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.qS} style={{ fontFamily: "var(--mono)", fontSize: 24, color: "var(--tianqing)" }}>{d.quote.src}</Bx></In>
          <In frame={frame} at={at(lines[2] || lines[0])}><Bx b={b.note} className="card" /></In>
          <In frame={frame} at={at(lines[2] || lines[0])}><Bx b={b.noteT} className="quote" style={{ fontSize: 40 }}>{d.note.t}</Bx></In>
          <In frame={frame} at={at(lines[2] || lines[0]) + 8}><Bx b={b.noteS} style={{ fontSize: 26, color: "var(--hui)" }}>{d.note.s}</Bx></In>
        </>
      );
    case "singleYao":
      return (
        <>
          <In frame={frame} at={0}><Bx b={b.yao} className="quote" style={{ fontSize: 62 }}>{d.yao}</Bx></In>
          <In frame={frame} at={30}><Bx b={b.a} className="card" /></In>
          <In frame={frame} at={30}><Bx b={b.aT} className="quote" style={{ fontSize: 46 }}>{d.cards[0].t}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.aS} style={{ fontSize: 24, color: "var(--hui)" }}>{d.cards[0].s}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.b} className="card" /></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.bT} className="quote" style={{ fontSize: 46 }}>{d.cards[1].t}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0]) + 12}><Bx b={b.bS} style={{ fontSize: 26, color: "var(--hui)" }}>{d.cards[1].s}</Bx></In>
        </>
      );
    case "changeGrid":
      return (
        <>
          <In frame={frame} at={0}><Bx b={b.srcHex} className="card" /></In>
          <Bx b={b.srcT} className="label" style={{ fontSize: 26, letterSpacing: ".04em" }}>{d.baseTitle}</Bx>
          <HexBars bits={meta.bits} x={146} y={262} w={260} barH={20} gap={22} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const atF = at(lines[i + 1] || lines[lines.length - 1]);
            const on = frame >= atF;
            const bits = flip(meta.bits, i);
            const card = b["k" + (i + 1)];
            return (
              <React.Fragment key={i}>
                <Bx b={card} style={{ background: "var(--card)", border: "1.5px solid var(--line)", borderRadius: 6, opacity: on ? 1 : 0.45 }} />
                <Bx b={card} style={{ background: "transparent", border: on ? "2px solid var(--qiuxiang)" : "none", borderRadius: 6 }} />
                <In frame={frame} at={atF}><HexBars bits={bits} x={card.x + 288} y={card.y + 34} w={96} barH={8} gap={9} hi={[i]} /></In>
                <In frame={frame} at={atF}><Bx b={b["k" + (i + 1) + "t"]} style={{ fontFamily: "var(--serif)", fontSize: 30, fontWeight: 700 }}>{d.titles && d.titles[0] ? d.titles[i] : gridTitle(meta.bits, i)}</Bx></In>
                <In frame={frame} at={atF}><Bx b={b["k" + (i + 1) + "s"]} style={{ fontFamily: "var(--sans)", fontSize: 26, color: "var(--hui)" }}>{d.tags[i]}</Bx></In>
              </React.Fragment>
            );
          })}
        </>
      );
    case "inversion": {
      const inv = invert(meta.bits);
      return (
        <>
          <In frame={frame} at={0}><Bx b={b.kui} className="card" style={{ background: "var(--dai)", borderColor: "var(--dai)" }} /></In>
          <In frame={frame} at={0}><Bx b={b.kuiT} className="quote" style={{ fontSize: 60, color: "var(--yuebai)" }}>{d.quote}</Bx></In>
          <In frame={frame} at={at(lines[0])}><Bx b={b.kuiS} className="quote" style={{ fontSize: 34, color: "var(--tianqing)" }}>{d.quotesrc}</Bx></In>
          <In frame={frame} at={0}><Bx b={b.kuiN} style={{ fontSize: 32, color: "var(--songhua)" }}>{d.note}</Bx></In>
          <HexBars bits={meta.bits} x={1200} y={250} w={160} barH={13} gap={14} color="var(--tianqing)" />
          <HexBars bits={inv} x={1500} y={250} w={160} barH={13} gap={14} color="var(--songhua)" />
          <div style={{ position: "absolute", left: 1380, top: 330, fontFamily: "var(--mono)", fontSize: 30, color: "var(--yuebai)" }}>↕</div>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.lab1} style={{ fontFamily: "var(--mono)", fontSize: 24, color: "var(--tianqing)" }}>{d.leftLabel}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.lab2} style={{ fontFamily: "var(--mono)", fontSize: 24, color: "var(--songhua)" }}>{d.rightLabel}</Bx></In>
        </>
      );
    }
    case "endSlate":
      return (
        <>
          <In frame={frame} at={0}><Bx b={b.big} className="quote" style={{ fontSize: b.big.font, letterSpacing: ".06em" }}>{d.big}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.end} className="card" style={{ background: "var(--dai)", borderColor: "var(--dai)" }} /></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.endT} className="quote" style={{ fontSize: 34, color: "var(--yuebai)" }}>{d.title}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0])}><Bx b={b.endS} style={{ fontSize: 24, color: "var(--tianqing)", fontFamily: "var(--mono)" }}>{d.sources}</Bx></In>
          <In frame={frame} at={at(lines[1] || lines[0]) + 10}><Bx b={b.endC} style={{ fontSize: 24, color: "var(--hui)", fontFamily: "var(--sans)" }}>{d.compliance}</Bx></In>
        </>
      );
    default:
      return null;
  }
};
