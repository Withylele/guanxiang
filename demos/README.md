# demos · 模板演示与文案

## 当前主推：模板 A v2 · 手绘线稿 + 开源插画
- `tpl-a-handdrawn-v2.html` —— **新版**，50 秒循环；
  - 人物：Open Peeps（CC0）拼装（父/母/子），脸部按官方偏移对位；
  - 元素：OpenMoji black（CC BY-SA 4.0）——火、风、碗、箱、脚印；
  - 线条：Rough.js（MIT）+ anime.js（MIT）；
  - 设计验收单：`tpl-a2/DESIGN-QA.md`；版式自检：`python3 tpl-a2/qa_check.py`（实测 0 违规）；
  - 预览：`preview-a-v2.png`（6 镜）、`final-a2-0..5.png`；
  - 构建：`python3 tpl-a2/build.py`（template.html + assets/peeps + assets/om_*.svg → 自包含 html）。
- 文案：`scripts-jiaren.md`（A《火在屋里》配这一版；B《舜的家》配剪影舞台）。

## 其它（第一轮，留作对比）
- `tpl-a-rough-sketch.html` 第一轮 A（火柴人 + 自绘火）——已弃用，仅留对比。
- `tpl-b-shadow-stage.html` 剪影舞台（结构参考 SVG Scene Atlas：代码 MIT / 美术 CC BY 4.0，美术自绘，零依赖）。
- `assets/`：peeps 部件（Open Peeps CC0）、om_*.svg（OpenMoji CC BY-SA 4.0）；`assets/peeps/LICENSE` 见上游镜像 LICENSE。
