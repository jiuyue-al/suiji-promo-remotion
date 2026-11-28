import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import {clamp, clickFx, ease, keys, lerp, pr, rand, sp} from '../lib/anim';
import {useT} from '../lib/time';
import {Cursor} from '../components/Cursor';
import {DotGrid, Glow} from '../components/Fx';
import {Icon} from '../components/Icons';
import {Scenery} from '../components/Scenery';
import {Headline} from '../components/Text';

export const S08 = {
  wipe: -0.3,
  click: 1.95,
  card: 2.05,
};

type N = {id: number; label: string; lv: 0 | 1 | 2; img?: number; col: string; x: number; y: number; z: number; at: number};

const L1 = ['拉片笔记', '分镜脚本模板', '雨天短片 · 分镜表', '拍摄排期', '摄影参考和学习', '配色参考', '剪辑节奏', '灵感便利贴'];
const L1_IMG: Record<number, number> = {0: 6, 4: 0, 5: 3};
const L1_COL = [C.brand, C.sage, C.coral, C.clay, C.app, C.rose, C.lilac, C.sand];
const L2: [string, number, number?][] = [
  ['导演日志', 0],
  ['想法', 7],
  ['故事', 1],
  ['城市夜景 Vlog', 2, 2],
  ['器材清单', 3],
  ['旅行计划', 3, 4],
  ['入门指南', 4],
  ['ae效果', 6],
  ['调色预设', 5],
  ['AI方向', 7],
  ['读书笔记', 1],
  ['好用工具', 6],
];

const NODES: N[] = [{id: 0, label: '短视频选题与分镜', lv: 0, col: C.brand, x: 0, y: 0, z: 0, at: 0.02}];
L1.forEach((l, i) => {
  const a = (i / L1.length) * Math.PI * 2 + 0.3;
  NODES.push({id: NODES.length, label: l, lv: 1, img: L1_IMG[i], col: L1_COL[i], x: Math.cos(a) * 390, y: (rand(i + 3) - 0.5) * 300, z: Math.sin(a) * 390, at: 0.2 + i * 0.055});
});
L2.forEach(([l, parent, img], j) => {
  const a = (parent / L1.length) * Math.PI * 2 + 0.3 + (rand(j + 40) - 0.5) * 0.7;
  const r = 640 + rand(j + 60) * 140;
  NODES.push({id: NODES.length, label: l, lv: 2, img, col: L1_COL[parent], x: Math.cos(a) * r, y: (rand(j + 80) - 0.5) * 460, z: Math.sin(a) * r, at: 0.62 + j * 0.04});
});
const EDGES: [number, number][] = [
  ...L1.map((_, i) => [0, i + 1] as [number, number]),
  ...L2.map(([, parent], j) => [parent + 1, 1 + L1.length + j] as [number, number]),
  [1, 7],
  [5, 6],
  [2, 3],
];

const CX = 1270;
const CY = 560;

export const S08Graph: React.FC = () => {
  const t = useT();
  const {fps} = useVideoConfig();

  const wipe = keys(t, [S08.wipe, S08.wipe + 0.55], [0, 2300], ease.inOut);
  const theta = 0.25 + t * 0.2;
  const phi = 0.2;
  const zoom = lerp(1.0, 1.14, pr(t, 0, 4, ease.inOutSoft));
  const focus = pr(t, S08.click, 0.35, ease.out);

  const proj = (n: N) => {
    const x1 = n.x * Math.cos(theta) - n.z * Math.sin(theta);
    const z1 = n.x * Math.sin(theta) + n.z * Math.cos(theta);
    const y2 = n.y * Math.cos(phi) - z1 * Math.sin(phi);
    const z2 = n.y * Math.sin(phi) + z1 * Math.cos(phi);
    const s = 1500 / (1500 + z2);
    return {x: CX + x1 * s * zoom, y: CY + y2 * s * zoom, s, z: z2};
  };
  const P = NODES.map(proj);
  const order = NODES.map((n) => n.id).sort((a, b) => P[b].z - P[a].z);
  const connected = new Set<number>([0, ...EDGES.filter(([a]) => a === 0).map(([, b]) => b)]);

  const fx = clickFx(t, [S08.click]);
  const cX = keys(t, [1.25, S08.click - 0.04, S08.click + 0.4], [1620, P[0].x + 6, P[0].x + 70], ease.inOut);
  const cY = keys(t, [1.25, S08.click - 0.04, S08.click + 0.4], [880, P[0].y + 8, P[0].y + 110], ease.inOut);
  const cOp = Math.min(pr(t, 1.25, 0.2), 1 - pr(t, S08.click + 0.35, 0.2));
  const cardP = sp(t, S08.card, fps, {damping: 20, stiffness: 170});
  const ring = pr(t, S08.click, 0.9, ease.out);

  return (
    <AbsoluteFill style={{clipPath: `circle(${wipe}px at ${CX}px ${CY}px)`, background: 'radial-gradient(ellipse 70% 70% at 62% 50%, #151A2A 0%, #0B0D13 60%, #07080C 100%)'}}>
      <DotGrid color="rgba(255,255,255,0.07)" />
      <Glow x={CX} y={CY} r={560} opacity={0.3} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {EDGES.map(([a, b], i) => {
          const pa = P[a];
          const pb = P[b];
          const p = pr(t, NODES[b].at - 0.05, 0.45, ease.out);
          if (p <= 0) return null;
          const hot = a === 0 && focus > 0;
          const depth = clamp((pa.s + pb.s) / 2 - 0.55, 0, 1);
          const dim = a !== 0 && b !== 0 ? 1 - 0.65 * focus : 1;
          const x2 = lerp(pa.x, pb.x, p);
          const y2 = lerp(pa.y, pb.y, p);
          return (
            <g key={i}>
              <line x1={pa.x} y1={pa.y} x2={x2} y2={y2} stroke={hot ? '#8C9BFF' : 'rgba(150,162,255,1)'} strokeOpacity={(hot ? 0.45 + 0.5 * focus : 0.16 + 0.3 * depth) * dim} strokeWidth={hot ? 1.6 + 1.6 * focus : 1.4} />
              {hot ? (
                <line x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke="#D6DCFF" strokeWidth={2.4} strokeDasharray="6 18" strokeDashoffset={-t * 90} strokeOpacity={focus * 0.9} strokeLinecap="round" />
              ) : null}
            </g>
          );
        })}
        {ring > 0 && ring < 1 ? <circle cx={P[0].x} cy={P[0].y} r={40 + ring * 300} fill="none" stroke="#8C9BFF" strokeWidth={3 * (1 - ring) + 0.5} strokeOpacity={(1 - ring) * 0.8} /> : null}
      </svg>
      {order.map((id) => {
        const n = NODES[id];
        const p = P[id];
        const ap = sp(t, n.at, fps, {damping: 14, stiffness: 190});
        if (ap <= 0.001) return null;
        const base = n.lv === 0 ? 40 : n.lv === 1 ? 30 : 20;
        const r = base * p.s;
        const dim = connected.has(id) ? 1 : 1 - 0.62 * focus;
        const op = clamp(0.3 + (p.s - 0.62) * 1.6, 0.25, 1) * dim;
        return (
          <div
            key={id}
            style={{
              position: 'absolute',
              left: p.x,
              top: p.y,
              transform: `translate(-50%, -50%) scale(${ap})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              opacity: Math.min(1, ap * 1.5) * op,
              fontFamily: FONT,
            }}
          >
            <div
              style={{
                width: r * 2,
                height: r * 2,
                borderRadius: '50%',
                overflow: 'hidden',
                border: `${n.lv === 0 ? 4 : 3}px solid ${n.col}`,
                background: n.lv === 0 ? `radial-gradient(circle at 35% 30%, #7D8BFF, ${C.brand})` : '#1A1F2C',
                boxShadow: n.lv === 0 ? `0 0 ${30 + 30 * focus}px rgba(82,101,255,${0.6 + 0.3 * focus})` : `0 0 18px ${n.col}55`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {n.img !== undefined ? <Scenery v={n.img} /> : n.lv === 0 ? <Icon name="doc" size={r * 0.9} color="#fff" /> : <div style={{width: r * 0.5, height: r * 0.5, borderRadius: '50%', background: n.col}} />}
            </div>
            <div style={{marginTop: 8 * p.s, fontSize: Math.max(13, (n.lv === 0 ? 26 : n.lv === 1 ? 20 : 16) * p.s), fontWeight: n.lv === 0 ? 800 : 650, color: '#fff', whiteSpace: 'nowrap', textShadow: '0 2px 8px rgba(0,0,0,0.6)'}}>{n.label}</div>
          </div>
        );
      })}
      {/* 节点详情卡 */}
      {cardP > 0.001 ? (
        <div
          style={{
            position: 'absolute',
            left: 1410,
            top: 610,
            width: 420,
            borderRadius: 26,
            background: 'rgba(22,26,38,0.92)',
            border: '1.5px solid rgba(140,155,255,0.35)',
            boxShadow: '0 40px 80px -20px rgba(0,0,0,0.7)',
            padding: '26px 28px',
            fontFamily: FONT,
            color: '#fff',
            opacity: Math.min(1, cardP * 1.4),
            transform: `translateX(${(1 - cardP) * 60}px) scale(${lerp(0.94, 1, cardP)})`,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 25, fontWeight: 800}}>
            <span style={{width: 12, height: 12, borderRadius: 12, background: C.brand, boxShadow: `0 0 12px ${C.brand}`}} />
            短视频选题与分镜
          </div>
          <div style={{marginTop: 10, fontSize: 16, color: 'rgba(255,255,255,0.55)'}}>双向链接 8 · 被引用 3 · 11/27 更新</div>
          <div style={{marginTop: 16, display: 'flex', flexWrap: 'wrap', gap: 9}}>
            {['拉片笔记', '分镜脚本模板', '拍摄排期', '配色参考'].map((l, i) => (
              <span key={i} style={{fontSize: 16, fontWeight: 650, padding: '7px 12px', borderRadius: 10, background: 'rgba(82,101,255,0.18)', border: '1px solid rgba(140,155,255,0.3)', color: '#D3DAFF', opacity: pr(t, S08.card + 0.15 + i * 0.05, 0.25)}}>
                → {l}
              </span>
            ))}
          </div>
        </div>
      ) : null}
      <Headline
        t={t}
        at={0.15}
        dark
        eyebrow="整理 · 页面关系图"
        lines={['笔记之间，', [{g: '自有脉络'}]]}
        sub="双向链接 · 自动生成关系网 · 单击看摘要"
        size={100}
        subSize={27}
        style={{left: 118, top: 330}}
      />
      <Cursor x={cX} y={cY} press={fx.press} ripple={fx.ripple} opacity={cOp} dark />
    </AbsoluteFill>
  );
};
