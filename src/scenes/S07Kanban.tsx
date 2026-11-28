import React from 'react';
import {AbsoluteFill, Img, staticFile, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import {clickFx, ease, keys, lerp, pr, sp} from '../lib/anim';
import {useT} from '../lib/time';
import {Cursor} from '../components/Cursor';
import {DotGrid} from '../components/Fx';
import {Icon} from '../components/Icons';
import {Scenery} from '../components/Scenery';
import {Headline} from '../components/Text';

export const S07 = {
  enter: -0.1,
  grab: 1.0,
  drop: 1.75,
  pan: 2.05,
  ctx: 3.05,
  add: 3.42,
};

const PANEL_X = 690;
const PANEL_W = 1140;
const COL_W = 344;
const GAP = 22;
const colX = (i: number) => 32 + i * (COL_W + GAP);

type Card = {title: string; tag: string; tagCol: string; due: string; img?: number; src?: string; done?: boolean};
const H_IMG = 196;
const H_TXT = 112;
const ch = (c: Card) => (c.img !== undefined || c.src !== undefined ? H_IMG : H_TXT);

const TODO: Card[] = [
  {title: '夜景人像拍摄', tag: '拍摄', tagCol: C.brand, due: '12/5', src: 'materials/p2-night.jpg'},
  {title: '写分镜脚本', tag: '文案', tagCol: C.coral, due: '12/2'},
  {title: '挑选配乐', tag: '声音', tagCol: C.lilac, due: '12/3'},
  {title: '调色预设', tag: '调色', tagCol: C.clay, due: '12/6'},
];
const DOING: Card[] = [
  {title: '剪辑粗剪', tag: '剪辑', tagCol: C.sage, due: '12/1', src: 'materials/s1-timeline.jpg'},
  {title: '字幕校对', tag: '文案', tagCol: C.coral, due: '12/2'},
];
const DONE: Card[] = [
  {title: '选题会', tag: '策划', tagCol: C.app, due: '11/28', done: true},
  {title: '器材清单', tag: '拍摄', tagCol: C.brand, due: '11/29', done: true},
  {title: '场地踩点', tag: '拍摄', tagCol: C.brand, due: '11/30', done: true},
];

const KCard: React.FC<{c: Card; lift?: number}> = ({c, lift = 0}) => (
  <div
    style={{
      width: COL_W - 28,
      height: ch(c),
      borderRadius: 18,
      background: '#fff',
      border: `1.5px solid ${lift > 0.05 ? C.brand : '#E6E8EE'}`,
      boxShadow: `0 ${4 + lift * 30}px ${14 + lift * 40}px -${6 + lift * 6}px rgba(17,19,24,${0.12 + lift * 0.2})`,
      overflow: 'hidden',
      fontFamily: FONT,
    }}
  >
    {c.src ? (
      <div style={{height: 92, overflow: 'hidden'}}>
        <Img src={staticFile(c.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
    ) : c.img !== undefined ? (
      <div style={{height: 92}}>
        <Scenery v={c.img} />
      </div>
    ) : null}
    <div style={{padding: '16px 18px'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 22, fontWeight: 700, color: c.done ? C.ink3 : C.ink, textDecoration: c.done ? 'line-through' : 'none'}}>
        {c.done ? <Icon name="check" size={20} color={C.sage} stroke={2.6} /> : null}
        {c.title}
      </div>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12}}>
        <span style={{fontSize: 15, fontWeight: 700, padding: '4px 11px', borderRadius: 8, background: `${c.tagCol}1F`, color: c.tagCol}}>{c.tag}</span>
        <span style={{display: 'flex', alignItems: 'center', gap: 5, fontSize: 15, color: C.ink3}}>
          <Icon name="calendar" size={15} /> {c.due}
        </span>
      </div>
    </div>
  </div>
);

const DAYS = [
  ['1', '周二', '廿三'],
  ['2', '周三', '廿四'],
  ['3', '周四', '廿五'],
  ['4', '周五', '廿六'],
  ['5', '周六', '廿七'],
  ['6', '周日', '廿八'],
  ['7', '周一', '大雪'],
];
const BARS = [
  {row: 0, s: 0, n: 4, l: '剪辑粗剪', col: C.sage},
  {row: 1, s: 1, n: 2, l: '写分镜脚本', col: C.coral},
  {row: 1, s: 4, n: 2, l: '雨后街景拍摄', col: C.brand},
  {row: 2, s: 2, n: 3, l: '挑选配乐', col: C.lilac},
  {row: 2, s: 5, n: 1, l: '调色', col: C.clay},
];

export const S07Kanban: React.FC = () => {
  const t = useT();
  const {fps} = useVideoConfig();

  const enter = pr(t, S07.enter, 0.55, ease.out);
  const dragK = keys(t, [S07.grab + 0.05, S07.drop - 0.05], [0, 1], ease.inOut);
  const lift = keys(t, [S07.grab - 0.02, S07.grab + 0.12, S07.drop - 0.06, S07.drop + 0.2], [0, 1, 1, 0], [ease.out, ease.linear, ease.out]);
  const fill = sp(t, S07.grab + 0.18, fps, {damping: 20, stiffness: 190}); // 待办列补位
  const make = sp(t, S07.grab + 0.42, fps, {damping: 20, stiffness: 190}); // 进行中让位
  const progress = Math.round(lerp(40, 55, pr(t, S07.drop + 0.05, 0.5, ease.out)));

  // 镜头下摇到时间轴
  const pan = pr(t, S07.pan, 0.75, ease.inOut);
  const camY = lerp(0, -640, pan);
  const rx = lerp(7, 4, pan);

  // 拖拽卡片位置（面板坐标）
  const cardTop = 140;
  const from = {x: colX(0) + 14, y: cardTop};
  const to = {x: colX(1) + 14, y: cardTop};
  const dx = lerp(from.x, to.x, dragK);
  const dy = lerp(from.y, to.y, dragK) - Math.sin(dragK * Math.PI) * 50;

  // 光标（面板坐标）
  const cX = keys(t, [0.5, S07.grab - 0.03, S07.drop, S07.drop + 0.3, S07.ctx - 0.05, S07.add - 0.05, S07.add + 0.3], [1000, from.x + 200, to.x + 200, to.x + 260, 1036, 921, 960], ease.inOut);
  const cY = keys(t, [0.5, S07.grab - 0.03, S07.drop, S07.drop + 0.3, S07.ctx - 0.05, S07.add - 0.05, S07.add + 0.3], [900, from.y + 60, to.y + 60, to.y + 150, 1201, 1237, 1290], ease.inOut);
  const cOp = Math.min(pr(t, 0.5, 0.2), 1 - pr(t, S07.add + 0.3, 0.2));
  const fx = clickFx(t, [S07.grab, S07.ctx, S07.add]);

  const ctxP = keys(t, [S07.ctx, S07.ctx + 0.15, S07.add, S07.add + 0.12], [0, 1, 1, 0], [ease.out, ease.linear, ease.in]);
  const newBlock = sp(t, S07.add + 0.05, fps, {damping: 13, stiffness: 240});

  const colHead = (i: number, label: string, n: number, dot: string) => (
    <div style={{position: 'absolute', left: colX(i), top: 84, width: COL_W, display: 'flex', alignItems: 'center', gap: 10, fontSize: 22, fontWeight: 750, color: C.ink, padding: '0 10px'}}>
      <span style={{width: 11, height: 11, borderRadius: 11, background: dot}} />
      {label}
      <span style={{fontSize: 18, fontWeight: 600, color: C.ink3}}>{n}</span>
      <span style={{marginLeft: 'auto', color: C.ink3}}>
        <Icon name="plus" size={20} />
      </span>
    </div>
  );

  return (
    <AbsoluteFill style={{opacity: enter, transform: `scale(${lerp(0.92, 1, enter)})`, filter: enter < 0.98 ? `blur(${(1 - enter) * 12}px)` : undefined}}>
      <DotGrid />
      <Headline
        t={t}
        at={0.15}
        eyebrow="整理 · 项目看板与排期"
        lines={['从想法，', [{g: '到落地'}]]}
        sub="拖拽看板 · 时间轴排期 · 农历节气"
        size={100}
        subSize={27}
        style={{left: 118, top: 330}}
      />
      <AbsoluteFill style={{perspective: 2600}}>
        <div style={{position: 'absolute', left: PANEL_X, top: 90, width: PANEL_W, height: 2000, transformOrigin: '50% 20%', transform: `translateY(${camY}px) rotateX(${rx}deg) rotateY(-9deg)`, fontFamily: FONT}}>
          {/* 看板面板 */}
          <div style={{position: 'absolute', left: 0, top: 0, width: PANEL_W, height: 900, borderRadius: 30, background: '#F7F8FA', border: '1px solid #E2E5EB', boxShadow: '0 50px 110px -40px rgba(17,19,24,0.35)'}}>
            <div style={{position: 'absolute', left: 32, right: 32, top: 26, display: 'flex', alignItems: 'center', gap: 14}}>
              <Icon name="kanban" size={26} color={C.ink} />
              <span style={{fontSize: 27, fontWeight: 800, color: C.ink}}>雨天短片 · 制作看板</span>
              <div style={{marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12, fontSize: 17, color: C.ink2, fontWeight: 600}}>
                交付进度
                <div style={{width: 180, height: 10, borderRadius: 10, background: '#E3E6EC', overflow: 'hidden'}}>
                  <div style={{width: `${progress}%`, height: '100%', background: `linear-gradient(90deg, ${C.brand}, ${C.brand2})`}} />
                </div>
                <span style={{fontSize: 20, fontWeight: 800, color: C.brand, width: 52}}>{progress}%</span>
              </div>
            </div>
            {colHead(0, '待办', dragK > 0.5 ? 3 : 4, '#AEB4C0')}
            {colHead(1, '进行中', dragK > 0.5 ? 3 : 2, C.brand)}
            {colHead(2, '已完成', 3, C.sage)}
            {[0, 1, 2].map((i) => (
              <div key={i} style={{position: 'absolute', left: colX(i), top: 126, width: COL_W, height: 740, borderRadius: 22, background: '#EEF0F4'}} />
            ))}
            {/* 进行中的落点占位 */}
            {dragK > 0.15 && dragK < 0.99 ? (
              <div style={{position: 'absolute', left: colX(1) + 14, top: cardTop, width: COL_W - 28, height: H_IMG, borderRadius: 18, border: `2px dashed ${C.brand}`, background: 'rgba(82,101,255,0.05)', opacity: Math.min(1, make * 1.4)}} />
            ) : null}
            {/* 待办列 */}
            {TODO.slice(1).map((c, i) => {
              let y = cardTop + H_IMG + 14;
              for (let k = 1; k <= i; k++) y += ch(TODO[k]) + 14;
              y -= (H_IMG + 14) * fill;
              return (
                <div key={i} style={{position: 'absolute', left: colX(0) + 14, top: y}}>
                  <KCard c={c} />
                </div>
              );
            })}
            {/* 进行中列 */}
            {DOING.map((c, i) => {
              let y = cardTop;
              for (let k = 0; k < i; k++) y += ch(DOING[k]) + 14;
              y += (H_IMG + 14) * make;
              return (
                <div key={i} style={{position: 'absolute', left: colX(1) + 14, top: y}}>
                  <KCard c={c} />
                </div>
              );
            })}
            {/* 已完成列 */}
            {DONE.map((c, i) => (
              <div key={i} style={{position: 'absolute', left: colX(2) + 14, top: cardTop + i * (H_TXT + 14)}}>
                <KCard c={c} />
              </div>
            ))}
            {/* 被拖动的卡片 */}
            <div style={{position: 'absolute', left: dx, top: dy, transform: `rotate(${lift * 3.5}deg) scale(${1 + lift * 0.04})`, zIndex: 5}}>
              <KCard c={TODO[0]} lift={lift} />
            </div>
          </div>

          {/* 时间轴 + 农历 */}
          <div style={{position: 'absolute', left: 0, top: 940, width: PANEL_W, height: 560, borderRadius: 30, background: '#fff', border: '1px solid #E2E5EB', boxShadow: '0 50px 110px -40px rgba(17,19,24,0.35)'}}>
            <div style={{position: 'absolute', left: 32, right: 32, top: 26, display: 'flex', alignItems: 'center', gap: 14}}>
              <Icon name="calendar" size={26} color={C.ink} />
              <span style={{fontSize: 27, fontWeight: 800, color: C.ink}}>时间轴排期</span>
              <span style={{marginLeft: 'auto', fontSize: 18, fontWeight: 700, color: C.ink2, padding: '8px 16px', borderRadius: 12, background: '#F3F5F8'}}>‹ 2026 年 12 月 ›</span>
            </div>
            {DAYS.map(([d, w, l], i) => {
              const jq = l === '大雪';
              return (
                <div key={i} style={{position: 'absolute', left: 170 + i * 134, top: 92, width: 124, height: 96, borderRadius: 16, background: jq ? C.brand : '#F5F6F9', color: jq ? '#fff' : C.ink, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                  <span style={{fontSize: 14, opacity: 0.7}}>{w}</span>
                  <span style={{fontSize: 30, fontWeight: 800, lineHeight: 1.15}}>{d}</span>
                  <span style={{fontSize: 14, fontWeight: jq ? 700 : 500, opacity: jq ? 1 : 0.65}}>{l}</span>
                </div>
              );
            })}
            {['剪辑', '前期', '声音'].map((r, i) => (
              <div key={i} style={{position: 'absolute', left: 32, top: 220 + i * 98, width: 1076, height: 82, borderRadius: 16, background: '#FAFBFC', border: '1px solid #EFF1F4'}}>
                <span style={{position: 'absolute', left: 22, top: 26, fontSize: 21, fontWeight: 750, color: C.ink}}>{r}</span>
              </div>
            ))}
            {BARS.map((b, i) => {
              const p = sp(t, S07.pan + 0.35 + i * 0.07, fps, {damping: 20, stiffness: 170});
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: 170 + b.s * 134,
                    top: 232 + b.row * 98,
                    width: (b.n * 134 - 10) * p,
                    height: 58,
                    borderRadius: 14,
                    background: b.col,
                    color: '#fff',
                    fontSize: 19,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 16px',
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {b.l}
                </div>
              );
            })}
            {/* 右键新增每日任务 */}
            {newBlock > 0.001 ? (
              <div style={{position: 'absolute', left: 170 + 6 * 134, top: 232 + 0 * 98, width: 124, height: 58, borderRadius: 14, background: C.coral, color: '#fff', fontSize: 19, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${newBlock})`}}>
                交付成片
              </div>
            ) : null}
            {ctxP > 0 ? (
              <div style={{position: 'absolute', left: 806, top: 268, width: 230, borderRadius: 16, background: '#fff', border: '1px solid #E2E5EB', boxShadow: '0 24px 50px -16px rgba(17,19,24,0.35)', padding: 8, opacity: ctxP, transform: `scale(${lerp(0.9, 1, ctxP)})`, transformOrigin: 'top right', zIndex: 4}}>
                {['添加每日任务', '设为节点', '关联文档'].map((m, i) => (
                  <div key={i} style={{height: 46, display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', borderRadius: 10, fontSize: 18, fontWeight: 600, color: i === 0 ? C.brand : C.ink, background: i === 0 ? C.brandSoft : 'transparent'}}>
                    <Icon name={i === 0 ? 'plus' : i === 1 ? 'star' : 'link'} size={17} />
                    {m}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
          <Cursor x={cX} y={cY} press={fx.press} ripple={fx.ripple} opacity={cOp} grab={lift > 0.5} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
