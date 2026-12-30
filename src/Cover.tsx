import React from "react";
import { AbsoluteFill } from "remotion";
import { HexBars } from "./HexBars";
import "./tokens.css";

export const Cover: React.FC<{ hexagram?: string; hex_no?: number; coverSub?: string; coverQuote?: string; coverLine?: string; durText?: string; bits?: number[]; coverLabel?: string }> = ({
  hexagram = "风火家人", hex_no = 37, coverSub = "火在屋里烧", coverQuote = "风自火出，家人。", coverLine = "《周易》第37卦", durText = "03:18", bits = [1, 0, 1, 0, 1, 1], coverLabel = "",
}) => (
  <AbsoluteFill>
    <div className="stage">
      <div style={{ position: "absolute", left: 96, top: 80, fontFamily: "var(--serif)", fontWeight: 800, fontSize: 40, letterSpacing: ".2em" }}>观象</div>
      <div style={{ position: "absolute", left: 96, top: 140, fontFamily: "var(--sans)", fontSize: 26, color: "var(--hui)" }}>一卦一故事 · 讲给会摇卦的人听</div>
      <div style={{ position: "absolute", left: 96, top: 192, width: 1728, height: 2, background: "var(--line)" }} />
      <div style={{ position: "absolute", left: 96, top: 250, fontFamily: "var(--serif)", fontWeight: 800, fontSize: 190, letterSpacing: ".04em", lineHeight: 1.05 }}>{hexagram}</div>
      <div style={{ position: "absolute", left: 104, top: 500, fontFamily: "var(--mono)", fontSize: 44, color: "var(--qiuxiang)", letterSpacing: ".08em" }}>第 {hex_no} 卦 · {coverSub}</div>
      <div style={{ position: "absolute", left: 96, top: 600, width: 1100, height: 2, background: "var(--dai)" }} />
      <div style={{ position: "absolute", left: 96, top: 640, fontFamily: "var(--serif)", fontSize: 54, color: "var(--dai)" }}>{coverQuote}</div>
      <div style={{ position: "absolute", left: 96, top: 730, fontFamily: "var(--sans)", fontSize: 30, color: "var(--hui)" }}>{coverLine}</div>
      <div style={{ position: "absolute", left: 1320, top: 300, width: 500, height: 560, borderRadius: 8, background: "var(--card)", border: "2px solid var(--line)" }} />
      <div style={{ position: "absolute", left: 1352, top: 330, fontFamily: "var(--mono)", fontSize: 26, color: "var(--hui)", letterSpacing: ".06em" }}>{coverLabel}</div>
      <HexBars bits={bits} x={1420} y={392} w={300} barH={36} gap={38} hiMap={{ 0: "var(--qiuxiang)", 1: "var(--qiuxiang)", 2: "var(--qiuxiang)", 3: "var(--tianqing)", 4: "var(--tianqing)", 5: "var(--tianqing)" }} />
      <div style={{ position: "absolute", left: 96, top: 960, fontFamily: "var(--sans)", fontSize: 24, color: "var(--hui)" }}>宋瓷色 · 3 分钟一卦 · 2026</div>
      <div style={{ position: "absolute", right: 96, top: 960, fontFamily: "var(--mono)", fontSize: 24, color: "var(--hui)" }}>1920×1080 · 30fps · {durText}</div>
    </div>
  </AbsoluteFill>
);
