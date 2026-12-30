import React from "react";

/* 卦画：bits 自初爻起 0=阴 1=阳 */
export const HexBars: React.FC<{ bits: number[]; x: number; y: number; w: number; barH: number; gap: number; hi?: number[]; hiColor?: string; color?: string; reveal?: number[]; hiMap?: Record<number, string> }> = ({ bits, x, y, w, barH, gap, hi = [], hiColor = "var(--qiuxiang)", color = "var(--dai)", reveal, hiMap }) => (
  <>
    {[5, 4, 3, 2, 1, 0].map((li, r) => {
      const yy = y + r * (barH + gap);
      const on = reveal ? reveal.includes(li) : true;
      const c = hiMap && hiMap[li] ? hiMap[li] : hi.includes(li) ? hiColor : color;
      const seg = w * 0.38;
      return (
        <div key={li} style={{ position: "absolute", left: x, top: yy, width: w, height: barH, opacity: on ? 1 : 0.16, transition: "none" }}>
          {bits[li] === 1 ? (
            <div style={{ width: w, height: barH, background: c, borderRadius: 2 }} />
          ) : (
            <>
              <div style={{ position: "absolute", left: 0, top: 0, width: seg, height: barH, background: c, borderRadius: 2 }} />
              <div style={{ position: "absolute", right: 0, top: 0, width: seg, height: barH, background: c, borderRadius: 2 }} />
            </>
          )}
        </div>
      );
    })}
  </>
);

