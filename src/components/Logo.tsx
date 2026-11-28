import React from 'react';
import {C} from '../theme';

export type LogoParts = {
  frame?: number; // 外框
  inner?: number; // 内底
  parent?: number; // 一级节点
  branch?: number; // 连接线（描边生长）
  c1?: number; // 二级节点 1
  c2?: number; // 二级节点 2（品牌蓝）
  spark?: number; // 星芒
};

const pop = (v: number): React.CSSProperties => ({
  transformBox: 'fill-box',
  transformOrigin: 'center',
  transform: `scale(${v})`,
  opacity: Math.min(1, v * 1.6),
});

/** 随记官方 Logo（大纲树 + AI 星芒），每个部件都可单独做动画 */
export const LogoIcon: React.FC<{
  size?: number;
  dark?: boolean;
  parts?: LogoParts;
  sparkRotate?: number;
  style?: React.CSSProperties;
}> = ({size = 64, dark = false, parts = {}, sparkRotate = 0, style}) => {
  const p = {frame: 1, inner: 1, parent: 1, branch: 1, c1: 1, c2: 1, spark: 1, ...parts};
  const col = dark
    ? {o: '#1E2330', os: '#343B4E', i: '#151923', a: '#F3F4F7', l: '#4B5368', d1: '#AEB5C4', b1: '#858E9F', b2: '#646E82'}
    : {o: '#FFFFFF', os: '#E5E6EB', i: '#F8F8F9', a: '#1F2329', l: '#C5C9D2', d1: '#4E535C', b1: '#646A73', b2: '#8F959E'};
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" style={{display: 'block', overflow: 'visible', ...style}}>
      <g style={pop(p.frame)}>
        <rect x="16" y="16" width="224" height="224" rx="56" fill={col.o} stroke={col.os} strokeWidth="8" />
      </g>
      <g style={pop(p.inner)}>
        <rect x="40" y="40" width="176" height="176" rx="36" fill={col.i} />
      </g>
      <g style={pop(p.parent)}>
        <circle cx="84" cy="92" r="13" fill={col.a} />
        <rect x="110" y="81" width="76" height="22" rx="11" fill={col.a} />
      </g>
      <path
        d="M84 114 V168 C84 176 90 182 98 182 H104"
        stroke={col.l}
        strokeWidth="8"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - p.branch}
        opacity={p.branch > 0.001 ? 1 : 0}
      />
      <g style={pop(p.c1)}>
        <circle cx="112" cy="138" r="10" fill={col.d1} />
        <rect x="134" y="129" width="52" height="18" rx="9" fill={col.b1} />
      </g>
      <g style={pop(p.c2)}>
        <circle cx="112" cy="180" r="10" fill={C.brand} />
        <rect x="134" y="171" width="38" height="18" rx="9" fill={col.b2} />
      </g>
      <g
        style={{
          transformBox: 'fill-box',
          transformOrigin: 'center',
          transform: `scale(${p.spark}) rotate(${sparkRotate}deg)`,
          opacity: Math.min(1, p.spark * 1.6),
        }}
      >
        <path d="M188 52 L192 62 L202 66 L192 70 L188 80 L184 70 L174 66 L184 62 Z" fill={C.brand} />
      </g>
    </svg>
  );
};

/** Logo 各部件在 256 坐标系里的位置（落版组装用） */
export const LOGO_GEOM = {
  parentDot: {x: 84, y: 92, r: 13},
  parentBar: {x: 110, y: 81, w: 76, h: 22},
  c1Dot: {x: 112, y: 138, r: 10},
  c1Bar: {x: 134, y: 129, w: 52, h: 18},
  c2Dot: {x: 112, y: 180, r: 10},
  c2Bar: {x: 134, y: 171, w: 38, h: 18},
  spark: {x: 188, y: 66},
};
