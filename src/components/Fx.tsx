import React, {useId} from 'react';
import {C} from '../theme';

/** 方向性运动模糊（SVG 滤镜，可只模糊水平或垂直方向） */
export const DirBlur: React.FC<{
  x?: number;
  y?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({x = 0, y = 0, style, children}) => {
  const id = 'db' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const on = x > 0.25 || y > 0.25;
  return (
    <>
      {on ? (
        <svg width="0" height="0" style={{position: 'absolute'}}>
          <filter id={id} x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={`${x.toFixed(2)} ${y.toFixed(2)}`} />
          </filter>
        </svg>
      ) : null}
      <div style={{...style, filter: on ? `url(#${id})` : style?.filter}}>{children}</div>
    </>
  );
};

/** 点阵背景 */
export const DotGrid: React.FC<{
  color?: string;
  size?: number;
  opacity?: number;
  offsetX?: number;
  offsetY?: number;
  fade?: boolean;
}> = ({color = 'rgba(17,19,24,0.11)', size = 34, opacity = 1, offsetX = 0, offsetY = 0, fade = true}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      opacity,
      backgroundImage: `radial-gradient(${color} 1.3px, transparent 1.6px)`,
      backgroundSize: `${size}px ${size}px`,
      backgroundPosition: `${offsetX}px ${offsetY}px`,
      WebkitMaskImage: fade ? 'radial-gradient(ellipse 75% 70% at 50% 50%, #000 40%, transparent 100%)' : undefined,
      maskImage: fade ? 'radial-gradient(ellipse 75% 70% at 50% 50%, #000 40%, transparent 100%)' : undefined,
    }}
  />
);

/** 柔光 */
export const Glow: React.FC<{
  x: number;
  y: number;
  r: number;
  color?: string;
  opacity?: number;
}> = ({x, y, r, color = C.brand, opacity = 0.35}) => (
  <div
    style={{
      position: 'absolute',
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: '50%',
      background: `radial-gradient(circle, ${color} 0%, transparent 68%)`,
      opacity,
    }}
  />
);
