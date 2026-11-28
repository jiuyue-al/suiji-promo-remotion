import React from 'react';
import {interpolateColors} from 'remotion';
import {C, FONT} from '../theme';

/** 光标：x/y 为箭头尖端坐标 */
export const Cursor: React.FC<{
  x: number;
  y: number;
  press?: number;
  ripple?: number;
  opacity?: number;
  dark?: boolean;
  scale?: number;
  grab?: boolean;
}> = ({x, y, press = 0, ripple = -1, opacity = 1, dark = false, scale = 1, grab = false}) => {
  const k = 38 / 28;
  const R = 10 + 46 * Math.max(0, ripple);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, opacity, zIndex: 80, pointerEvents: 'none'}}>
      {ripple >= 0 ? (
        <div
          style={{
            position: 'absolute',
            left: -R,
            top: -R,
            width: R * 2,
            height: R * 2,
            borderRadius: '50%',
            border: `3px solid ${C.brand}`,
            background: 'rgba(82,101,255,0.14)',
            opacity: (1 - ripple) * 0.95,
          }}
        />
      ) : null}
      <svg
        width={38}
        height={(38 * 32) / 28}
        viewBox="0 0 28 32"
        style={{
          position: 'absolute',
          left: -4 * k,
          top: -3 * k,
          transformOrigin: `${4 * k}px ${3 * k}px`,
          transform: `scale(${scale * (1 - 0.16 * press) * (grab ? 0.94 : 1)})`,
          filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.28))',
          overflow: 'visible',
        }}
      >
        <path
          d="M4 3L23 16.5L14.2 18.2L18.4 27.6L14.8 29.2L10.6 19.9L4.2 25.4L4 3Z"
          fill={dark ? '#FFFFFF' : '#111318'}
          stroke={dark ? '#111318' : '#FFFFFF'}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/** 实体键帽：press 控制下沉，lit 控制点亮为品牌色 */
export const Keycap: React.FC<{
  label: React.ReactNode;
  w?: number;
  h?: number;
  press?: number;
  lit?: number;
  fontSize?: number;
  dark?: boolean;
  style?: React.CSSProperties;
}> = ({label, w = 160, h = 140, press = 0, lit = 0, fontSize = 46, dark = false, style}) => {
  const depth = 12;
  const face = interpolateColors(lit, [0, 1], [dark ? '#232835' : '#FFFFFF', C.brand]);
  const face2 = interpolateColors(lit, [0, 1], [dark ? '#1B1F2A' : '#F2F4F8', '#6A5BFF']);
  const side = interpolateColors(lit, [0, 1], [dark ? '#0F1219' : '#CDD2DC', '#3240C2']);
  const border = interpolateColors(lit, [0, 1], [dark ? '#343B4C' : '#D5DAE3', '#5B6BFF']);
  const txt = interpolateColors(lit, [0, 1], [dark ? '#E8EAF0' : C.ink, '#FFFFFF']);
  return (
    <div style={{position: 'relative', width: w, height: h + depth, ...style}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: depth,
          width: w,
          height: h,
          borderRadius: 26,
          background: side,
          boxShadow: `0 ${18 - press * 10}px ${36 - press * 16}px -10px rgba(17,19,24,${dark ? 0.6 : 0.28})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: press * (depth - 2),
          width: w,
          height: h,
          borderRadius: 26,
          background: `linear-gradient(180deg, ${face} 0%, ${face2} 100%)`,
          border: `2px solid ${border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT,
          fontWeight: 600,
          fontSize,
          letterSpacing: '-0.01em',
          color: txt,
        }}
      >
        {label}
      </div>
    </div>
  );
};
