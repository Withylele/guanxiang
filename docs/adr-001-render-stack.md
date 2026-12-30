# ADR-001 渲染栈：Remotion 4 + React 18 + TypeScript（无 Playwright / 无 ffmpeg 拼帧）

## 决定
用 Remotion 的 `<Composition>` 描述时间轴，渲染走 Remotion 自带 Chrome Headless Shell + FFmpeg 编码，产出真 mp4；分四段 `--frames` 渲染后 `ffmpeg -c copy` 拼接。

## 为什么不是别的
- **不用 filmwright 的「Python + Playwright/CDP 逐帧截帧 + ffmpeg 拼装」**：任务硬约束点名禁用；逐帧脚本难维护、时间轴与画面脱节。
- **不用 Manim**：数学动画强，中文字体/排版与信息卡布局弱，本片是文字与卦画为主的信息设计。
- **不用 Tailwind**：Remotion 已带 webpack/PostCSS，Tailwind v4 接入多一层不确定性；改用原生 CSS 变量令牌（`tokens.css`）+ 内联样式，几何集中在 `layout.ts`，还能被门禁①在 Node 里直接复用。
- **不用 bitmapped 插图**：卦画是 6 个矩形的 SVG/div 组件，语义配色可控、可逐爻高亮。

## 代价与缓解
- 2 核/5GB 上约 3.4 fps（90 帧 26s），必须分段渲染并串行；单段 ≈ 7 分钟。
- 无浏览器布局测量：门禁①用纯几何 + 文本宽度估算（CJK 1em / ASCII 0.56em）代替 DOM 测量；再配合抽帧人工看。
- Remotion 需下载 Chrome Headless Shell（`npx remotion browser ensure`，约 100MB）。
