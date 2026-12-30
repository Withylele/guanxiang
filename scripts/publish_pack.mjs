#!/usr/bin/env node
// 发布包：标题/简介/标签/章节/置顶评论/合规声明（章节时间点取自 timeline）
import fs from "node:fs"; import path from "node:path";
const epId = process.argv[2] || "ep01-family";
const epDir = path.join("episodes", epId);
const sc = JSON.parse(fs.readFileSync(path.join(epDir, "script.json"), "utf8"));
const tl = JSON.parse(fs.readFileSync(path.join(epDir, "timeline.json"), "utf8"));
const asm = JSON.parse(fs.readFileSync(path.join(epDir, "assertions.json"), "utf8"));
const E = sc.episode;
const mmss = (s) => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const grade = asm.reduce((a, x) => { a[x.grade] = (a[x.grade] || 0) + 1; return a; }, {});
const chapters = tl.acts.map((a) => mmss(a.start) + " " + a.name).join("\n");
const titles = E.titles && E.titles.length ? E.titles : [E.hexagram + "｜观象 第" + E.no + "集"];
const md = [
  "# 发布包 · " + E.hexagram + "（第" + E.no + "集）",
  "",
  "> 文件名基础：" + E.deliver_base + "｜时长 " + mmss(tl.total_s) + "｜1920×1080 / 30fps｜无配乐",
  "",
  "## 标题（5 条备选）",
  titles.map((t, i) => (i + 1) + ". " + t).join("\n"),
  "",
  "## 长简介",
  E.introLong || "",
  "",
  "## 短简介",
  E.introShort || "",
  "",
  "## 标签",
  E.tags || "#周易 #六十四卦 #国学 #观象",
  "",
  "## 章节时间点",
  "00:00 片头",
  chapters,
  "",
  "## 置顶评论",
  E.pinned || ("本集引文底本：《周易正义》（王弼注、孔颖达疏）等通行本。台账：T1 " + (grade.T1 || 0) + " / T2 " + (grade.T2 || 0) + " / T3 " + (grade.T3 || 0) + " 条，有争议处并列存疑。本片为经典讲读，不教占卜，不做预测或决策建议。引文或判断有讹误，欢迎指正。"),
  "",
  "## 合规声明",
  "1. 本片为《周易》经传的通俗讲读，不构成占卜、预测、医疗、法律或任何决策建议。",
  "2. 引文以通行本为底本；异文、异说在台账与画面中标明「存疑」，不作定论。",
  "3. 断言分级：T1 一手原文 / T2 二手注疏 / T3 本集解读，台账见 episodes/" + epId + "/assertions.json。",
  "4. 配音为 AI 合成（MiniMax 语音），非真人；无背景音乐。",
  "",
].join("\n");
fs.mkdirSync("out", { recursive: true });
const out = path.join("out", E.deliver_base + "-发布包.md");
fs.writeFileSync(out, md);
console.log("publish pack ->", out);
