import React from 'react';
import {AbsoluteFill, interpolateColors, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import {ease, keys, lerp, pr, sp} from '../lib/anim';
import {useT} from '../lib/time';
import {LogoIcon, LOGO_GEOM} from '../components/Logo';
import {DotGrid, Glow} from '../components/Fx';
import {Clover, Icon} from '../components/Icons';
import {KineticLine} from '../components/Text';

export const S12 = {
  iris: -0.32,
  l1: 0.05,
  l2: 1.1,
  l3: 2.15,
  collapse: 3.0,
  core: 3.32,
  mods: 3.5,
  morph: 5.6,
  lock: 6.9,
  lockup: 7.05,
  footer: 7.95,
  shine: 8.35,
};

type Slot = 'parentDot' | 'parentBar' | 'c1Dot' | 'c1Bar' | 'c2Dot' | 'c2Bar' | 'spark' | 'branch';
type Mod = {label: string; sub: string; icon: Parameters<typeof Icon>[0]['name']; deg: number; pillar: 0 | 1 | 2; slot: Slot};

const MODS: Mod[] = [
  {label: '便利贴速记', sub: 'Ctrl + · 全局速记', icon: 'sticky', deg: -118, pillar: 0, slot: 'parentDot'},
  {label: '离线语音', sub: '边说边出字', icon: 'mic', deg: -62, pillar: 0, slot: 'parentBar'},
  {label: '页面关系图', sub: '双向链接', icon: 'graph', deg: -18, pillar: 1, slot: 'branch'},
  {label: '项目看板', sub: '看板 · 时间轴', icon: 'kanban', deg: 18, pillar: 1, slot: 'c2Bar'},
  {label: 'AI 助手', sub: 'Ctrl + Space', icon: 'bolt', deg: 62, pillar: 2, slot: 'spark'},
  {label: '自由画板', sub: '25 套手账版式', icon: 'canvas', deg: 118, pillar: 2, slot: 'c2Dot'},
  {label: '大纲导图', sub: '实时双向同步', icon: 'mindmap', deg: 162, pillar: 1, slot: 'c1Bar'},
  {label: '我的文档', sub: '自动分类 · 秒搜', icon: 'folder', deg: -162, pillar: 1, slot: 'c1Dot'},
];
const PILLAR_COL = [C.brand, C.sage, C.brand2];
const SLOT_COL: Record<Slot, string> = {
  parentDot: '#1F2329',
  parentBar: '#1F2329',
  c1Dot: '#4E535C',
  c1Bar: '#646A73',
  c2Dot: C.brand,
  c2Bar: '#8F959E',
  spark: C.brand,
  branch: '#C5C9D2',
};
const G = LOGO_GEOM;
const SLOT_GEOM: Record<Slot, {x: number; y: number; w: number; h: number}> = {
  parentDot: {x: G.parentDot.x, y: G.parentDot.y, w: 26, h: 26},
  parentBar: {x: G.parentBar.x + G.parentBar.w / 2, y: G.parentBar.y + G.parentBar.h / 2, w: G.parentBar.w, h: G.parentBar.h},
  c1Dot: {x: G.c1Dot.x, y: G.c1Dot.y, w: 20, h: 20},
  c1Bar: {x: G.c1Bar.x + G.c1Bar.w / 2, y: G.c1Bar.y + G.c1Bar.h / 2, w: G.c1Bar.w, h: G.c1Bar.h},
  c2Dot: {x: G.c2Dot.x, y: G.c2Dot.y, w: 20, h: 20},
  c2Bar: {x: G.c2Bar.x + G.c2Bar.w / 2, y: G.c2Bar.y + G.c2Bar.h / 2, w: G.c2Bar.w, h: G.c2Bar.h},
  spark: {x: G.spark.x, y: G.spark.y, w: 28, h: 28},
  branch: {x: 84, y: 114, w: 8, h: 8},
};

const CX = 960;
const CY = 560;
const modPos = (m: Mod) => ({x: CX + 640 * Math.cos((m.deg * Math.PI) / 180), y: CY + 330 * Math.sin((m.deg * Math.PI) / 180)});

export const S12Finale: React.FC = () => {
  const t = useT();
  const {fps} = useVideoConfig();

  const fadeIn = pr(t, -0.14, 0.16, ease.out);

  // ── 文字三连 ──
  const out1 = pr(t, S12.l2 - 0.12, 0.2, ease.in);
  const out2 = pr(t, S12.l3 - 0.12, 0.2, ease.in);
  const l3Text = '让每个想法，都有归处。';
  const l3Chars = Array.from(l3Text);

  // ── 核心 & 架构 ──
  const coreP = sp(t, S12.core, fps, {damping: 14, stiffness: 200});
  const size = keys(t, [S12.morph, S12.lock - 0.1, S12.lockup, S12.lockup + 0.7], [210, 300, 300, 224], [ease.inOut, ease.linear, ease.inOut]);
  const ccx = keys(t, [S12.lockup, S12.lockup + 0.7], [CX, 745], ease.inOut);
  const ccy = keys(t, [S12.lockup, S12.lockup + 0.7], [CY, 532], ease.inOut);
  const k = size / 256;
  const slotPos = (s: Slot) => ({x: ccx + (SLOT_GEOM[s].x - 128) * k, y: ccy + (SLOT_GEOM[s].y - 128) * k});
  const archOut = pr(t, S12.morph - 0.1, 0.3, ease.in);
  const locked = t >= S12.lock;
  const punch = keys(t, [S12.lock - 0.02, S12.lock + 0.08, S12.lock + 0.4], [1, 1.07, 1], [ease.out, ease.inOut]);
  const ring = pr(t, S12.lock, 0.9, ease.out);
  const sparkSpin = tw2(t);
  const camScale = lerp(0.94, 1, pr(t, S12.core, 2.2, ease.out)) * lerp(1, 1.03, pr(t, S12.footer, 2.1, ease.linear));
  const camRx = lerp(9, 0, pr(t, S12.core, 2.2, ease.out));

  // ── 落版 ──
  const lockK = pr(t, S12.lockup + 0.12, 0.75, ease.out);
  const tagK = pr(t, S12.lockup + 0.5, 0.6, ease.out);
  const footK = sp(t, S12.footer, fps, {damping: 20, stiffness: 160});
  const shine = pr(t, S12.shine, 0.7, ease.inOut);

  return (
    <AbsoluteFill style={{opacity: fadeIn, background: C.bg}}>
      <DotGrid opacity={1 - pr(t, S12.lockup, 0.6) * 0.6} />
      <Glow x={ccx} y={ccy} r={520} opacity={0.18 * coreP} />

      {/* 1. 记录。整理。创造。 */}
      {t < S12.l2 + 0.15 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 462, display: 'flex', justifyContent: 'center', opacity: 1 - out1, filter: out1 > 0 ? `blur(${out1 * 12}px)` : undefined, transform: `translateY(${-30 * out1}px)`}}>
          <KineticLine t={t} at={S12.l1} text="记录。整理。创造。" size={150} stagger={0.05} />
        </div>
      ) : null}
      {t > S12.l2 - 0.05 && t < S12.l3 + 0.15 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 462, display: 'flex', justifyContent: 'center', opacity: 1 - out2, filter: out2 > 0 ? `blur(${out2 * 12}px)` : undefined, transform: `translateY(${-30 * out2}px)`}}>
          <KineticLine t={t} at={S12.l2} text="随时。随地。随心。" size={150} stagger={0.05} keep={[0, 3, 6]} />
        </div>
      ) : null}
      {/* 3. 让每个想法，都有归处。 → 收拢成一个点 */}
      {t > S12.l3 - 0.05 && t < S12.collapse + 0.6 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center'}}>
          <div style={{position: 'relative', display: 'flex'}}>
            {l3Chars.map((ch, i) => {
              const ci = Math.abs(i - (l3Chars.length - 1) / 2);
              const c = pr(t, S12.collapse + (5 - ci) * 0.03, 0.32, ease.in);
              const cxOff = (i - (l3Chars.length - 1) / 2) * 128;
              return (
                <div key={i} style={{transform: `translateX(${-cxOff * c}px) translateY(${c * 20}px) scale(${lerp(1, 0.05, c)})`, opacity: 1 - pr(c, 0.75, 0.25)}}>
                  <KineticLine t={t} at={S12.l3 + i * 0.045} text={ch} size={128} stagger={0} keep={i >= 6 && i <= 9 ? [0] : []} />
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
      {/* 收拢后的点 */}
      {t > S12.collapse + 0.2 && t < S12.core + 0.25 ? (
        <div style={{position: 'absolute', left: CX - 12, top: CY - 12, width: 24, height: 24, borderRadius: 24, background: C.brand, transform: `scale(${sp(t, S12.collapse + 0.22, fps, {damping: 10, stiffness: 300}) * (1 - pr(t, S12.core, 0.2))})`, boxShadow: '0 0 30px rgba(82,101,255,0.6)'}} />
      ) : null}

      {/* 2. 架构 */}
      <AbsoluteFill style={{perspective: 2200}}>
        <AbsoluteFill style={{transform: `rotateX(${camRx}deg) scale(${camScale})`, transformOrigin: '50% 52%'}}>
          {t > S12.core - 0.05 && archOut < 1 ? (
            <>
              <div style={{position: 'absolute', left: 0, right: 0, top: 96, textAlign: 'center', fontFamily: FONT, fontSize: 50, fontWeight: 800, color: C.ink, letterSpacing: '-0.01em', opacity: pr(t, S12.mods, 0.4) * (1 - archOut), transform: `translateY(${(1 - pr(t, S12.mods, 0.5)) * 20}px)`}}>
                八大板块，<span style={{color: C.brand}}>一体互联</span>
              </div>
              <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: 1 - archOut}}>
                {MODS.map((m, i) => {
                  const p = modPos(m);
                  const d = pr(t, S12.mods + 0.12 + i * 0.04, 0.5, ease.out);
                  const mx = (p.x + CX) / 2 + (p.y - CY) * 0.18;
                  const my = (p.y + CY) / 2 - (p.x - CX) * 0.18;
                  const path = `M ${CX} ${CY} Q ${mx} ${my} ${p.x} ${p.y}`;
                  const s = (((t * 0.9 + i * 0.137) % 1) + 1) % 1;
                  const bx = (1 - s) * (1 - s) * p.x + 2 * (1 - s) * s * mx + s * s * CX;
                  const by = (1 - s) * (1 - s) * p.y + 2 * (1 - s) * s * my + s * s * CY;
                  return (
                    <g key={i}>
                      <path d={path} stroke={PILLAR_COL[m.pillar]} strokeOpacity={0.32} strokeWidth={2.5} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - d} />
                      {t > S12.mods + 0.7 ? <circle cx={bx} cy={by} r={5} fill={PILLAR_COL[m.pillar]} opacity={0.85 * pr(t, S12.mods + 0.7, 0.3)} /> : null}
                    </g>
                  );
                })}
              </svg>
              {(
                [
                  [CX, 268, '记录', 0],
                  [1574, 560, '整理', 1],
                  [346, 560, '整理', 1],
                  [CX, 852, '创造', 2],
                ] as const
              ).map(([x, y, l, pi], i) => (
                <div key={i} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pr(t, S12.mods + 0.45 + i * 0.05, 0.35, ease.out)})`, fontFamily: FONT, fontSize: 20, fontWeight: 750, color: '#fff', background: PILLAR_COL[pi], padding: '6px 14px', borderRadius: 999, opacity: 1 - archOut}}>
                  {l}
                </div>
              ))}
            </>
          ) : null}

          {/* 核心 Logo 容器（先是空的 App 图标，最后完整成形） */}
          {t > S12.core - 0.02 ? (
            <div style={{position: 'absolute', left: ccx - size / 2, top: ccy - size / 2, width: size, height: size, transform: `scale(${(locked ? punch : 1) * coreP})`, filter: 'drop-shadow(0 30px 50px rgba(17,19,24,0.16))'}}>
              <LogoIcon
                size={size}
                parts={locked ? {} : {parent: 0, c1: 0, c2: 0, spark: 0, branch: pr(t, S12.morph + 0.1 + 2 * 0.05 + 0.74, 0.3, ease.out)}}
                sparkRotate={sparkSpin}
              />
              {/* 空核心里的淡淡「骨架」，预告即将拼成的 Logo */}
              {!locked ? (
                <div style={{position: 'absolute', inset: 0, opacity: 0.09 * pr(t, S12.core + 0.3, 0.4) * (1 - pr(t, S12.morph + 0.6, 0.4))}}>
                  <LogoIcon size={size} parts={{frame: 0, inner: 0}} />
                </div>
              ) : null}
              {/* 扫光 */}
              {shine > 0 && shine < 1 ? (
                <div style={{position: 'absolute', inset: '6%', borderRadius: '22%', overflow: 'hidden'}}>
                  <div style={{position: 'absolute', top: '-30%', bottom: '-30%', width: '35%', left: `${lerp(-60, 140, shine)}%`, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.85), transparent)', transform: 'rotate(18deg)'}} />
                </div>
              ) : null}
            </div>
          ) : null}
          {/* 模块胶囊 → 飞入 Logo 成为部件 */}
          {t > S12.mods - 0.05 && !locked
            ? MODS.map((m, i) => {
                const p = modPos(m);
                const burst = sp(t, S12.mods + i * 0.045, fps, {damping: 17, stiffness: 150});
                const px = lerp(CX, p.x, burst);
                const py = lerp(CY, p.y, burst);
                const fStart = S12.morph + i * 0.05;
                const shrink = pr(t, fStart, 0.2, ease.in);
                const u = pr(t, fStart + 0.12, 0.62, ease.inOut);
                const sg = SLOT_GEOM[m.slot];
                const target = slotPos(m.slot);
                const ctrlX = (px + target.x) / 2 + (i % 2 ? 1 : -1) * 140;
                const ctrlY = (py + target.y) / 2 - 120;
                const fx = (1 - u) * (1 - u) * px + 2 * (1 - u) * u * ctrlX + u * u * target.x;
                const fy = (1 - u) * (1 - u) * py + 2 * (1 - u) * u * ctrlY + u * u * target.y;
                const settle = sp(t, fStart + 0.72, fps, {damping: 12, stiffness: 260});
                const tw_ = m.slot === 'branch' ? 8 * k : sg.w * k;
                const th_ = m.slot === 'branch' ? 8 * k : sg.h * k;
                const w = lerp(34, tw_, u);
                const h = lerp(34, th_, u);
                const col = interpolateColors(u, [0, 1], [PILLAR_COL[m.pillar], SLOT_COL[m.slot]]);
                return (
                  <React.Fragment key={i}>
                    {shrink < 1 ? (
                      <div
                        style={{
                          position: 'absolute',
                          left: px,
                          top: py,
                          transform: `translate(-50%, -50%) scale(${lerp(0.3, 1, Math.min(1, burst)) * lerp(1, 0.35, shrink)})`,
                          opacity: Math.min(1, burst * 1.6) * (1 - shrink),
                          width: 290,
                          height: 88,
                          borderRadius: 24,
                          background: '#fff',
                          border: `1.5px solid ${C.line}`,
                          boxShadow: '0 20px 44px -18px rgba(17,19,24,0.3)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 14,
                          padding: '0 18px',
                          fontFamily: FONT,
                        }}
                      >
                        <span style={{width: 54, height: 54, borderRadius: 16, background: `${PILLAR_COL[m.pillar]}1C`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                          {m.slot === 'spark' ? <Clover size={30} color={PILLAR_COL[m.pillar]} /> : <Icon name={m.icon} size={28} color={PILLAR_COL[m.pillar]} stroke={2} />}
                        </span>
                        <div style={{whiteSpace: 'nowrap'}}>
                          <div style={{fontSize: 26, fontWeight: 800, color: C.ink, lineHeight: 1.2}}>{m.label}</div>
                          <div style={{fontSize: 16, fontWeight: 550, color: C.ink3, marginTop: 2}}>{m.sub}</div>
                        </div>
                      </div>
                    ) : null}
                    {t > fStart + 0.08 ? (
                      m.slot === 'spark' ? (
                        <svg
                          width={28 * k}
                          height={28 * k}
                          viewBox="174 52 28 28"
                          style={{position: 'absolute', left: fx - 14 * k, top: fy - 14 * k, overflow: 'visible', transform: `rotate(${sparkSpin}deg) scale(${lerp(1.8, 1, u) * (0.85 + 0.15 * settle)})`}}
                        >
                          <path d="M188 52 L192 62 L202 66 L192 70 L188 80 L184 70 L174 66 L184 62 Z" fill={col} />
                        </svg>
                      ) : (
                        <div style={{position: 'absolute', left: fx - w / 2, top: fy - h / 2, width: w, height: h, borderRadius: h / 2, background: col, transform: `scale(${0.85 + 0.15 * settle})`}} />
                      )
                    ) : null}
                  </React.Fragment>
                );
              })
            : null}

          {t > S12.core && t < S12.morph ? (
            <div style={{position: 'absolute', left: 0, right: 0, top: CY + 128, textAlign: 'center', fontFamily: FONT, fontSize: 22, fontWeight: 700, color: C.ink2, opacity: pr(t, S12.core + 0.3, 0.3) * (1 - archOut)}}>随记 · 本地核心</div>
          ) : null}
          {ring > 0 && ring < 1 ? (
            <div style={{position: 'absolute', left: ccx - 150 - ring * 260, top: ccy - 150 - ring * 260, width: 300 + ring * 520, height: 300 + ring * 520, borderRadius: '50%', border: `${4 * (1 - ring) + 1}px solid ${C.brand}`, opacity: (1 - ring) * 0.6}} />
          ) : null}
        </AbsoluteFill>
      </AbsoluteFill>

      {/* 3. 落版：随记 + 标语 */}
      {t > S12.lockup ? (
        <div style={{position: 'absolute', left: ccx + size / 2 + 6, top: 372, width: 900, height: 360, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 44, top: 0, transform: `translateX(${(1 - lockK) * -420}px)`, opacity: Math.min(1, lockK * 2.5), fontFamily: FONT}}>
            <div style={{fontSize: 176, fontWeight: 900, letterSpacing: '-0.03em', color: C.ink, lineHeight: 1.12, whiteSpace: 'nowrap'}}>随记</div>
          </div>
          <div style={{position: 'absolute', left: 50, top: 228, opacity: tagK, transform: `translateY(${(1 - tagK) * 18}px)`, fontFamily: FONT, fontSize: 40, fontWeight: 600, color: C.ink2, whiteSpace: 'nowrap', letterSpacing: '0.02em'}}>
            让每个想法，<span style={{color: C.brand}}>都有归处</span>
          </div>
        </div>
      ) : null}
      {t > S12.footer - 0.05 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 818, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, fontFamily: FONT, opacity: Math.min(1, footK * 1.4), transform: `translateY(${(1 - footK) * 30}px)`}}>
          {['纯本地', '零广告', '零订阅'].map((l, i) => (
            <span key={i} style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 24, fontWeight: 700, color: C.ink, padding: '11px 22px', borderRadius: 999, background: '#fff', border: `1.5px solid ${C.line}`}}>
              <Icon name="check" size={20} color={C.brand} stroke={2.6} />
              {l}
            </span>
          ))}
          <span style={{fontSize: 22, fontWeight: 550, color: C.ink3, marginLeft: 16}}>Windows 桌面版</span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

function tw2(t: number) {
  // 星芒：落位时转一圈后停住
  return keys(t, [S12.morph + 0.3, S12.lock + 0.4], [-180, 0], ease.out);
}
