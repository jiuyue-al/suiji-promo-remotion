import React from 'react';
import {AbsoluteFill, interpolateColors, useVideoConfig} from 'remotion';
import {C, FONT, gradText, SHADOW} from '../theme';
import {blurFromSpeed, clickFx, ease, keys, lerp, pr, rand, sp, tw} from '../lib/anim';
import {useT} from '../lib/time';
import {LogoIcon} from '../components/Logo';
import {Cursor, Keycap} from '../components/Cursor';
import {DirBlur, DotGrid, Glow} from '../components/Fx';
import {Scenery} from '../components/Scenery';
import {Clover, Icon, Sparkle} from '../components/Icons';
import {FolderIcon} from '../components/AppChrome';

// 时间点（秒，镜头内）
export const S01 = {
  dot: 0.05,
  icon: 0.28,
  lockup: 0.78,
  lockOut: 1.38,
  giantIn: 1.42,
  giantOut: 2.25,
  w1: 2.45,
  clicks: [3.5, 4.5, 5.5],
  end: 6.0,
};

const TAB_Y = 572;
const TAB_W = 168;
const tabX = (i: number) => 960 + (i - 1) * TAB_W;

// ── 世界卡片 ─────────────────────────────────────────────
type Slot = {x: number; y: number; w: number; h: number; r: number};
const SLOTS: Slot[] = [
  {x: 290, y: 235, w: 400, h: 262, r: -5},
  {x: 1630, y: 228, w: 400, h: 262, r: 4.5},
  {x: 262, y: 820, w: 380, h: 250, r: 4},
  {x: 1652, y: 832, w: 400, h: 250, r: -4},
  {x: 742, y: 905, w: 310, h: 150, r: -2.5},
  {x: 1192, y: 152, w: 320, h: 138, r: 2.5},
];

const cardBase = (dark: boolean): React.CSSProperties => ({
  width: '100%',
  height: '100%',
  borderRadius: 26,
  background: dark ? '#191D28' : '#FFFFFF',
  border: `1.5px solid ${dark ? 'rgba(255,255,255,0.09)' : 'rgba(17,19,24,0.06)'}`,
  boxShadow: dark ? '0 30px 70px -20px rgba(0,0,0,0.7)' : SHADOW.float,
  overflow: 'hidden',
  fontFamily: FONT,
  position: 'relative',
});

const W1Cards = ({t}: {t: number}): React.ReactElement[] => [
  // A 便利贴
  <div key="a" style={{...cardBase(false), background: '#FFF2A8', border: '1.5px solid #EED97A', padding: 28}}>
    <div style={{display: 'flex', justifyContent: 'space-between', color: '#8A6E12', fontSize: 20, fontWeight: 700}}>
      <span>便利贴速记</span>
      <span style={{fontWeight: 500}}>22:26</span>
    </div>
    <div style={{marginTop: 22, fontSize: 31, fontWeight: 700, color: '#3B3212', lineHeight: 1.45}}>
      周六拍摄：雨后街景
      <br />
      记得带 ND 镜
    </div>
  </div>,
  // B 语音
  <div key="b" style={{...cardBase(true), padding: 26, color: '#fff'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 20, fontWeight: 650}}>
      <span style={{width: 11, height: 11, borderRadius: 11, background: '#FF5A5F', opacity: 0.5 + 0.5 * Math.abs(Math.sin(t * 5))}} />
      离线语音 · 录音中
      <span style={{marginLeft: 'auto', color: 'rgba(255,255,255,0.5)', fontWeight: 500}}>00:12</span>
    </div>
    <div style={{display: 'flex', alignItems: 'center', gap: 5, height: 86, marginTop: 14}}>
      {Array.from({length: 30}).map((_, i) => (
        <div key={i} style={{flex: 1, borderRadius: 4, height: 12 + 64 * Math.abs(Math.sin(t * 6 + i * 0.55) * Math.cos(t * 2.3 + i * 0.21)), background: i % 3 === 0 ? '#8C9BFF' : '#5265FF'}} />
      ))}
    </div>
    <div style={{marginTop: 14, fontSize: 22, color: 'rgba(255,255,255,0.86)'}}>“下周三之前完成分镜…”</div>
  </div>,
  // C 图片
  <div key="c" style={{...cardBase(false), padding: 12}}>
    <div style={{height: 172, borderRadius: 16, overflow: 'hidden'}}>
      <Scenery v={0} />
    </div>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 8px 0', fontSize: 21, fontWeight: 650, color: C.ink}}>
      拍摄灵感 · 黄昏湖面
      <Icon name="image" size={20} color={C.ink3} />
    </div>
  </div>,
  // D 待办
  <div key="d" style={{...cardBase(false), padding: 28}}>
    <div style={{fontSize: 24, fontWeight: 750, color: C.ink}}>今日待办</div>
    {[
      ['整理素材库', true],
      ['写拉片笔记', true],
      ['剪辑初版', false],
    ].map(([l, ok], i) => (
      <div key={i} style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 18, fontSize: 23, color: ok ? C.ink3 : C.ink, textDecoration: ok ? 'line-through' : 'none'}}>
        <span style={{width: 26, height: 26, borderRadius: 8, background: ok ? C.brand : '#fff', border: ok ? 'none' : `2px solid ${C.line2}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          {ok ? <Icon name="check" size={18} color="#fff" stroke={2.6} /> : null}
        </span>
        {l as string}
      </div>
    ))}
  </div>,
  // E 快捷键
  <div key="e" style={{...cardBase(false), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14}}>
    <Keycap label="Ctrl" w={96} h={64} fontSize={24} />
    <span style={{fontSize: 26, color: C.ink3, fontWeight: 600}}>+</span>
    <Keycap label="·" w={64} h={64} fontSize={34} lit={1} />
  </div>,
  // F 随手记输入
  <div key="f" style={{...cardBase(false), display: 'flex', alignItems: 'center', gap: 16, padding: '0 26px'}}>
    <Icon name="edit" size={26} color={C.brand} />
    <span style={{flex: 1, fontSize: 24, color: C.ink3}}>记一笔…</span>
    <div style={{width: 52, height: 52, borderRadius: 16, background: C.brandSoft, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Icon name="mic" size={24} color={C.brand} />
    </div>
  </div>,
];

const W2Cards = (_p: {t: number}): React.ReactElement[] => [
  // A 大纲
  <div key="a" style={{...cardBase(false), padding: '26px 28px'}}>
    <div style={{fontSize: 24, fontWeight: 800, color: C.ink, marginBottom: 14}}>短视频选题与分镜</div>
    {[
      [0, '一、选题方向'],
      [1, '雨天情绪短片'],
      [1, '城市夜景 Vlog'],
      [0, '二、分镜设计'],
    ].map(([lv, l], i) => (
      <div key={i} style={{display: 'flex', alignItems: 'center', gap: 12, marginLeft: (lv as number) * 30, marginTop: 10, fontSize: 21, fontWeight: lv ? 500 : 700, color: lv ? C.ink2 : C.ink}}>
        <span style={{width: lv ? 8 : 10, height: lv ? 8 : 10, borderRadius: 10, background: lv ? '#AEB4C0' : C.brand}} />
        {l as string}
      </div>
    ))}
  </div>,
  // B 思维导图
  <div key="b" style={{...cardBase(false)}}>
    <svg width="400" height="262" viewBox="0 0 400 262" style={{position: 'absolute', inset: 0}}>
      {[52, 131, 210].map((y, i) => (
        <path key={i} d={`M 150 131 C 190 131, 190 ${y}, 228 ${y}`} stroke={[C.brand, C.sage, C.clay][i]} strokeWidth="3" fill="none" />
      ))}
    </svg>
    <div style={{position: 'absolute', left: 26, top: 108, width: 124, height: 46, borderRadius: 14, background: C.ink, color: '#fff', fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>思维导图</div>
    {['选题方向', '分镜设计', '拍摄排期'].map((l, i) => (
      <div key={i} style={{position: 'absolute', left: 228, top: 32 + i * 79, width: 146, height: 40, borderRadius: 12, border: `2px solid ${[C.brand, C.sage, C.clay][i]}`, background: '#fff', fontSize: 18, fontWeight: 650, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        {l}
      </div>
    ))}
  </div>,
  // C 看板
  <div key="c" style={{...cardBase(false), padding: 20, display: 'flex', gap: 12}}>
    {[
      ['待办', 2, '#AEB4C0'],
      ['进行中', 2, C.brand],
      ['已完成', 1, C.sage],
    ].map(([l, n, col], i) => (
      <div key={i} style={{flex: 1, background: '#F5F6F9', borderRadius: 14, padding: 10}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 6, fontSize: 16, fontWeight: 700, color: C.ink2, marginBottom: 8}}>
          <span style={{width: 8, height: 8, borderRadius: 8, background: col as string}} />
          {l as string}
        </div>
        {Array.from({length: n as number}).map((__, j) => (
          <div key={j} style={{height: 62, borderRadius: 10, background: '#fff', marginBottom: 8, border: `1px solid ${C.line}`, padding: 8}}>
            <div style={{height: 8, width: '80%', borderRadius: 4, background: '#DADDE4'}} />
            <div style={{height: 8, width: '55%', borderRadius: 4, background: '#E8EAEE', marginTop: 8}} />
          </div>
        ))}
      </div>
    ))}
  </div>,
  // D 文件夹
  <div key="d" style={{...cardBase(false), padding: '22px 22px 0', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', rowGap: 4}}>
    {[
      ['拉片', 2, C.folder],
      ['导演日志', 4, C.folder],
      ['想法', 146, C.folder],
      ['摄影参考', 14, '#8FA49A'],
      ['ae效果', 90, '#C98585'],
      ['故事', 29, C.folder],
    ].map(([l, n, col], i) => (
      <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
        <FolderIcon size={64} color={col as string} count={n as number} />
        <span style={{fontSize: 16, color: C.ink, fontWeight: 600}}>{l as string}</span>
      </div>
    ))}
  </div>,
  // E 日历
  <div key="e" style={{...cardBase(false), padding: '18px 20px'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 700, color: C.ink}}>
      <span>12 月 · 排期</span>
      <span style={{color: C.brand}}>大雪</span>
    </div>
    <div style={{display: 'flex', gap: 6, marginTop: 12}}>
      {['廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '大雪'].map((l, i) => (
        <div key={i} style={{flex: 1, height: 64, borderRadius: 10, background: i === 6 ? C.brand : '#F4F5F8', color: i === 6 ? '#fff' : C.ink, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          <span style={{fontSize: 18, fontWeight: 750}}>{i + 1}</span>
          <span style={{fontSize: 11, opacity: 0.7}}>{l}</span>
        </div>
      ))}
    </div>
  </div>,
  // F 关系图
  <div key="f" style={{...cardBase(false)}}>
    <svg width="320" height="138" viewBox="0 0 320 138" style={{position: 'absolute', inset: 0}}>
      {[
        [70, 70, 160, 40],
        [160, 40, 250, 76],
        [70, 70, 150, 108],
        [150, 108, 250, 76],
        [160, 40, 150, 108],
      ].map(([a, b, c, d], i) => (
        <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#C9CEF8" strokeWidth="2" />
      ))}
      {[
        [70, 70, 12, C.brand],
        [160, 40, 9, C.sage],
        [250, 76, 10, C.clay],
        [150, 108, 8, C.lilac],
      ].map(([x, y, r, c], i) => (
        <circle key={i} cx={x as number} cy={y as number} r={r as number} fill={c as string} />
      ))}
    </svg>
  </div>,
];

const W3Cards = ({t}: {t: number}): React.ReactElement[] => [
  // A 拍立得
  <div key="a" style={{...cardBase(false), background: '#FBFAF7', padding: '16px 16px 0', transform: 'rotate(0deg)'}}>
    <div style={{position: 'absolute', top: -6, left: 150, width: 110, height: 30, background: 'rgba(214,190,140,0.75)', transform: 'rotate(-4deg)', zIndex: 2}} />
    <div style={{height: 188, borderRadius: 6, overflow: 'hidden'}}>
      <Scenery v={3} t={t} />
    </div>
    <div style={{textAlign: 'center', paddingTop: 14, fontSize: 22, fontWeight: 650, color: '#5A4A3A'}}>春日手账 · 04/25</div>
  </div>,
  // B AI 输入
  <div key="b" style={{...cardBase(true), padding: 26, color: '#fff'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 20, color: '#AEB8FF', fontWeight: 650}}>
      <Clover size={24} color="#8C9BFF" /> AI 助手
    </div>
    <div style={{marginTop: 20, fontSize: 26, fontWeight: 650, lineHeight: 1.45}}>
      把拉片笔记整理成大纲，
      <br />
      并排进看板
    </div>
    <div style={{position: 'absolute', right: 22, bottom: 22, width: 52, height: 52, borderRadius: 16, background: C.brand, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Icon name="send" size={24} color="#fff" stroke={2.4} />
    </div>
  </div>,
  // C 主题色
  <div key="c" style={{...cardBase(true), padding: 26, color: '#fff'}}>
    <div style={{fontSize: 22, fontWeight: 700}}>主题外观</div>
    <div style={{display: 'flex', gap: 12, marginTop: 22}}>
      {[C.app, C.sage, C.clay, C.lilac, C.graphite, C.sky, C.coral].map((c, i) => (
        <div key={i} style={{width: 40, height: 40, borderRadius: 40, background: c, boxShadow: i === 3 ? `0 0 0 3px #191D28, 0 0 0 5px ${c}` : 'none'}} />
      ))}
    </div>
    <div style={{display: 'flex', gap: 10, marginTop: 24}}>
      {['#FFFFFF', '#FAF7F2', '#F2F6F3', '#1D2028'].map((c, i) => (
        <div key={i} style={{flex: 1, height: 54, borderRadius: 12, background: c, border: '1px solid rgba(255,255,255,0.15)'}} />
      ))}
    </div>
  </div>,
  // D 画板涂鸦
  <div key="d" style={{...cardBase(false), background: '#F8F4EC'}}>
    <svg width="400" height="250" viewBox="0 0 400 250" style={{position: 'absolute', inset: 0}}>
      <path d="M60 170 C 110 90, 190 80, 250 120 S 330 150, 350 90" stroke="#5265FF" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M338 82 L352 88 L346 102" stroke="#5265FF" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="120" cy="80" rx="62" ry="34" stroke="#D96B5C" strokeWidth="3.5" fill="none" transform="rotate(-8 120 80)" />
    </svg>
    <div style={{position: 'absolute', left: 74, top: 62, fontSize: 24, fontWeight: 750, color: '#3B3B3B'}}>灵感拼贴</div>
    <Sparkle size={44} color="#F2B544" style={{position: 'absolute', right: 40, bottom: 30}} />
    <div style={{position: 'absolute', left: 40, bottom: 26, width: 120, height: 70, borderRadius: 8, overflow: 'hidden', transform: 'rotate(-6deg)'}}>
      <Scenery v={4} />
    </div>
  </div>,
  // E 模型
  <div key="e" style={{...cardBase(true), padding: '0 22px', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', alignContent: 'center'}}>
    {['DeepSeek', 'Gemini', 'Ollama 本地'].map((m, i) => (
      <span key={i} style={{padding: '9px 14px', borderRadius: 11, fontSize: 19, fontWeight: 650, background: i === 2 ? C.brand : 'rgba(255,255,255,0.08)', color: '#fff'}}>
        {m}
      </span>
    ))}
  </div>,
  // F 夜景图
  <div key="f" style={{...cardBase(false), padding: 10}}>
    <div style={{width: '100%', height: '100%', borderRadius: 18, overflow: 'hidden'}}>
      <Scenery v={2} t={t} />
    </div>
  </div>,
];

const WORLDS = [
  {
    bg: C.bg,
    head: ['灵感，', '随手记下'] as const,
    dark: false,
    Cards: W1Cards,
  },
  {
    bg: 'radial-gradient(ellipse 80% 80% at 50% 45%, #6E7DFF 0%, #4F5FF0 48%, #3443D2 100%)',
    head: ['思路，', '自然成形'] as const,
    dark: true,
    Cards: W2Cards,
  },
  {
    bg: 'radial-gradient(ellipse 80% 80% at 50% 45%, #1B2131 0%, #0F121A 60%, #090B10 100%)',
    head: ['创意，', '自由生长'] as const,
    dark: true,
    Cards: W3Cards,
  },
];

const World: React.FC<{i: number; t: number; t0: number; fps: number}> = ({i, t, t0, fps}) => {
  const w = WORLDS[i];
  const cards = w.Cards({t});
  const headP = pr(t, t0 + 0.06, 0.75, ease.out);
  const grad = i === 1 ? gradText('#FFFFFF', '#CFD5FF') : i === 2 ? gradText('#8C9BFF', '#C7A6FF') : gradText();
  return (
    <AbsoluteFill style={{background: w.bg}}>
      {i === 0 ? <DotGrid /> : <DotGrid color="rgba(255,255,255,0.09)" />}
      {i === 2 ? <Glow x={960} y={520} r={620} opacity={0.32} /> : null}
      {cards.map((card, k) => {
        const s = SLOTS[k];
        const p = sp(t, t0 + 0.02 + k * 0.045, fps, {damping: 19, stiffness: 150});
        const dx = Math.sign(s.x - 960) * 220;
        const dy = Math.sign(s.y - 540) * 140;
        const fx = Math.sin(t * 1.1 + k * 1.7) * 6;
        const fy = Math.cos(t * 0.9 + k * 2.1) * 7;
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: s.x - s.w / 2,
              top: s.y - s.h / 2,
              width: s.w,
              height: s.h,
              opacity: Math.min(1, p * 1.4),
              transform: `translate(${lerp(dx, 0, p) + fx}px, ${lerp(dy, 0, p) + fy}px) rotate(${s.r + (1 - p) * s.r * 1.5}deg) scale(${lerp(0.82, 1, p)})`,
            }}
          >
            {card}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 378, display: 'flex', justifyContent: 'center', overflow: 'hidden', padding: '10px 0 22px'}}>
        <div
          style={{
            fontFamily: FONT,
            fontSize: 112,
            fontWeight: 800,
            letterSpacing: '-0.02em',
            lineHeight: 1.1,
            color: w.dark ? '#FFFFFF' : C.ink,
            transform: `translateY(${(1 - headP) * 115}%)`,
            whiteSpace: 'nowrap',
          }}
        >
          {w.head[0]}
          <span style={grad}>{w.head[1]}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const S01Opening: React.FC = () => {
  const t = useT();
  const {fps} = useVideoConfig();
  const [c1, c2, c3] = S01.clicks;

  // ── A. Logo 锁定 ─────────────────────
  const dotS = sp(t, S01.dot, fps, {damping: 14, stiffness: 220});
  const dotO = 1 - pr(t, S01.icon, 0.12);
  const parts = {
    frame: sp(t, S01.icon, fps, {damping: 15, stiffness: 210}),
    inner: sp(t, S01.icon + 0.05, fps, {damping: 18, stiffness: 210}),
    parent: sp(t, S01.icon + 0.13, fps, {damping: 14, stiffness: 240}),
    branch: pr(t, S01.icon + 0.2, 0.32, ease.out),
    c1: sp(t, S01.icon + 0.24, fps, {damping: 14, stiffness: 240}),
    c2: sp(t, S01.icon + 0.3, fps, {damping: 14, stiffness: 240}),
    spark: sp(t, S01.icon + 0.4, fps, {damping: 11, stiffness: 200}),
  };
  const lockK = pr(t, S01.lockup, 0.6, ease.out);
  const iconX = lerp(960, 690, lockK);
  const exitA = pr(t, S01.lockOut, 0.2, ease.in);
  const showA = t < S01.lockOut + 0.22;

  // ── B. 巨型动态字 ─────────────────────
  const gx = (tt: number) =>
    keys(tt, [S01.giantIn, S01.giantIn + 0.38, S01.giantOut, S01.giantOut + 0.27], [1500, 30, -50, -2100], [ease.out, ease.linear, ease.in]);
  const gvx = (gx(t) - gx(t - 1 / fps)) * fps;
  const gBlur = blurFromSpeed(gvx, fps, 0.5, 80);
  const showB = t > S01.giantIn - 0.02 && t < S01.giantOut + 0.3;

  // ── C. 三个世界 ─────────────────────
  const showC = t > S01.w1 - 0.05;
  const wipe = (c: number) => keys(t, [c, c + 0.5], [0, 2300], ease.inOut);
  const slider = sp(t, c1, fps, {damping: 22, stiffness: 260}) + sp(t, c2, fps, {damping: 22, stiffness: 260}) - 2 * sp(t, c3, fps, {damping: 24, stiffness: 240});
  const worldIdx = t < c1 ? 0 : t < c2 ? 1 : t < c3 + 0.25 ? 2 : 0;
  const segIn = sp(t, S01.w1 + 0.12, fps, {damping: 18, stiffness: 180});

  // 光标
  const cx = keys(t, [2.85, c1 - 0.08, c1 + 0.12, c2 - 0.08, c2 + 0.12, c3 - 0.08, c3 + 0.3], [1500, tabX(1) + 18, tabX(1) + 18, tabX(2) + 14, tabX(2) + 14, tabX(0) + 10, tabX(0) + 40], ease.inOut);
  const cy = keys(t, [2.85, c1 - 0.08, c1 + 0.12, c2 - 0.08, c2 + 0.12, c3 - 0.08, c3 + 0.3], [900, TAB_Y + 8, TAB_Y + 8, TAB_Y + 10, TAB_Y + 10, TAB_Y + 8, TAB_Y + 70], ease.inOut);
  const cOp = Math.min(pr(t, 2.85, 0.2), 1 - pr(t, c3 + 0.12, 0.2));
  const fx = clickFx(t, S01.clicks);

  // 结尾：点「记录」→ 浅色扩散 + 推镜进入第一章
  const endK = pr(t, c3 + 0.05, 0.5, ease.in);
  const stageScale = lerp(1, 1.04, pr(t, S01.w1, 3, ease.linear)) * lerp(1, 2.6, endK);
  const stageBlur = endK * 14;

  const tabLabel = (i: number) => ['记录', '整理', '创造'][i];
  const segBg = interpolateColors(worldIdx, [0, 1, 2], ['#FFFFFF', 'rgba(255,255,255,0.16)', '#1A1F2B']);
  const segBorder = ['rgba(17,19,24,0.07)', 'rgba(255,255,255,0.28)', 'rgba(255,255,255,0.10)'][worldIdx];
  const sliderBg = [C.ink, '#FFFFFF', C.brand][worldIdx];
  const activeTxt = ['#FFFFFF', C.brand, '#FFFFFF'][worldIdx];
  const idleTxt = [C.ink2, 'rgba(255,255,255,0.86)', 'rgba(255,255,255,0.6)'][worldIdx];

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      {/* A. Logo 锁定 */}
      {showA ? (
        <AbsoluteFill
          style={{
            transform: `scale(${lerp(1, 1.03, pr(t, S01.lockup, 1.0, ease.linear)) * lerp(1, 1.9, exitA)})`,
            opacity: 1 - exitA,
            filter: exitA > 0.01 ? `blur(${exitA * 16}px)` : undefined,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 960 - 9,
              top: 540 - 9,
              width: 18,
              height: 18,
              borderRadius: 18,
              background: C.brand,
              transform: `scale(${dotS})`,
              opacity: dotO,
            }}
          />
          {/* 文字从 Logo 背后滑出 */}
          <div style={{position: 'absolute', left: iconX + 40, top: 540 - 80, width: 760, height: 160, overflow: 'hidden'}}>
            <div
              style={{
                position: 'absolute',
                left: 52,
                top: 80,
                transform: `translate(${(1 - lockK) * -330}px, -50%)`,
                opacity: Math.min(1, lockK * 3),
                display: 'flex',
                alignItems: 'center',
                gap: 34,
                fontFamily: FONT,
                whiteSpace: 'nowrap',
              }}
            >
              <span style={{fontSize: 104, fontWeight: 850, letterSpacing: '-0.02em', color: C.ink}}>随记</span>
              <span style={{width: 2, height: 64, background: C.line2}} />
              <span style={{fontSize: 36, fontWeight: 550, color: C.ink2, letterSpacing: '0.02em'}}>全能本地笔记</span>
            </div>
          </div>
          <div style={{position: 'absolute', left: iconX - 64, top: 540 - 64}}>
            <LogoIcon size={128} parts={parts} sparkRotate={tw(t, S01.icon + 0.4, S01.icon + 0.9, -120, 0)} style={{filter: 'drop-shadow(0 18px 30px rgba(17,19,24,0.12))'}} />
          </div>
        </AbsoluteFill>
      ) : null}

      {/* B. 巨型字 */}
      {showB ? (
        <AbsoluteFill style={{justifyContent: 'center'}}>
          <DirBlur x={gBlur} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}}>
            <div
              style={{
                position: 'absolute',
                top: 540,
                left: 210,
                transform: `translate(${gx(t)}px, -50%)`,
                fontFamily: FONT,
                fontSize: 330,
                fontWeight: 900,
                letterSpacing: '-0.04em',
                lineHeight: 1,
                whiteSpace: 'nowrap',
                color: C.ink,
              }}
            >
              所想即<span style={gradText()}>所记</span>
            </div>
          </DirBlur>
        </AbsoluteFill>
      ) : null}

      {/* C. 三个世界 */}
      {showC ? (
        <AbsoluteFill style={{transform: `scale(${stageScale})`, transformOrigin: `${tabX(0)}px ${TAB_Y}px`, filter: stageBlur > 0.3 ? `blur(${stageBlur}px)` : undefined}}>
          <World i={0} t={t} t0={S01.w1} fps={fps} />
          {t > c1 ? (
            <AbsoluteFill style={{clipPath: `circle(${wipe(c1)}px at ${tabX(1)}px ${TAB_Y}px)`}}>
              <World i={1} t={t} t0={c1 + 0.08} fps={fps} />
            </AbsoluteFill>
          ) : null}
          {t > c2 ? (
            <AbsoluteFill style={{clipPath: `circle(${wipe(c2)}px at ${tabX(2)}px ${TAB_Y}px)`}}>
              <World i={2} t={t} t0={c2 + 0.08} fps={fps} />
            </AbsoluteFill>
          ) : null}
          {t > c3 ? <AbsoluteFill style={{background: C.bg, clipPath: `circle(${wipe(c3)}px at ${tabX(0)}px ${TAB_Y}px)`}} /> : null}

          {/* 分段控件 */}
          <div
            style={{
              position: 'absolute',
              left: 960 - (TAB_W * 3 + 12) / 2,
              top: TAB_Y - 34,
              width: TAB_W * 3 + 12,
              height: 68,
              borderRadius: 22,
              background: worldIdx === 0 && t > c3 ? '#FFFFFF' : segBg,
              border: `1.5px solid ${segBorder}`,
              boxShadow: worldIdx === 1 ? 'none' : '0 20px 50px -16px rgba(17,19,24,0.25)',
              opacity: Math.min(1, segIn * 1.3),
              transform: `translateY(${(1 - segIn) * 30}px) scale(${lerp(0.9, 1, segIn)})`,
              fontFamily: FONT,
            }}
          >
            <div style={{position: 'absolute', left: 6 + slider * TAB_W, top: 6, width: TAB_W, height: 56, borderRadius: 16, background: sliderBg}} />
            {[0, 1, 2].map((i) => {
              const active = Math.abs(slider - i) < 0.5;
              return (
                <div key={i} style={{position: 'absolute', left: 6 + i * TAB_W, top: 6, width: TAB_W, height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9, fontSize: 25, fontWeight: 700, color: active ? activeTxt : idleTxt}}>
                  {i === 0 ? <Icon name="edit" size={22} /> : i === 1 ? <Icon name="outline" size={22} /> : <Sparkle size={20} color={active ? activeTxt : idleTxt} />}
                  {tabLabel(i)}
                </div>
              );
            })}
          </div>
          <Cursor x={cx} y={cy} press={fx.press} ripple={fx.ripple} opacity={cOp} dark={worldIdx > 0} />
        </AbsoluteFill>
      ) : null}
      {/* 闪烁的小粒子（开场点缀） */}
      {t < 1.4
        ? Array.from({length: 10}).map((_, i) => {
            const a = (i / 10) * Math.PI * 2;
            const p = pr(t, S01.icon + 0.38, 0.7, ease.out);
            const r = 90 + 110 * p;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: iconX + Math.cos(a) * r - 3,
                  top: 540 + Math.sin(a) * r - 3,
                  width: 6,
                  height: 6,
                  borderRadius: 6,
                  background: i % 2 ? C.brand : C.brand2,
                  opacity: (1 - p) * (p > 0 ? 1 : 0) * (0.6 + 0.4 * rand(i)),
                }}
              />
            );
          })
        : null}
    </AbsoluteFill>
  );
};
