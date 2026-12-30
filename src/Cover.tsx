import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, Audio, Sequence, staticFile } from "remotion";
import { HexBars } from "./HexBars";
import "./tokens.css";

export const Cover: React.FC<{ epId?: string; hexagram?: string; no?: number; hex_no?: number; durText?: string }> = ({ hexagram = "风火家人", hex_no = 37, durText = "03:19" }) => (
  <AbsoluteFill>
    <div className="stage">
      <div style={{ position: "absolute", left: 96, top: 80, fontFamily: "var(--serif)", fontWeight: 800, fontSize: 40, letterSpacing: ".2em" }}>观象</div>
      <div style={{ position: "absolute", left: 96, top: 140, fontFamily: "var(--sans)", fontSize: 26, color: "var(--hui)" }}>一卦一故事 · 讲给会摇卦的人听</div>
      <div style={{ position: "absolute", left: 96, top: 96, width: 1728, height: 2, background: "var(--line)", marginTop: 96 }} />
      <div style={{ position: "absolute", left: 96, top: 250, fontFamily: "var(--serif)", fontWeight: 800, fontSize: 190, letterSpacing: ".04em", lineHeight: 1.05 }}>风火家人</div>
      <div style={{ position: "absolute", left: 104, top: 500, fontFamily: "var(--mono)", fontSize: 44, color: "var(--qiuxiang)", letterSpacing: ".08em" }}>第 {hex_no} 卦 · 火在屋里烧</div>
      <div style={{ position: "absolute", left: 96, top: 600, width: 1100, height: 2, background: "var(--dai)" }} />
      <div style={{ position: "absolute", left: 96, top: 640, fontFamily: "var(--serif)", fontSize: 54, color: "var(--dai)" }}>风自火出，家人。</div>
      <div style={{ position: "absolute", left: 96, top: 730, fontFamily: "var(--sans)", fontSize: 30, color: "var(--hui)" }}>《周易》第37卦 · 本集讲：卦辞 · 六爻 · 六个变卦 · 序卦里的睽</div>
      <div style={{ position: "absolute", left: 1320, top: 300, width: 500, height: 560, borderRadius: 8, background: "var(--card)", border: "2px solid var(--line)" }} />
      <div style={{ position: "absolute", left: 1350, top: 330, fontFamily: "var(--mono)", fontSize: 26, color: "var(--hui)", letterSpacing: ".08em" }}>上巽（风）· 下离（火）</div>
      <HexBars bits={[1, 0, 1, 0, 1, 1]} x={1420} y={392} w={300} barH={36} gap={38} hiMap={{ 0: "var(--qiuxiang)", 1: "var(--qiuxiang)", 2: "var(--qiuxiang)", 3: "var(--tianqing)", 4: "var(--tianqing)", 5: "var(--tianqing)" }} />
      <div style={{ position: "absolute", left: 96, top: 960, fontFamily: "var(--sans)", fontSize: 24, color: "var(--hui)" }}>宋瓷色 · 3 分钟一卦 · 2026</div>
      <div style={{ position: "absolute", right: 96, top: 960, fontFamily: "var(--mono)", fontSize: 24, color: "var(--hui)" }}>1920×1080 · 30fps · {durText}</div>
    </div>
  </AbsoluteFill>
);
