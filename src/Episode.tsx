import React from "react";
import { staticFile, useCurrentFrame, useVideoConfig, Audio, Sequence, AbsoluteFill } from "remotion";
import { boxesFor, SAFE, TOPBAR, PROGRESS, SUBCAP, type Box } from "./layout";
import { fadeOut, easeOut, XF, FPS } from "./motion";
import { SceneBody } from "./scenes";
import { byBits } from "./hex";
import reg from "./registry.json";
import "./tokens.css";

const R = reg as any;
const f30 = (s: number) => Math.round(s * FPS);

const Chrome: React.FC<{ frame: number; tl: any; script: any }> = ({ frame, tl, script }) => {
  const total = tl.total_frames;
  const p = Math.min(1, frame / total);
  const cur = tl.lines.find((l: any) => frame >= f30(l.start) && frame < f30(l.end + l.pause)) || tl.lines[tl.lines.length - 1];
  const act = tl.acts.find((a: any) => frame >= f30(a.start) && frame < f30(a.end)) || tl.acts[tl.acts.length - 1];
  const frac = Math.min(1, Math.max(0, (frame - f30(cur.start)) / Math.max(1, f30(cur.end) - f30(cur.start))));
  return (
    <>
      <div style={{ position: "absolute", left: TOPBAR.x, top: TOPBAR.y, width: TOPBAR.w, height: TOPBAR.h, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
          <span style={{ fontFamily: "var(--serif)", fontWeight: 800, fontSize: 30, letterSpacing: ".18em" }}>观象</span>
          <span style={{ fontFamily: "var(--sans)", fontSize: 22, color: "var(--hui)" }}>{script.episode.hexagram} · 第{script.episode.hex_no}卦</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 22, fontFamily: "var(--mono)", fontSize: 20, color: "var(--hui)" }}>
          <span>{act.name}</span>
          <span style={{ color: "var(--dai)" }}>{script.facts_bar}</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: PROGRESS.x, top: PROGRESS.y, width: PROGRESS.w, height: PROGRESS.h, background: "var(--line)" }}>
        <div style={{ width: PROGRESS.w * p, height: PROGRESS.h, background: "var(--tianqing)" }} />
        <div style={{ position: "absolute", left: PROGRESS.w * p - 2, top: -3, width: 4, height: 9, background: "var(--qiuxiang)" }} />
      </div>
      {/* 朗读电平条：由成片音轨 30fps RMS 包络驱动（真数据） */}
      <div style={{ position: "absolute", left: 1454, top: 108, width: 370, height: 36, display: "flex", alignItems: "flex-end", gap: 4 }}>
        {Array.from({ length: 36 }).map((_, i) => {
          const v = (tl.rms || [])[Math.max(0, frame - 34 + i)] ?? 0;
          return <div key={i} style={{ width: 6, height: 4 + Math.round(v * 34), background: v > 0.62 ? "var(--qiuxiang)" : "var(--tianqing)", opacity: 0.9, borderRadius: 1 }} />;
        })}
      </div>
      <div style={{ position: "absolute", left: SUBCAP.x, top: SUBCAP.y, width: SUBCAP.w, height: SUBCAP.h, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "relative", fontFamily: "var(--sans)", fontSize: 34, fontWeight: 500, color: "var(--dai)", background: "rgba(250,251,248,.92)", padding: "10px 26px 14px", borderRadius: 6, border: "1px solid var(--line)", whiteSpace: "nowrap" }}>
          {cur.text}
          <div style={{ position: "absolute", left: 0, bottom: 0, height: 3, width: frac * 100 + "%", background: "var(--qiuxiang)" }} />
        </div>
      </div>
    </>
  );
};

const Shot: React.FC<{ def: any; shot: any; tl: any; meta: any; dur: number }> = ({ def, shot, tl, meta, dur }) => {
  const frame = useCurrentFrame();
  const boxes = boxesFor(def.kind, def.data);
  const b: Record<string, Box> = Object.fromEntries(boxes.map((x) => [x.id, x]));
  const at = (lineId: string) => Math.max(0, f30((tl.lines.find((l: any) => l.id === lineId)?.start ?? shot.start) - shot.start));
  const out = fadeOut(frame, dur);
  const wipe = Math.min(1, frame / (XF * FPS));
  const clip = "inset(0 0 0 " + (1 - easeOut(wipe)) * 100 + "%)";
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out, clipPath: clip }}>
      <div style={{ position: "absolute", inset: 0, background: "var(--yuebai)" }} />
      <SceneBody kind={def.kind} d={def.data} b={b} frame={frame} dur={dur} at={at} lines={def.lines} meta={meta} />
    </div>
  );
};

export const Episode: React.FC<{ epId?: string }> = ({ epId }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const key = epId && R[epId] ? epId : Object.keys(R)[0];
  const { script, timeline } = R[key];
  const meta = { bits: script.episode.bits, hexNo: script.episode.hex_no, name: script.episode.hexagram, full: byBits(script.episode.bits).full };
  const defs: Record<string, any> = {};
  for (const a of script.acts) for (const s of a.shots) defs[s.id] = { ...s, act: a.id, actName: a.name };
  return (
    <AbsoluteFill>
      <Audio src={staticFile("audio/" + timeline.episode + ".wav")} />
      <div className="stage">
        {timeline.shots.map((s: any) => {
          const def = defs[s.id];
          const from = f30(s.start);
          const to = Math.min(durationInFrames, f30(s.end));
          return (
            <Sequence key={s.id} from={from} durationInFrames={Math.max(1, to - from)}>
              <Shot def={def} shot={s} tl={timeline} meta={meta} dur={to - from} />
            </Sequence>
          );
        })}
        <div style={{ position: "absolute", inset: 0, zIndex: 5, pointerEvents: "none" }}>
          <Chrome frame={frame} tl={timeline} script={script} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
