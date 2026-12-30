// 运动语法（全局唯一来源）：入场 0.32s，出场 0.24s，转场 0.40s
export const IN = 0.32, OUT = 0.24, XF = 0.40;
export const EASE = "cubic-bezier(0.2,0.8,0.2,1)";
export const FPS = 30;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
// 入场：返回 {opacity, transformY}
export const enter = (frame: number, fromFrame: number, delayFrames = 0) => {
  const t = clamp(frame - fromFrame - delayFrames, 0, IN * FPS);
  return { p: t / (IN * FPS), y: 24 * (1 - easeOut(t / (IN * FPS))), o: clamp(t / (IN * FPS * 0.8)) };
};
export const easeOut = (p: number) => 1 - Math.pow(1 - clamp(p), 3);
export const fadeOut = (frame: number, untilFrame: number) => clamp((untilFrame - frame) / (OUT * FPS), 0, 1);
