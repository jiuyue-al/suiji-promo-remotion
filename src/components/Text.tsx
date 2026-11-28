import React from 'react';
import {interpolateColors} from 'remotion';
import {C, FONT, gradText} from '../theme';
import {ease, pr, tw} from '../lib/anim';

export type Seg = string | {g: string};
export type Line = string | Seg[];

const renderSegs = (line: Line, dark: boolean) => {
  const segs = typeof line === 'string' ? [line] : line;
  return segs.map((s, i) =>
    typeof s === 'string' ? (
      <span key={i}>{s}</span>
    ) : (
      <span key={i} style={gradText(dark ? '#8C9BFF' : C.brand, dark ? '#C3A8FF' : C.brand2)}>
        {s.g}
      </span>
    ),
  );
};

/** 标题组：眉标 + 多行大标题（遮罩上滑）+ 副标题 */
export const Headline: React.FC<{
  t: number;
  at: number;
  out?: number;
  eyebrow?: string;
  lines: Line[];
  sub?: string;
  size?: number;
  subSize?: number;
  dark?: boolean;
  align?: 'left' | 'center';
  style?: React.CSSProperties;
  weight?: number;
}> = ({t, at, out, eyebrow, lines, sub, size = 92, subSize = 30, dark = false, align = 'left', style, weight = 800}) => {
  const exitK = out === undefined ? 0 : pr(t, out, 0.4, ease.in);
  const ink = dark ? '#FFFFFF' : C.ink;
  const ink2 = dark ? 'rgba(255,255,255,0.66)' : C.ink2;
  const eyeP = pr(t, at, 0.55, ease.out);
  return (
    <div
      style={{
        position: 'absolute',
        fontFamily: FONT,
        textAlign: align,
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        opacity: 1 - exitK,
        transform: `translateY(${-28 * exitK}px)`,
        ...style,
      }}
    >
      {eyebrow ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '9px 18px 9px 14px',
            borderRadius: 999,
            background: dark ? 'rgba(255,255,255,0.08)' : 'rgba(82,101,255,0.08)',
            border: `1.5px solid ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(82,101,255,0.16)'}`,
            color: dark ? '#AEB8FF' : C.brand,
            fontSize: 24,
            fontWeight: 650,
            letterSpacing: '0.04em',
            marginBottom: size * 0.32,
            opacity: eyeP,
            transform: `translateY(${(1 - eyeP) * 18}px)`,
          }}
        >
          <span style={{width: 9, height: 9, borderRadius: 9, background: dark ? '#8C9BFF' : C.brand}} />
          {eyebrow}
        </div>
      ) : null}
      {lines.map((line, i) => {
        const lp = pr(t, at + 0.08 + i * 0.09, 0.8, ease.out);
        return (
          <div key={i} style={{overflow: 'hidden', padding: `${size * 0.06}px ${size * 0.04}px ${size * 0.1}px`, margin: `-${size * 0.06}px -${size * 0.04}px -${size * 0.1}px`}}>
            <div
              style={{
                fontSize: size,
                fontWeight: weight,
                lineHeight: 1.14,
                letterSpacing: '-0.02em',
                color: ink,
                whiteSpace: 'nowrap',
                transform: `translateY(${(1 - lp) * 108}%)`,
              }}
            >
              {renderSegs(line, dark)}
            </div>
          </div>
        );
      })}
      {sub ? (
        <div
          style={{
            marginTop: size * 0.34,
            fontSize: subSize,
            fontWeight: 500,
            lineHeight: 1.5,
            color: ink2,
            whiteSpace: 'nowrap',
            opacity: pr(t, at + 0.32 + lines.length * 0.09, 0.6, ease.outSoft),
            transform: `translateY(${(1 - pr(t, at + 0.32 + lines.length * 0.09, 0.7, ease.out)) * 14}px)`,
          }}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
};

/** 逐字出现：先以品牌色出现，再褪成墨色（参考片的落版文字手法） */
export const KineticLine: React.FC<{
  t: number;
  at: number;
  text: string;
  size?: number;
  stagger?: number;
  dark?: boolean;
  keep?: number[]; // 保持品牌渐变色的字符下标
  weight?: number;
  style?: React.CSSProperties;
}> = ({t, at, text, size = 140, stagger = 0.045, dark = false, keep = [], weight = 800, style}) => {
  const chars = Array.from(text);
  const ink = dark ? '#FFFFFF' : C.ink;
  return (
    <div style={{fontFamily: FONT, fontSize: size, fontWeight: weight, letterSpacing: '-0.02em', lineHeight: 1.1, whiteSpace: 'nowrap', display: 'flex', ...style}}>
      {chars.map((ch, i) => {
        const s = at + i * stagger;
        const p = pr(t, s, 0.5, ease.out);
        const settle = pr(t, s + 0.1, 0.45, ease.inOutSoft);
        const isKeep = keep.includes(i);
        const col = interpolateColors(settle, [0, 1], [dark ? '#8C9BFF' : C.brand, ink]);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: p,
              transform: `translateY(${(1 - p) * 0.32}em) scale(${tw(p, 0, 1, 0.92, 1)})`,
              filter: p < 0.98 ? `blur(${(1 - p) * 10}px)` : undefined,
              ...(isKeep ? gradText(dark ? '#8C9BFF' : C.brand, dark ? '#C3A8FF' : C.brand2) : {color: col}),
            }}
          >
            {ch === ' ' ? ' ' : ch}
          </span>
        );
      })}
    </div>
  );
};

/** 小标签 */
export const Pill: React.FC<{
  children: React.ReactNode;
  dark?: boolean;
  active?: boolean;
  size?: number;
  style?: React.CSSProperties;
}> = ({children, dark, active, size = 22, style}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      padding: `${size * 0.42}px ${size * 0.8}px`,
      borderRadius: 999,
      fontFamily: FONT,
      fontSize: size,
      fontWeight: 600,
      whiteSpace: 'nowrap',
      background: active ? C.brand : dark ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
      color: active ? '#FFFFFF' : dark ? 'rgba(255,255,255,0.82)' : C.ink2,
      border: `1.5px solid ${active ? C.brand : dark ? 'rgba(255,255,255,0.12)' : C.line}`,
      ...style,
    }}
  >
    {children}
  </div>
);
