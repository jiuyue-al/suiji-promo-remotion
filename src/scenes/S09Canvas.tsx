import React from 'react';
import {AbsoluteFill, Img, interpolateColors, staticFile, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import {clickFx, colorKeys, ease, keys, lerp, pr, sp} from '../lib/anim';
import {useT} from '../lib/time';
import {AppPal, AppWindow, PAL_DARK, PAL_LIGHT, Sidebar, TabsBar, withAccent} from '../components/AppChrome';
import {Cursor} from '../components/Cursor';
import {DotGrid} from '../components/Fx';
import {Icon, Sparkle} from '../components/Icons';
import {Scenery} from '../components/Scenery';
import {Headline} from '../components/Text';

export const S09 = {
  slide: -0.32,
  lay1: 0.95,
  lay2: 1.5,
  toWin: 1.95,
  sw: [2.35, 2.75, 3.1],
  dark: 3.45,
};

// 画板元素在三种版式下的位置：[x, y, rot]
type El = {kind: 'polaroid' | 'note' | 'text' | 'star' | 'heart' | 'stamp'; img?: number; src?: string; cap?: string; w: number; h: number; L: [number, number, number][]};
const ELS: El[] = [
  {kind: 'polaroid', src: 'materials/p2-night.jpg', cap: '江边夜坐 · 22:30', w: 300, h: 350, L: [[905, 390, -6], [900, 340, 0], [860, 310, -10]]},
  {kind: 'polaroid', src: 'materials/p1-flower.jpg', cap: '暮色干花 · 深秋', w: 280, h: 330, L: [[1270, 335, 5], [1232, 340, 0], [1150, 530, 8]]},
  {kind: 'polaroid', src: 'materials/p3-night2.jpg', cap: '夜拍 · 花田边', w: 270, h: 320, L: [[1605, 470, -3], [1562, 340, 0], [1450, 330, -4]]},
  {kind: 'note', w: 270, h: 200, L: [[985, 770, 3], [905, 735, 0], [1650, 690, -6]]},
  {kind: 'text', w: 380, h: 120, L: [[1390, 770, 0], [1360, 720, 0], [1035, 840, -2]]},
  {kind: 'star', w: 80, h: 80, L: [[1180, 168, 10], [1705, 770, 0], [1575, 160, 14]]},
  {kind: 'heart', w: 72, h: 66, L: [[1715, 215, -8], [1130, 870, 0], [880, 620, -10]]},
  {kind: 'stamp', w: 120, h: 120, L: [[790, 640, -12], [1700, 150, 0], [1720, 905, 8]]},
];

const Heart: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size * 0.92} viewBox="0 0 24 22">
    <path d="M12 21 C 5 15.5 1 12 1 7 A 5.5 5.5 0 0 1 12 4.2 A 5.5 5.5 0 0 1 23 7 C 23 12 19 15.5 12 21 Z" fill={color} />
  </svg>
);

const ElView: React.FC<{e: El; t: number}> = ({e, t}) => {
  if (e.kind === 'polaroid')
    return (
      <div style={{width: e.w, height: e.h, background: '#FFFEFB', borderRadius: 6, padding: '14px 14px 0', boxShadow: '0 18px 40px -16px rgba(74,60,44,0.35)', position: 'relative'}}>
        <div style={{position: 'absolute', top: -14, left: e.w / 2 - 55, width: 110, height: 30, background: 'rgba(222,200,150,0.72)', transform: 'rotate(-4deg)'}} />
        <div style={{height: e.h - 70, overflow: 'hidden', borderRadius: 3}}>
          {e.src ? (
            <Img src={staticFile(e.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          ) : (
            <Scenery v={e.img ?? 0} t={t} />
          )}
        </div>
        <div style={{textAlign: 'center', paddingTop: 14, fontSize: 21, fontWeight: 650, color: '#5A4A3A'}}>{e.cap ?? '现场记录'}</div>
      </div>
    );
  if (e.kind === 'note')
    return (
      <div style={{width: e.w, height: e.h, background: '#DDF2E3', borderRadius: 14, padding: 22, boxShadow: '0 14px 30px -14px rgba(17,19,24,0.3)', fontSize: 27, fontWeight: 750, color: '#24503A', lineHeight: 1.45}}>
        夜间拍摄手账
        <br />
        夜景 · 22:30
      </div>
    );
  if (e.kind === 'text')
    return (
      <div style={{width: e.w, fontSize: 28, fontWeight: 600, color: '#4A3F33', lineHeight: 1.6}}>
        夜里的风很凉，
        <br />
        闪光灯把干花照得很白。
      </div>
    );
  if (e.kind === 'star') return <Sparkle size={e.w} color="#F2B544" />;
  if (e.kind === 'heart') return <Heart size={e.w} color={C.coral} />;
  return (
    <div style={{width: e.w, height: e.h, borderRadius: '50%', border: '3px dashed #C48686', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: '#B06A6A', fontWeight: 800}}>
      <span style={{fontSize: 26}}>2026</span>
      <span style={{fontSize: 18}}>秋日</span>
    </div>
  );
};

// 窗口布局
const WS = 0.8;
const WIN = {w: 1500, h: 880, left: 642, top: 196};
const VIEW = {x: 310, y: 120, w: 780, h: 740}; // 窗口内画板视图
const CONTENT = {x: 700, y: 120, w: 1120, h: 840}; // 全屏画板内容区域
const FIT = Math.min((VIEW.w * WS) / CONTENT.w, (VIEW.h * WS) / CONTENT.h);
const FIT_TX = WIN.left + VIEW.x * WS - FIT * CONTENT.x + (VIEW.w * WS - CONTENT.w * FIT) / 2;
const FIT_TY = WIN.top + VIEW.y * WS - FIT * CONTENT.y + (VIEW.h * WS - CONTENT.h * FIT) / 2;

const SWATCHES = [C.app, C.sage, C.clay, C.lilac, C.graphite, C.sky, C.coral];
const SURFACES = ['#FFFFFF', '#FAF7F2', '#F2F6F3', '#F3F6FA', '#F7F4EE', '#1D2028'];

const ThemePanel: React.FC<{pal: AppPal; sel: number; surf: number; darkK: number}> = ({pal, sel, surf, darkK}) => (
  <div style={{position: 'absolute', left: 1110, top: 70, width: 370, height: 560, borderRadius: 22, background: pal.card, border: `1px solid ${pal.line}`, boxShadow: '0 30px 70px -20px rgba(17,19,24,0.35)', padding: 24, fontFamily: FONT, zIndex: 5}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 23, fontWeight: 800, color: pal.ink}}>
      <Icon name="palette" size={24} /> 主题外观
    </div>
    <div style={{marginTop: 22, fontSize: 16, fontWeight: 600, color: pal.ink3}}>主题色 · 莫兰迪</div>
    <div style={{display: 'flex', gap: 6, marginTop: 12}}>
      {SWATCHES.map((c, i) => (
        <div key={i} style={{width: 40, height: 40, borderRadius: 40, background: c, boxShadow: i === sel ? `0 0 0 3px ${pal.card}, 0 0 0 5.5px ${c}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          {i === sel ? <Icon name="check" size={20} color="#fff" stroke={2.8} /> : null}
        </div>
      ))}
    </div>
    <div style={{marginTop: 24, fontSize: 16, fontWeight: 600, color: pal.ink3}}>纸张底色</div>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 100px)', gap: 11, marginTop: 12}}>
      {SURFACES.map((c, i) => (
        <div key={i} style={{height: 64, borderRadius: 12, background: c, border: i === surf ? `2.5px solid ${pal.accent}` : `1.5px solid ${pal.line}`}} />
      ))}
    </div>
    <div style={{marginTop: 24, fontSize: 16, fontWeight: 600, color: pal.ink3}}>外观</div>
    <div style={{position: 'relative', marginTop: 12, height: 52, borderRadius: 14, background: pal.dark > 0.5 ? '#262B37' : '#F1F2F5', display: 'flex'}}>
      <div style={{position: 'absolute', left: 4 + darkK * 157, top: 4, width: 157, height: 44, borderRadius: 11, background: pal.dark > 0.5 ? '#3A4152' : '#fff', boxShadow: '0 2px 6px rgba(17,19,24,0.12)'}} />
      {(
        [
          ['sun', '浅色'],
          ['moon', '深色'],
        ] as const
      ).map(([ic, l], i) => (
        <div key={i} style={{position: 'relative', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 18, fontWeight: 700, color: (i === 1) === darkK > 0.5 ? pal.ink : pal.ink3}}>
          <Icon name={ic} size={19} /> {l}
        </div>
      ))}
    </div>
  </div>
);

const ThemedWindow: React.FC<{pal: AppPal; paper: string; sel: number; surf: number; darkK: number}> = ({pal, paper, sel, surf, darkK}) => (
  <AppWindow w={WIN.w} h={WIN.h} pal={pal}>
    <Sidebar pal={pal} active="none" tree={false} />
    <div style={{position: 'relative', flex: 1, background: pal.body}}>
      <TabsBar
        pal={pal}
        active={0}
        tabs={[
          {label: '夜景手账 · 22:30', icon: 'doc'},
          {label: '我的文档', icon: 'folder'},
          {label: '便利贴速记', icon: 'sticky'},
        ]}
      />
      <div style={{position: 'absolute', left: VIEW.x - 290, top: VIEW.y - 54, width: VIEW.w, height: VIEW.h, borderRadius: 18, background: paper, border: `1px solid ${pal.line}`, backgroundImage: `radial-gradient(${pal.dark > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(120,100,70,0.16)'} 1.3px, transparent 1.5px)`, backgroundSize: '26px 26px'}} />
      <div style={{position: 'absolute', left: VIEW.x - 290 + 16, top: VIEW.y - 54 + 14, display: 'flex', gap: 6, padding: 5, borderRadius: 12, background: pal.card, border: `1px solid ${pal.line}`}}>
        {(['canvas', 'image', 'sticky', 'edit', 'template'] as const).map((ic, i) => (
          <div key={i} style={{width: 36, height: 34, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: i === 0 ? pal.accent : 'transparent', color: i === 0 ? '#fff' : pal.ink2}}>
            <Icon name={ic} size={18} />
          </div>
        ))}
      </div>
    </div>
    <ThemePanel pal={pal} sel={sel} surf={surf} darkK={darkK} />
  </AppWindow>
);

export const S09Canvas: React.FC = () => {
  const t = useT();
  const {fps} = useVideoConfig();

  const slide = keys(t, [S09.slide, S09.slide + 0.5], [1080, 0], ease.out);
  const toWin = pr(t, S09.toWin, 0.5, ease.inOut);
  const inWin = t > S09.toWin;

  // 主题
  const [s1, s2, s3] = S09.sw;
  const accent = colorKeys(t, [s1 - 0.01, s1 + 0.2, s2 - 0.01, s2 + 0.2, s3 - 0.01, s3 + 0.2], [C.app, C.sage, C.sage, C.clay, C.clay, C.lilac]);
  const paper = colorKeys(t, [s1 - 0.01, s1 + 0.25, s2 - 0.01, s2 + 0.25, s3 - 0.01, s3 + 0.25], ['#F6F1E8', '#EEF4EF', '#EEF4EF', '#F8F2EA', '#F8F2EA', '#F2F1F8']);
  const sel = t < s1 ? 0 : t < s2 ? 1 : t < s3 ? 2 : 3;
  const surf = t < s1 ? 1 : t < s2 ? 2 : t < s3 ? 4 : 3;
  const lightPal: AppPal = {...withAccent(PAL_LIGHT, accent), side: interpolateColors(0.05, [0, 1], [PAL_LIGHT.side, accent])};
  const darkPal: AppPal = withAccent(PAL_DARK, '#A497D6');
  const darkWipe = keys(t, [S09.dark + 0.02, S09.dark + 0.6], [0, 2000], ease.inOut);

  // 光标（窗口坐标）
  const swX = (i: number) => 1110 + 24 + i * 46 + 20;
  const swY = 70 + 24 + 36 + 22 + 12 + 20;
  const dkX = 1110 + 24 + 4 + 157 + 78;
  const dkY = 70 + 450;
  const cX = keys(t, [2.1, s1 - 0.05, s2 - 0.05, s3 - 0.05, S09.dark - 0.05, S09.dark + 0.4], [900, swX(1), swX(2), swX(3), dkX, dkX - 40], ease.inOut);
  const cY = keys(t, [2.1, s1 - 0.05, s2 - 0.05, s3 - 0.05, S09.dark - 0.05, S09.dark + 0.4], [700, swY, swY, swY, dkY, dkY + 90], ease.inOut);
  const cOp = Math.min(pr(t, 2.1, 0.2), 1 - pr(t, S09.dark + 0.35, 0.2));
  const fx = clickFx(t, [s1, s2, s3, S09.dark]);
  const darkK = sp(t, S09.dark, fps, {damping: 22, stiffness: 260});

  // 版式编号
  const ver = t < S09.lay1 ? '03' : t < S09.lay2 ? '11' : '18';
  const verFlip = Math.max(keys(t, [S09.lay1 - 0.05, S09.lay1, S09.lay1 + 0.2], [0, 1, 0], [ease.in, ease.out]), keys(t, [S09.lay2 - 0.05, S09.lay2, S09.lay2 + 0.2], [0, 1, 0], [ease.in, ease.out]));

  const drift = lerp(1, 1.025, pr(t, S09.toWin, 2.2, ease.linear));

  return (
    <AbsoluteFill style={{transform: `translateY(${slide}px)`}}>
      <AbsoluteFill style={{background: C.bg}}>
        <DotGrid opacity={toWin} />
      </AbsoluteFill>

      {/* 主题窗口（第二段） */}
      {inWin ? (
        <div style={{position: 'absolute', left: WIN.left, top: WIN.top, width: WIN.w, height: WIN.h, transformOrigin: '0 0', transform: `scale(${WS * drift})`, opacity: toWin}}>
          <ThemedWindow pal={lightPal} paper={paper} sel={sel} surf={surf} darkK={0} />
          {t > S09.dark ? (
            <div style={{position: 'absolute', inset: 0, clipPath: `circle(${darkWipe}px at ${dkX}px ${dkY}px)`}}>
              <ThemedWindow pal={darkPal} paper="#22252E" sel={3} surf={5} darkK={darkK} />
            </div>
          ) : null}
          <Cursor x={cX} y={cY} press={fx.press} ripple={fx.ripple} opacity={cOp} scale={1.25} dark={t > S09.dark + 0.2} />
        </div>
      ) : null}

      {/* 画板（第一段全屏 → 缩进窗口） */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1920,
          height: 1080,
          transformOrigin: '0 0',
          transform: `translate(${lerp(0, FIT_TX, toWin)}px, ${lerp(0, FIT_TY, toWin)}px) scale(${lerp(1, FIT, toWin) * (inWin ? drift : 1)})`,
        }}
      >
        <div style={{position: 'absolute', inset: 0, background: '#F6F1E8', opacity: 1 - toWin, backgroundImage: 'radial-gradient(rgba(120,100,70,0.16) 1.3px, transparent 1.5px)', backgroundSize: '30px 30px'}} />
        {/* 手绘箭头 */}
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: 1 - pr(t, S09.lay1 - 0.1, 0.25)}}>
          <path d="M 1060 560 C 1120 640, 1190 650, 1265 600" stroke={C.brand} strokeWidth={4} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pr(t, 0.45, 0.4)} />
          <path d="M 1248 588 L 1268 600 L 1252 616" stroke={C.brand} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={pr(t, 0.82, 0.1)} />
          <ellipse cx={1390} cy={772} rx={210} ry={70} stroke={C.coral} strokeWidth={3.5} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pr(t, 0.6, 0.4)} transform="rotate(-3 1390 772)" />
        </svg>
        {ELS.map((e, i) => {
          const ap = sp(t, 0.02 + i * 0.05, fps, {damping: 15, stiffness: 190});
          const k1 = sp(t, S09.lay1 + i * 0.025, fps, {damping: 18, stiffness: 170});
          const k2 = sp(t, S09.lay2 + i * 0.025, fps, {damping: 18, stiffness: 170});
          const [a, b, c] = e.L;
          const x = a[0] + (b[0] - a[0]) * k1 + (c[0] - b[0]) * k2;
          const y = a[1] + (b[1] - a[1]) * k1 + (c[1] - b[1]) * k2;
          const r = a[2] + (b[2] - a[2]) * k1 + (c[2] - b[2]) * k2;
          return (
            <div key={i} style={{position: 'absolute', left: x - e.w / 2, top: y - e.h / 2, width: e.w, height: e.h, opacity: Math.min(1, ap * 1.5), transform: `rotate(${r + (1 - ap) * 14}deg) scale(${lerp(0.6, 1, ap)})`}}>
              <ElView e={e} t={t} />
            </div>
          );
        })}
      </div>

      {/* 标题：自由画板 → 主题外观 */}
      <Headline t={t} at={0.08} out={S09.toWin - 0.08} eyebrow="创造 · 自由画板" lines={['自由画板，', [{g: '随手成册'}]]} sub="25 套手账版式 · 拍立得 / 胶带 / 贴纸" size={100} subSize={27} style={{left: 118, top: 300}} />
      {t < S09.toWin + 0.1 ? (
        <div style={{position: 'absolute', left: 118, top: 690, opacity: Math.min(pr(t, 0.5, 0.3), 1 - pr(t, S09.toWin - 0.1, 0.3)), display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px', borderRadius: 16, background: '#fff', border: `1.5px solid ${C.line}`, fontFamily: FONT, fontSize: 24, fontWeight: 700, color: C.ink, boxShadow: '0 10px 30px -14px rgba(17,19,24,0.25)'}}>
          <Icon name="template" size={24} color={C.brand} />
          版式
          <span style={{display: 'inline-block', color: C.brand, transform: `translateY(${-verFlip * 8}px)`, opacity: 1 - verFlip * 0.6, minWidth: 30}}>{ver}</span>
          <span style={{color: C.ink3}}>/ 25</span>
        </div>
      ) : null}
      <Headline t={t} at={S09.toWin + 0.08} eyebrow="创造 · 主题外观" lines={['百变主题，', [{g: '随心而换'}]]} sub="莫兰迪配色 · 纸张底色 · 深色模式" size={96} subSize={27} style={{left: 118, top: 330}} />
    </AbsoluteFill>
  );
};
