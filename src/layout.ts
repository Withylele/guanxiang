// 场景几何（v2：按场景类型生成，组件与 gate1 共用；text 由各集数据注入）
import { byBits, flip, yaoLabel } from "./hex";
export type Kind = "panel" | "text" | "decor" | "chip";
export type Box = { id: string; x: number; y: number; w: number; h: number; kind: Kind; parent?: string; text?: string; font?: number; lh?: number; maxLines?: number };
export const W = 1920, H = 1080, FPS = 30;
export const SAFE = { x: 96, y: 104, w: 1728, h: 840 };
export const TOPBAR = { x: 96, y: 40, w: 1728, h: 48 };
export const PROGRESS = { x: 96, y: 100, w: 1728, h: 3 };
export const SUBCAP = { x: 96, y: 952, w: 1728, h: 76 };

const t = (id: string, x: number, y: number, w: number, h: number, text: string, font: number, maxLines = 1, parent?: string): Box => ({ id, x, y, w, h, kind: "text", text, font, maxLines, ...(parent ? { parent } : {}) });
const p = (id: string, x: number, y: number, w: number, h: number): Box => ({ id, x, y, w, h, kind: "panel" });

export function boxesFor(kind: string, d: any): Box[] {
  switch (kind) {
    case "quoteHero":
      return [
        t("q1", 96, 210, 1180, 240, d.q1, 74, 1), t("q2", 96, 500, 1180, 240, d.q2, 74, 1),
        p("side", 1332, 196, 492, 556), t("sideTitle", 1368, 226, 430, 44, d.sideTitle, 26, 1, "side"),
        t("sideL1", 1368, 330, 420, 56, d.sideItems[0], 36, 1, "side"), t("sideL2", 1368, 420, 420, 56, d.sideItems[1], 36, 1, "side"), t("sideL3", 1368, 510, 420, 56, d.sideItems[2], 36, 1, "side"),
        t("sideTag", 1368, 640, 440, 44, d.sideTag, 24, 1, "side"),
      ];
    case "hexHero":
      return [
        p("hex", 120, 160, 520, 470), t("hexName", 150, 186, 460, 40, d.name + " · 第" + d.hexNo + "卦", 26, 1, "hex"),
        p("guaci", 700, 160, 1124, 210), t("guaciText", 740, 200, 1044, 100, d.guaci, 68, 1, "guaci"), t("guaciTag", 740, 310, 420, 40, d.guaciTag, 24, 1, "guaci"),
        p("flow1", 700, 430, 320, 170), t("flow1t", 730, 462, 260, 60, d.lower.t, 40, 1, "flow1"), t("flow1s", 730, 536, 260, 40, d.lower.s, 26, 1, "flow1"),
        { id: "arrow", x: 1028, y: 480, w: 94, h: 60, kind: "decor" },
        p("flow2", 1134, 430, 320, 170), t("flow2t", 1164, 462, 260, 60, d.upper.t, 40, 1, "flow2"), t("flow2s", 1164, 536, 260, 40, d.upper.s, 26, 1, "flow2"),
        p("xiang", 700, 660, 1124, 180), t("xiangText", 740, 700, 1044, 90, d.xiang, 52, 1, "xiang"), t("xiangTag", 1134, 604, 420, 36, d.xiangTag || "", 26, 1),
      ];
    case "twoPanel":
      return [
        t("t1", 96, 150, 1728, 110, d.head, 66, 1), t("t2", 96, 274, 1728, 70, d.sub, 36, 1),
        p("p1", 200, 400, 640, 230), t("p1t", 236, 432, 568, 60, d.p1.t, 42, 1, "p1"), t("p1s", 236, 520, 568, 44, d.p1.s, 28, 1, "p1"),
        p("p2", 1080, 400, 640, 230), t("p2t", 1116, 432, 568, 60, d.p2.t, 42, 1, "p2"), t("p2s", 1116, 520, 568, 44, d.p2.s, 28, 1, "p2"),
        p("x1", 96, 700, 1728, 130), t("x1t", 132, 730, 1200, 70, d.banner.t, 48, 1, "x1"), t("x1s", 1420, 744, 380, 40, d.banner.s, 24, 1, "x1"),
      ];
    case "yaoScene": {
      const fY = d.yao.length > 19 ? 50 : 56;
      const fQ = d.quote.t.length > 22 ? 42 : 46;
      return [
        t("yao", 230, 160, 1590, 170, d.yao, fY, 2),
        p("quote", 230, 380, 1020, 320), t("quoteText", 270, 420, 940, 180, d.quote.t, fQ, 2, "quote"), t("quoteSrc", 270, 620, 800, 40, d.quote.src, 24, 1, "quote"),
        p("side", 1290, 380, 530, 320), t("sideT", 1330, 420, 450, 100, d.side.t, d.side.t.length > 10 ? 36 : 44, 2, "side"), t("sideS", 1330, 560, 450, 80, d.side.s, 28, 2, "side"),
        p("strip", 230, 740, 1590, 170), t("stripNote", 1330, 790, 450, 90, d.note, 32, 2, "strip"),
      ];
    }
    case "dualYao":
      return [
        p("c1", 96, 150, 860, 180), t("c1t", 136, 190, 780, 90, d.c1, d.c1.length > 18 ? 38 : d.c1.length > 13 ? 46 : 54, 1, "c1"),
        p("c2", 96, 360, 860, 180), t("c2t", 136, 400, 780, 90, d.c2, d.c2.length > 18 ? 36 : d.c2.length > 13 ? 44 : 50, 1, "c2"),
        { id: "warn", x: 96, y: 570, w: 860, h: 100, kind: "chip" }, t("warnT", 128, 598, 800, 50, d.warn, 32, 1, "warn"),
        p("q", 1010, 150, 814, 280), t("qT", 1050, 196, 734, 130, d.quote.t, 52, 2, "q"), t("qS", 1050, 350, 700, 40, d.quote.src, 24, 1, "q"),
        p("note", 1010, 470, 814, 200), t("noteT", 1050, 510, 734, 70, d.note.t, 40, 1, "note"), t("noteS", 1050, 592, 734, 40, d.note.s, 26, 1, "note"),
      ];
    case "singleYao":
      return [
        t("yao", 96, 220, 1728, 170, d.yao, 62, 1),
        p("a", 240, 470, 660, 220), t("aT", 280, 510, 580, 70, d.cards[0].t, 46, 1, "a"), t("aS", 280, 596, 600, 40, d.cards[0].s, 24, 1, "a"),
        p("b", 1020, 470, 660, 220), t("bT", 1060, 510, 580, 70, d.cards[1].t, 46, 1, "b"), t("bS", 1060, 596, 600, 40, d.cards[1].s, 26, 1, "b"),
      ];
    case "changeGrid": {
      const xs = [520, 962, 1404], ys = [160, 360];
      const out: Box[] = [p("srcHex", 96, 170, 360, 430), t("srcT", 126, 200, 320, 40, d.baseTitle, 26, 1, "srcHex")];
      for (let i = 0; i < 6; i++) {
        const x = xs[i % 3], y = ys[Math.floor(i / 3)];
        out.push(p("k" + (i + 1), x, y, 418, 180));
        out.push(t("k" + (i + 1) + "t", x + 28, y + 36, 250, 44, d.titles ? d.titles[i] : gridTitle(d.bits, i), 30, 1, "k" + (i + 1)));
        out.push(t("k" + (i + 1) + "s", x + 28, y + 102, 250, 44, d.tags[i], 26, 1, "k" + (i + 1)));
      }
      return out;
    }
    case "inversion":
      return [
        p("kui", 96, 190, 1728, 410),
        t("kuiT", 140, 230, 1000, 100, d.quote, 60, 1, "kui"), t("kuiS", 140, 348, 1000, 50, d.quotesrc, 34, 1, "kui"), t("kuiN", 140, 470, 1040, 50, d.note, 32, 1, "kui"),
        t("lab1", 1180, 400, 200, 40, d.leftLabel, 24, 1, "kui"), t("lab2", 1480, 400, 200, 40, d.rightLabel, 24, 1, "kui"),
      ];
    case "endSlate":
      return [
        t("big", 96, 180, 1728, 220, d.big, d.big.length > 9 ? 76 : 100, 1),
        p("end", 96, 520, 1728, 300), t("endT", 140, 560, 1300, 60, d.title, 34, 1, "end"),
        t("endS", 140, 640, 1640, 44, d.sources, 24, 1, "end"), t("endC", 140, 700, 1640, 44, d.compliance, 24, 1, "end"),
      ];
    default:
      throw new Error("unknown scene kind: " + kind);
  }
}
export const gridTitle = (bits: number[], i: number) => yaoLabel(bits, i) + " → " + byBits(flip(bits, i)).full;
export const estWidth = (text: string, font: number) => [...text].reduce((s, ch) => s + (/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(ch) ? 1 : 0.56) * font, 0);
export const estLines = (b: Box) => Math.max(1, Math.ceil(estWidth(b.text || "", b.font || 28) / b.w));
