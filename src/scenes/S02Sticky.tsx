import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import {blurFromSpeed, caretOn, clickFx, ease, keys, lerp, pr, sp, typed} from '../lib/anim';
import {useT} from '../lib/time';
import {Cursor, Keycap} from '../components/Cursor';
import {DirBlur, DotGrid} from '../components/Fx';
import {Headline} from '../components/Text';

export const S02 = {
  keysIn: -0.05,
  press: 0.5,
  noteOut: 0.62,
  typeAt: 1.02,
  wallAt: 1.05,
  grab: 2.55,
  drop: 3.2,
  exit: 3.72,
};

type Note = {x: number; y: number; w: number; h: number; r: number; bg: string; edge: string; ink: string; text: string; kind?: 'grid' | 'lined' | 'dots'};

const NOTES: Note[] = [
  {x: 855, y: 262, w: 300, h: 250, r: 3, bg: '#DDF2E3', edge: '#B9DEC6', ink: '#24503A', text: '配色参考：\n莫兰迪灰蓝', kind: 'dots'},
  {x: 1630, y: 236, w: 320, h: 250, r: -3, bg: '#E8E2FA', edge: '#CFC4F2', ink: '#45367A', text: '剪辑节奏\n卡 120 BPM'},
  {x: 1660, y: 650, w: 300, h: 260, r: 4, bg: '#FBDDE4', edge: '#F2BCC9', ink: '#7A2F43', text: '周三前\n交分镜'},
  {x: 862, y: 724, w: 320, h: 262, r: -4, bg: '#EAD9BD', edge: '#D7BF98', ink: '#5A4325', text: '读书笔记\n第 3 章'},
  {x: 1250, y: 905, w: 380, h: 180, r: 2, bg: '#FFFFFF', edge: '#DDE1E8', ink: C.ink, text: '素材清单 ✓', kind: 'grid'},
  {x: 1290, y: 108, w: 300, h: 150, r: -2, bg: '#F3F6FF', edge: '#D5DDF5', ink: '#2F3E7A', text: '早 9 点 组会', kind: 'lined'},
];

const Paper: React.FC<{n: Note; children?: React.ReactNode; lift?: number}> = ({n, children, lift = 0}) => (
  <div
    style={{
      width: '100%',
      height: '100%',
      borderRadius: 18,
      background: n.bg,
      border: `1.5px solid ${n.edge}`,
      boxShadow: `0 ${10 + lift * 26}px ${30 + lift * 40}px -14px rgba(17,19,24,${0.18 + lift * 0.14})`,
      position: 'relative',
      overflow: 'hidden',
      fontFamily: FONT,
      padding: '26px 28px',
      backgroundImage:
        n.kind === 'grid'
          ? 'linear-gradient(rgba(17,19,24,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(17,19,24,0.06) 1px, transparent 1px)'
          : n.kind === 'lined'
            ? 'linear-gradient(transparent 33px, rgba(82,101,255,0.16) 34px)'
            : n.kind === 'dots'
              ? 'radial-gradient(rgba(36,80,58,0.18) 1.4px, transparent 1.6px)'
              : undefined,
      backgroundSize: n.kind === 'grid' ? '24px 24px' : n.kind === 'lined' ? '100% 34px' : n.kind === 'dots' ? '20px 20px' : undefined,
    }}
  >
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 12, background: n.edge, opacity: 0.55}} />
    {children ?? (
      <div style={{fontSize: 34, fontWeight: 750, color: n.ink, lineHeight: 1.4, whiteSpace: 'pre-line', marginTop: 6}}>{n.text}</div>
    )}
  </div>
);

export const S02Sticky: React.FC = () => {
  const t = useT();
  const {fps} = useVideoConfig();

  // 键帽
  const kIn = (d: number) => sp(t, S02.keysIn + d, fps, {damping: 16, stiffness: 200});
  const press = keys(t, [S02.press - 0.06, S02.press, S02.press + 0.16], [0, 1, 0.35], [ease.in, ease.out]);
  const lit = pr(t, S02.press - 0.02, 0.12, ease.out);
  const keysOut = pr(t, S02.noteOut, 0.35, ease.in);

  // 主便利贴
  const mainP = sp(t, S02.noteOut, fps, {damping: 17, stiffness: 150});
  const mainX = lerp(960, 1238, mainP);
  const mainY = lerp(560, 500, mainP);
  const text = '周六拍摄：雨后街景\n记得带 ND 减光镜';
  const shown = typed(text, t, S02.typeAt, 15);

  // 拖拽：第 2 张（薰衣草）
  const g0 = S02.grab;
  const g1 = S02.drop;
  const dragK = keys(t, [g0 + 0.05, g1 - 0.05], [0, 1], ease.inOut);
  const lift = keys(t, [g0 - 0.02, g0 + 0.12, g1 - 0.05, g1 + 0.18], [0, 1, 1, 0], [ease.out, ease.linear, ease.out]);
  const dragFrom = {x: NOTES[1].x, y: NOTES[1].y};
  const dragTo = {x: 1490, y: 330};
  const curX = keys(t, [2.1, g0 - 0.02, g1, g1 + 0.45], [1820, dragFrom.x + 40, dragTo.x + 40, dragTo.x + 140], ease.inOut);
  const curY = keys(t, [2.1, g0 - 0.02, g1, g1 + 0.45], [520, dragFrom.y + 30, dragTo.y + 30, dragTo.y + 160], ease.inOut);
  const curOp = Math.min(pr(t, 2.1, 0.2), 1 - pr(t, g1 + 0.3, 0.2));
  const fx = clickFx(t, [g0]);

  // 整体离场（横向甩镜）
  const ex = (tt: number) => keys(tt, [S02.exit, S02.exit + 0.36], [0, -2100], ease.in);
  const vx = (ex(t) - ex(t - 1 / fps)) * fps;
  const mb = blurFromSpeed(vx, fps, 0.5, 70);

  return (
    <AbsoluteFill>
      <DotGrid offsetX={ex(t) * 0.3} />
      <DirBlur x={mb} style={{position: 'absolute', inset: 0, transform: `translateX(${ex(t)}px)`}}>
        {/* 键帽 */}
        {keysOut < 1 ? (
          <div
            style={{
              position: 'absolute',
              left: 960,
              top: 560,
              transform: `translate(-50%, -50%) scale(${lerp(1, 0.6, keysOut)})`,
              opacity: 1 - keysOut,
              display: 'flex',
              alignItems: 'center',
              gap: 30,
            }}
          >
            <div style={{opacity: Math.min(1, kIn(0) * 1.5), transform: `translateY(${(1 - kIn(0)) * -70}px)`}}>
              <Keycap label="Ctrl" w={250} h={150} press={press} lit={lit} fontSize={54} />
            </div>
            <div style={{fontFamily: FONT, fontSize: 64, fontWeight: 600, color: C.ink3, opacity: kIn(0.06)}}>+</div>
            <div style={{opacity: Math.min(1, kIn(0.08) * 1.5), transform: `translateY(${(1 - kIn(0.08)) * -70}px)`}}>
              <Keycap label="·" w={150} h={150} press={press} lit={lit} fontSize={80} />
            </div>
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: -92,
                transform: 'translateX(-50%)',
                whiteSpace: 'nowrap',
                fontFamily: FONT,
                fontSize: 26,
                fontWeight: 600,
                color: C.ink2,
                opacity: pr(t, 0.05, 0.4),
                letterSpacing: '0.04em',
              }}
            >
              任意界面 · 一键呼出
            </div>
          </div>
        ) : null}

        {/* 便利贴墙 */}
        {NOTES.map((n, i) => {
          const p = sp(t, S02.wallAt + 0.1 + i * 0.07, fps, {damping: 17, stiffness: 160});
          const isDrag = i === 1;
          const x = isDrag ? lerp(dragFrom.x, dragTo.x, dragK) : n.x;
          const y = isDrag ? lerp(dragFrom.y, dragTo.y, dragK) : n.y;
          const rot = isDrag ? lerp(n.r, 0, lift) : n.r;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x - n.w / 2,
                top: y - n.h / 2,
                width: n.w,
                height: n.h,
                opacity: Math.min(1, p * 1.5),
                transform: `translate(${(1 - p) * 160}px, ${(1 - p) * 220}px) rotate(${rot + (1 - p) * 12}deg) scale(${lerp(0.7, 1, p) * (1 + lift * 0.05 * (isDrag ? 1 : 0))})`,
                zIndex: isDrag ? 20 : 1,
              }}
            >
              <Paper n={n} lift={isDrag ? lift : 0} />
            </div>
          );
        })}

        {/* 主便利贴（从键帽里弹出） */}
        {t > S02.noteOut - 0.02 ? (
          <div
            style={{
              position: 'absolute',
              left: mainX - 240,
              top: mainY - 210,
              width: 480,
              height: 420,
              opacity: Math.min(1, mainP * 2),
              transform: `scale(${lerp(0.25, 1, mainP)}) rotate(${lerp(8, -2, mainP)}deg)`,
              zIndex: 10,
            }}
          >
            <Paper n={{x: 0, y: 0, w: 480, h: 420, r: 0, bg: '#FFF2A6', edge: '#EED877', ink: '#3B3212', text: ''}}>
              <div style={{display: 'flex', justifyContent: 'space-between', color: '#8A6E12', fontSize: 22, fontWeight: 700, marginTop: 4}}>
                <span>便利贴速记</span>
                <span style={{fontWeight: 500}}>22:26</span>
              </div>
              <div style={{marginTop: 26, fontSize: 40, fontWeight: 750, color: '#3B3212', lineHeight: 1.5, whiteSpace: 'pre-line'}}>
                {shown}
                <span style={{display: 'inline-block', width: 3, height: 40, background: '#8A6E12', marginLeft: 4, verticalAlign: '-6px', opacity: caretOn(t) || t < S02.typeAt + 1.3 ? 1 : 0}} />
              </div>
              <div style={{position: 'absolute', left: 28, right: 28, bottom: 24, display: 'flex', gap: 10}}>
                {['拍摄', '待办'].map((tag, k) => (
                  <span key={k} style={{fontSize: 19, fontWeight: 650, padding: '6px 14px', borderRadius: 999, background: 'rgba(138,110,18,0.12)', color: '#8A6E12', opacity: pr(t, 2.2 + k * 0.08, 0.3)}}>
                    # {tag}
                  </span>
                ))}
              </div>
            </Paper>
          </div>
        ) : null}

        <Headline
          t={t}
          at={0.95}
          eyebrow="记录 · 便利贴速记"
          lines={['灵感闪现，', [{g: '一键速记'}]]}
          sub="Ctrl + · 全局呼出 · 8 种便签纸 · 自由拖拽"
          size={100}
          subSize={27}
          style={{left: 118, top: 330}}
        />
        <Cursor x={curX} y={curY} press={fx.press} ripple={fx.ripple} opacity={curOp} grab={lift > 0.5} />
      </DirBlur>
    </AbsoluteFill>
  );
};
