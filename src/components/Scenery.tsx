import React, {useId} from 'react';
import {rand} from '../lib/anim';

// 原创程序化「照片」插画，代替笔记里的图片素材
// v: 0 黄昏湖泊 1 雪山 2 城市夜景 3 樱花 4 海边 5 雾林 6 雨夜窗 7 金色麦田

const ridge = (seed: number, base: number, amp: number, step = 20, sharp = false) => {
  const pts: [number, number][] = [];
  for (let x = -40; x <= 440; x += step) {
    const n =
      Math.sin(x * 0.012 + seed * 1.7) * 0.55 +
      Math.sin(x * 0.031 + seed * 3.1) * 0.3 +
      Math.sin(x * 0.073 + seed * 5.3) * (sharp ? 0.25 : 0.12);
    pts.push([x, base - amp * n]);
  }
  let d = `M -40 300 L ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    if (sharp) {
      d += ` L ${pts[i][0]} ${pts[i][1].toFixed(1)}`;
    } else {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      d += ` Q ${x0} ${y0.toFixed(1)} ${((x0 + x1) / 2).toFixed(1)} ${((y0 + y1) / 2).toFixed(1)}`;
    }
  }
  d += ' L 440 300 Z';
  return d;
};

export const Scenery: React.FC<{
  v: number;
  style?: React.CSSProperties;
  t?: number; // 可选：让云/雨/光点轻微流动
}> = ({v, style, t = 0}) => {
  const id = 'sc' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const variant = ((v % 8) + 8) % 8;

  const skies: string[][] = [
    ['#F6B59A', '#F8D9C6', '#D5DDF3'],
    ['#6FA7EC', '#B4D3F7', '#EAF3FD'],
    ['#0D1330', '#1F2A5C', '#40427E'],
    ['#F9D3DE', '#FBE9EE', '#FFF7F1'],
    ['#84C6E2', '#C7E8F3', '#F2FAFC'],
    ['#BFD8C6', '#E1EDE2', '#F4F7F1'],
    ['#1E2434', '#363D55', '#5B5D7A'],
    ['#FFC877', '#FFE2B0', '#FFF4E2'],
  ];
  const sky = skies[variant];

  return (
    <svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMid slice" style={{display: 'block', width: '100%', height: '100%', ...style}}>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="0.6" stopColor={sky[1]} />
          <stop offset="1" stopColor={sky[2]} />
        </linearGradient>
        <radialGradient id={`${id}g`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6FB7D3" />
          <stop offset="1" stopColor="#2C6F98" />
        </linearGradient>
        <linearGradient id={`${id}snow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.25" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor="#A9BCD6" />
        </linearGradient>
        <linearGradient id={`${id}mist`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id={`${id}field`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E7B45A" />
          <stop offset="1" stopColor="#B9772F" />
        </linearGradient>
        <filter id={`${id}b`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <rect width="400" height="280" fill={`url(#${id}s)`} />

      {variant === 0 && (
        <>
          <circle cx="285" cy="150" r="60" fill={`url(#${id}g)`} />
          <circle cx="285" cy="150" r="24" fill="#FFF3E4" />
          <path d={ridge(1, 160, 34)} fill="#C2AEDB" />
          <path d={ridge(2, 182, 24)} fill="#9483C4" />
          <rect y="196" width="400" height="84" fill="#A7B8E4" />
          <rect x="250" y="198" width="70" height="3" rx="1.5" fill="#FFF3E4" opacity="0.8" />
          <rect x="262" y="206" width="46" height="2.5" rx="1.2" fill="#FFF3E4" opacity="0.6" />
          <rect x="272" y="214" width="26" height="2" rx="1" fill="#FFF3E4" opacity="0.45" />
          <path d={ridge(3, 250, 14)} fill="#5F5A9F" />
        </>
      )}

      {variant === 1 && (
        <>
          <path d={ridge(4, 150, 70, 30, true)} fill={`url(#${id}snow)`} />
          <path d={ridge(5, 196, 36, 24, true)} fill="#7C93B6" />
          <path d={ridge(6, 236, 16)} fill="#4F7B60" />
          <path d={ridge(7, 262, 10)} fill="#3D6550" />
        </>
      )}

      {variant === 2 && (
        <>
          {Array.from({length: 46}).map((_, i) => (
            <circle key={i} cx={rand(i) * 400} cy={rand(i + 99) * 150} r={rand(i + 7) * 1.2 + 0.3} fill="#FFFFFF" opacity={0.35 + 0.6 * Math.abs(Math.sin(t * 2 + i))} />
          ))}
          <circle cx="306" cy="66" r="20" fill="#F4F1E3" />
          <circle cx="314" cy="60" r="18" fill="#2A3366" opacity="0.9" />
          {Array.from({length: 18}).map((_, i) => {
            const bw = 16 + rand(i + 3) * 26;
            const bx = i * 23 - 8;
            const bh = 50 + rand(i + 11) * 110;
            return (
              <g key={i}>
                <rect x={bx} y={280 - bh} width={bw} height={bh} fill={i % 2 ? '#141A38' : '#1A2147'} />
                {Array.from({length: 10}).map((__, j) =>
                  rand(i * 31 + j) > 0.55 ? (
                    <rect key={j} x={bx + 4 + (j % 2) * (bw / 2 - 2)} y={280 - bh + 8 + Math.floor(j / 2) * 13} width="4" height="5" fill="#FFD27A" opacity={0.85} />
                  ) : null,
                )}
              </g>
            );
          })}
        </>
      )}

      {variant === 3 && (
        <>
          <path d={ridge(8, 205, 26)} fill="#F3C9D4" opacity="0.7" />
          <path d="M -10 70 C 80 90 140 120 210 118 C 260 116 300 140 330 175" stroke="#6E4B4B" strokeWidth="7" fill="none" strokeLinecap="round" />
          <path d="M 120 110 C 150 80 170 70 210 62" stroke="#6E4B4B" strokeWidth="4" fill="none" strokeLinecap="round" />
          {Array.from({length: 70}).map((_, i) => {
            const k = rand(i + 5);
            const bx = k < 0.6 ? 20 + rand(i) * 300 : 120 + rand(i) * 110;
            const by = k < 0.6 ? 70 + rand(i + 50) * 90 + (bx > 200 ? (bx - 200) * 0.4 : 0) : 50 + rand(i + 50) * 50;
            const cols = ['#F6B5C7', '#F9CDD9', '#F29DB5', '#FFE3EA'];
            return <circle key={i} cx={bx} cy={by} r={5 + rand(i + 9) * 9} fill={cols[i % 4]} opacity="0.9" />;
          })}
          {Array.from({length: 12}).map((_, i) => (
            <ellipse key={`p${i}`} cx={(rand(i + 70) * 400 + t * 30 * (0.5 + rand(i))) % 400} cy={(150 + rand(i + 80) * 120 + t * 40) % 280} rx="3.5" ry="2" fill="#F6B5C7" opacity="0.8" />
          ))}
        </>
      )}

      {variant === 4 && (
        <>
          <circle cx="110" cy="120" r="70" fill={`url(#${id}g)`} />
          <circle cx="110" cy="120" r="20" fill="#FFFDF5" />
          <rect y="165" width="400" height="115" fill={`url(#${id}w)`} />
          {Array.from({length: 14}).map((_, i) => (
            <rect key={i} x={40 + rand(i) * 140} y={172 + i * 7} width={20 + rand(i + 4) * 40} height="1.6" rx="0.8" fill="#FFFFFF" opacity={0.7 - i * 0.04} />
          ))}
          <path d="M 300 160 L 300 122 L 326 158 Z" fill="#FFFFFF" />
          <path d="M 296 160 L 330 160 L 324 167 L 300 167 Z" fill="#E86F5C" />
          <path d={ridge(9, 262, 8)} fill="#F2E3C8" />
        </>
      )}

      {variant === 5 && (
        <>
          <path d={ridge(10, 150, 30)} fill="#A8C7B1" />
          <rect y="120" width="400" height="80" fill={`url(#${id}mist)`} />
          <path d={ridge(11, 190, 26)} fill="#77A386" />
          <rect y="170" width="400" height="60" fill={`url(#${id}mist)`} opacity="0.7" />
          <path d={ridge(12, 236, 18)} fill="#43735A" />
          {Array.from({length: 16}).map((_, i) => {
            const x = i * 27 + rand(i) * 10;
            const h = 34 + rand(i + 3) * 26;
            return <path key={i} d={`M ${x} ${280 - 22} L ${x + 10} ${280 - 22 - h} L ${x + 20} ${280 - 22} Z`} fill="#2F5A45" />;
          })}
          <rect y="256" width="400" height="24" fill="#2F5A45" />
        </>
      )}

      {variant === 6 && (
        <>
          <g filter={`url(#${id}b)`}>
            {Array.from({length: 22}).map((_, i) => {
              const cols = ['#FFB86B', '#FF7A7A', '#7FB2FF', '#FFE08A', '#B58CFF'];
              return <circle key={i} cx={rand(i + 1) * 400} cy={110 + rand(i + 40) * 150} r={10 + rand(i + 8) * 22} fill={cols[i % 5]} opacity={0.55} />;
            })}
          </g>
          {Array.from({length: 40}).map((_, i) => {
            const x = (rand(i + 200) * 440 + t * 60) % 440 - 20;
            const y = (rand(i + 300) * 300 + t * 260 * (0.7 + rand(i))) % 300 - 20;
            return <line key={i} x1={x} y1={y} x2={x - 4} y2={y + 18} stroke="#FFFFFF" strokeWidth="1.2" opacity="0.35" />;
          })}
          {Array.from({length: 18}).map((_, i) => (
            <circle key={`d${i}`} cx={rand(i + 500) * 400} cy={rand(i + 600) * 280} r={1.5 + rand(i + 700) * 3} fill="#FFFFFF" opacity="0.5" />
          ))}
        </>
      )}

      {variant === 7 && (
        <>
          <circle cx="300" cy="150" r="80" fill={`url(#${id}g)`} />
          <circle cx="300" cy="150" r="26" fill="#FFF7E8" />
          <path d={ridge(13, 175, 10)} fill="#E8B866" opacity="0.6" />
          <rect y="180" width="400" height="100" fill={`url(#${id}field)`} />
          {Array.from({length: 9}).map((_, i) => (
            <path key={i} d={`M -10 ${192 + i * 11} Q 200 ${186 + i * 12} 410 ${196 + i * 11}`} stroke="#F6D38E" strokeWidth="1.2" fill="none" opacity="0.6" />
          ))}
          <rect x="96" y="138" width="5" height="46" fill="#5A4026" />
          <circle cx="98" cy="128" r="26" fill="#6B5A2E" />
          <circle cx="84" cy="138" r="16" fill="#6B5A2E" />
          <circle cx="114" cy="136" r="17" fill="#6B5A2E" />
        </>
      )}
    </svg>
  );
};
