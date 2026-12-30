#!/usr/bin/env node
// 发布包：标题/简介/标签/章节/置顶评论/合规声明（章节时间点取自 timeline）
import fs from "node:fs"; import path from "node:path";
const epId = process.argv[2] || "ep01-family";
const sc = JSON.parse(fs.readFileSync(path.join("episodes", epId, "script.json"), "utf8"));
const tl = JSON.parse(fs.readFileSync(path.join(epId.includes("ep") ? path.join("episodes", epId) : epId, "timeline.json"), "utf8"));
const as = JSON.parse(fs.readFileSync(path.join("episodes", epId, "assertions.json"), "utf8"));
const mmss = (s) => { const m = Math.floor(s / 60); const r = Math.floor(s % 60); return String(m).padStart(2, "0") + ":" + String(r).padStart(2, "0"); };
const grade = as.reduce((a, x) => { a[x.grade] = (a[x.grade] || 0) + 1; return a; }, {});
const chapters = tl.acts.map((a) => mmss(a.start) + " " + a.name).join("\n");
const titles = [
  "《风火家人》讲透：火在屋里烧，风才从门出去｜六十四卦·第37卦",
  "一句「宜其家人」，藏着一整卦的次序｜观象 · 家人",
  "家人卦六爻，六条路：从风山渐到水火既济",
  "摇出家人卦，先看这团火在屋里还是门外",
  "《诗经》一句话，对上了家人卦的九五",
];
const md = `# 发布包 · ${sc.episode.hexagram}（第${sc.episode.no}集）

> 文件名基础：261230观象系列-第01集-风火家人-宋瓷网格｜时长 ${mmss(tl.total_s)}｜1920×1080 / 30fps

## 标题（5 条备选）
${titles.map((t, i) => (i + 1) + ". " + t).join("\n")}

## 长简介
一个姑娘出嫁，门口的人唱：「之子于归，宜其家人。」——《诗经·周南·桃夭》第三章。
《周易》第三十七卦，就叫家人：上巽下离，巽是风，离是火。火在屋里烧，风才从屋檐下出去，《象传》四个字叫「风自火出」。
这一集不教人占卜，只做一件事：把家人卦从头到尾讲清楚——卦辞三个字「利女贞」，六条爻辞一条一条摆开（闲有家、在中馈、嗃嗃与嘻嘻、富家、王假有家、有孚威如），每一条配一段经得起查的旧事：孟母式的「教妇初来」、乐羊子妻、文王与太姒。然后做一道算术：六爻各动一次，家人卦会变成哪六个卦——渐、小畜、益、同人、贲、既济。
你以后摇出一卦家人，或者一卦家人变出来的卦，至少知道这团火原本是烧在屋里的，还是已经烧到了门外。
所有上屏引文均已逐条标注来源与等级（T1 一手 / T2 二手 / T3 本集解读），有争议处照实写明，不装作确定。

## 短简介
《诗经》一句「宜其家人」，讲透《周易》第37卦。卦辞、六爻、六个变卦，一条一条摆上桌；引文逐句标来源，争议照实说。

## 标签
#周易 #六十四卦 #家人卦 #风火家人 #卦辞 #爻辞 #本卦与变卦 #国学 #观象 #宋瓷色

## 章节时间点
00:00 片头
${chapters}

## 置顶评论
本集引文底本：《周易正义》（王弼注、孔颖达疏）、《诗经》（毛诗）、《颜氏家训》、《后汉书·列女传》、《序卦传》《说卦传》《彖传》《象传》。
台帐里每条上屏信息都标了等级：T1 一手原文 ${grade.T1 || 0} 条、T2 二手注疏 ${grade.T2 || 0} 条、T3 本集解读 ${grade.T3 || 0} 条；「假」字两读（至 / 大）我们并列存疑，没有替你选。
本片是经典讲读，不教占卜，也不做任何预测或决策建议。引文或判断有讹误，欢迎指正。

## 合规声明
1. 本片为《周易》经传的通俗讲读，不构成占卜、预测、医疗、法律或任何决策建议。
2. 引文以通行本为底本；异文、异说在台账与画面中标明「存疑」，不作定论。
3. 断言分级：T1 一手原文 / T2 二手注疏 / T3 本集解读，台账见 episodes/${epId}/assertions.json。
4. 配音为 AI 合成（MiniMax 语音），非真人；无背景音乐。
`;
const outDir = "out";
fs.mkdirSync(outDir, { recursive: true });
const base = sc.episode.deliver_base || ("261230观象系列-第01集-" + sc.episode.hexagram + "-宋瓷网格");
fs.writeFileSync(path.join(outDir, base + "-发布包.md"), md);
console.log("publish pack ->", path.join(outDir, base + "-发布包.md"));
