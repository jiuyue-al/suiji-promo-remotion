import {Easing, interpolate, interpolateColors, spring} from 'remotion';

type EasingFn = (n: number) => number;

// 统一的缓动曲线（全片都用这几条，节奏才统一）
export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1), // 快进慢停（主力）
  outSoft: Easing.bezier(0.22, 1, 0.36, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  inOutSoft: Easing.bezier(0.45, 0.05, 0.25, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0), // 加速离场
  inSoft: Easing.bezier(0.45, 0, 0.9, 0.4),
  back: Easing.bezier(0.34, 1.45, 0.64, 1),
  linear: Easing.linear,
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** 秒级补间：t 在 [t0,t1] 间从 a 走到 b */
export const tw = (
  t: number,
  t0: number,
  t1: number,
  a: number,
  b: number,
  e: EasingFn = ease.out,
) =>
  interpolate(t, [t0, t1], [a, b], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: e,
  });

/** 0→1 进度 */
export const pr = (t: number, t0: number, dur: number, e: EasingFn = ease.out) =>
  tw(t, t0, t0 + dur, 0, 1, e);

/** 多关键帧（每段一条缓动） */
export const keys = (
  t: number,
  times: number[],
  vals: number[],
  e: EasingFn | EasingFn[] = ease.inOut,
) =>
  interpolate(t, times, vals, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Array.isArray(e) ? e : new Array(times.length - 1).fill(e),
  });

export const colorKeys = (t: number, times: number[], cols: string[]) =>
  interpolateColors(Math.min(times[times.length - 1], Math.max(times[0], t)), times, cols);

/** 物理弹簧（秒为单位） */
export const sp = (
  t: number,
  t0: number,
  fps: number,
  cfg: {damping?: number; stiffness?: number; mass?: number} = {},
) =>
  spring({
    frame: Math.max(0, (t - t0) * fps),
    fps,
    config: {damping: cfg.damping ?? 20, stiffness: cfg.stiffness ?? 190, mass: cfg.mass ?? 1},
  });

/** 进场 + 离场组合的不透明度 */
export const life = (t: number, inAt: number, outAt: number, fi = 0.25, fo = 0.25) =>
  Math.min(pr(t, inAt, fi, ease.outSoft), 1 - pr(t, outAt, fo, ease.inSoft));

/** 点击反馈：按压 + 涟漪 */
export const clickFx = (t: number, clicks: number[]) => {
  let press = 0;
  let ripple = -1;
  for (const c of clicks) {
    const d = t - c;
    if (d > -0.09 && d < 0.18) {
      press = d < 0 ? (d + 0.09) / 0.09 : 1 - d / 0.18;
    }
    if (d >= 0 && d < 0.6) ripple = d / 0.6;
  }
  return {press: clamp(press), ripple};
};

/** 根据位移速度给出方向模糊量（像素） */
export const blurFromSpeed = (dxPerSec: number, fps: number, k = 0.42, max = 70) =>
  Math.min(max, (Math.abs(dxPerSec) / fps) * k);

/** 确定性伪随机 */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** 打字机：返回已打出的字符串 */
export const typed = (text: string, t: number, t0: number, cps: number) => {
  const n = Math.floor(Math.max(0, t - t0) * cps);
  return Array.from(text).slice(0, n).join('');
};

export const caretOn = (t: number) => Math.floor(t * 2.4) % 2 === 0;
