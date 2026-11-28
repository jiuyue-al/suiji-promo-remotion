import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import {clickFx, ease, keys, lerp, pr, sp} from '../lib/anim';
import {useT} from '../lib/time';
import {AppWindow, PAL_LIGHT, Sidebar, TabsBar} from '../components/AppChrome';
import {Cursor} from '../components/Cursor';
import {DotGrid} from '../components/Fx';
import {Icon} from '../components/Icons';
import {Headline, Pill} from '../components/Text';

export const S06 = {
  items: 0.12,
  split: 2.45,
  addItem: 3.38,
  mindmap: 4.45,
  zoom: 5.5,
};

const WIN_W = 1640;
const WIN_H = 960;
const MX = 290;
const MY = 54;
const HEAD_H = 130; // 主区域内：标签栏 50 + 文档头 80
const MAIN_W = 1350;
const PANE_H = WIN_H - MY - HEAD_H;

type Item = {lv: 0 | 1; text: string; t: number};
const ITEMS: Item[] = [
  {lv: 0, text: '一、选题方向', t: 0.12},
  {lv: 1, text: '雨天情绪短片', t: 0.36},
  {lv: 1, text: '城市夜景 Vlog', t: 0.58},
  {lv: 0, text: '二、分镜设计', t: 0.8},
  {lv: 1, text: '开场：空镜 + 环境音', t: 1.02},
  {lv: 1, text: '转场：倒放 + 卡点', t: 1.24},
  {lv: 0, text: '三、拍摄排期', t: 1.46},
  {lv: 1, text: '周六 · 雨后街景', t: 1.66},
];
const NEW_ITEM = '结尾：慢门光轨';

// 思维导图坐标（900×700 画布）
const ROOT = {x: 20, y: 318, w: 250, h: 64};
const BR = [
  {label: '选题方向', cy: 130, col: C.brand},
  {label: '分镜设计', cy: 370, col: C.sage},
  {label: '拍摄排期', cy: 590, col: C.clay},
];
const BR_X = 350;
const BR_W = 190;
const CH_X = 610;
const CH_W = 270;

const charsShown = (text: string, t: number, t0: number, cps = 34) => Array.from(text).slice(0, Math.max(0, Math.floor((t - t0) * cps))).join('');

export const S06Outline: React.FC = () => {
  const t = useT();
  const {fps} = useVideoConfig();
  const pal = PAL_LIGHT;

  // 模式：0 大纲 · 1 分屏 · 2 导图
  const splitK = pr(t, S06.split + 0.05, 0.6, ease.inOut);
  const fullK = pr(t, S06.mindmap + 0.05, 0.6, ease.inOut);
  const seg = sp(t, S06.split, fps, {damping: 22, stiffness: 260}) + sp(t, S06.mindmap, fps, {damping: 22, stiffness: 260});
  const outlineW = t < S06.mindmap ? lerp(MAIN_W, 620, splitK) : lerp(620, 0, fullK);
  const paneW = MAIN_W - outlineW;

  // 新增条目（大纲 + 导图同步）
  const addK = sp(t, S06.addItem, fps, {damping: 20, stiffness: 200});
  const newTyped = charsShown(NEW_ITEM, t, S06.addItem + 0.12, 16);
  const syncPulse = keys(t, [S06.addItem + 0.25, S06.addItem + 0.5, S06.addItem + 1.3], [0, 1, 0], [ease.out, ease.inOut]);

  // ── 镜头 ──
  const T = [-0.1, 1.9, 2.4, 4.4, 5.5];
  const E = [ease.linear, ease.inOut, ease.linear, ease.inOut];
  const sc = keys(t, T, [1.62, 1.5, 0.94, 0.96, 1.02], E);
  const rx = keys(t, T, [15, 10, 0, 0, 0], E);
  const ry = keys(t, T, [-21, -16, 0, 0, 0], E);
  const rz = keys(t, T, [-3, -2, 0, 0, 0], E);
  const tx = keys(t, T, [420, 430, 13, 13, 13], E);
  const ty = keys(t, T, [150, 10, 24, 20, 0], E);
  const zoomK = pr(t, S06.zoom, 0.5, ease.in);

  // 导图缩放适配
  const mmScale = lerp(0.78, 1.06, fullK) * (paneW < 50 ? 1 : 1);
  const mmW = 900 * mmScale;
  const mmX = (paneW - mmW) / 2;
  const mmY = lerp((PANE_H - 700 * 0.78) / 2, 6, fullK);

  // 光标（窗口坐标）
  const segX = (i: number) => MX + 846 + i * 115 + 57;
  const segY = MY + 50 + 40;
  const cX = keys(t, [1.95, S06.split - 0.06, S06.split + 0.3, S06.mindmap - 0.06, S06.mindmap + 0.35], [1100, segX(1), segX(1) - 60, segX(2), segX(2) + 30], ease.inOut);
  const cY = keys(t, [1.95, S06.split - 0.06, S06.split + 0.3, S06.mindmap - 0.06, S06.mindmap + 0.35], [700, segY, segY + 120, segY, segY + 110], ease.inOut);
  const cOp = Math.min(pr(t, 1.95, 0.2), 1 - pr(t, S06.mindmap + 0.3, 0.2));
  const fx = clickFx(t, [S06.split, S06.mindmap]);

  // 子节点纵向布局（插入新条目后 分镜设计 组重新排布）
  const chY = (bi: number, ci: number) => {
    if (bi === 0) return [90, 170][ci];
    if (bi === 2) return 590;
    const before = [340, 400, 460][ci];
    const after = [310, 370, 430][ci];
    return lerp(before, after, addK);
  };
  const children = [
    [ITEMS[1], ITEMS[2]],
    [ITEMS[4], ITEMS[5], {lv: 1, text: NEW_ITEM, t: S06.addItem} as Item],
    [ITEMS[7]],
  ];
  const mmIn = (d: number) => pr(t, S06.split + 0.12 + d, 0.5, ease.out);

  const winRoot = {x: MX + mmX + (BR_X + BR_W / 2) * mmScale, y: MY + HEAD_H + mmY + BR[2].cy * mmScale};

  return (
    <AbsoluteFill style={{background: C.bg}}>
      <DotGrid />
      <AbsoluteFill style={{perspective: 2400}}>
        <div
          style={{
            position: 'absolute',
            left: 960 - WIN_W / 2,
            top: 540 - WIN_H / 2,
            width: WIN_W,
            height: WIN_H,
            transformOrigin: '600px 420px',
            transform: `translate3d(${tx}px, ${ty}px, 0) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${sc})`,
          }}
        >
          <div style={{position: 'absolute', inset: 0, transformOrigin: `${winRoot.x}px ${winRoot.y}px`, transform: `scale(${lerp(1, 4.2, zoomK)})`}}>
            <AppWindow w={WIN_W} h={WIN_H} pal={pal}>
              <Sidebar pal={pal} active="none" />
              <div style={{position: 'relative', flex: 1, background: pal.body, overflow: 'hidden'}}>
                <TabsBar
                  pal={pal}
                  active={1}
                  tabs={[
                    {label: '我的文档', icon: 'folder'},
                    {label: '短视频选题与分镜', icon: 'doc'},
                    {label: '摄影参考和学习', icon: 'folder'},
                    {label: 'AI 智能创建', icon: 'ai'},
                    {label: '便利贴速记', icon: 'sticky'},
                    {label: '项目看板与排期', icon: 'kanban'},
                  ]}
                />
                {/* 文档头 */}
                <div style={{position: 'absolute', left: 44, top: 74, fontSize: 16, color: pal.ink3}}>我的文档 / 视频制作 / 短视频选题与分镜</div>
                <div style={{position: 'absolute', left: 846, top: 66, width: 115 * 4 + 8, height: 50, borderRadius: 14, background: '#F1F2F5', padding: 4}}>
                  <div style={{position: 'absolute', left: 4 + seg * 115, top: 4, width: 115, height: 42, borderRadius: 11, background: '#fff', boxShadow: '0 2px 8px rgba(17,19,24,0.10)'}} />
                  {(
                    [
                      ['outline', '大纲'],
                      ['split', '实时分屏'],
                      ['mindmap', '思维导图'],
                      ['canvas', '自由画板'],
                    ] as const
                  ).map(([ic, l], i) => (
                    <div key={i} style={{position: 'absolute', left: 4 + i * 115, top: 4, width: 115, height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 16, fontWeight: Math.abs(seg - i) < 0.5 ? 700 : 550, color: Math.abs(seg - i) < 0.5 ? C.brand : pal.ink2}}>
                      <Icon name={ic} size={16} />
                      {l}
                    </div>
                  ))}
                </div>
                <div style={{position: 'absolute', left: 0, right: 0, top: HEAD_H - 1, height: 1, background: pal.line}} />

                {/* 大纲窗格 */}
                <div style={{position: 'absolute', left: 0, top: HEAD_H, width: outlineW, height: PANE_H, overflow: 'hidden', borderRight: splitK > 0.02 && outlineW > 1 ? `1.5px solid ${pal.line}` : 'none'}}>
                  <div style={{position: 'absolute', left: 60, top: 34, fontSize: 46, fontWeight: 800, color: pal.ink, whiteSpace: 'nowrap', letterSpacing: '-0.01em'}}>短视频选题与分镜</div>
                  {[...ITEMS.slice(0, 6), {lv: 1, text: NEW_ITEM, t: S06.addItem} as Item, ...ITEMS.slice(6)].map((it, i) => {
                    const isNew = it.text === NEW_ITEM;
                    const shiftDown = i > 6 ? 60 * addK : 0;
                    const baseRow = i > 6 ? i - 1 : i;
                    const y = isNew ? 120 + 6 * 60 : 120 + baseRow * 60 + shiftDown;
                    const shown = isNew ? newTyped : charsShown(it.text, t, it.t);
                    const appear = isNew ? addK : pr(t, it.t - 0.04, 0.25, ease.out);
                    if (appear <= 0) return null;
                    const glow = isNew ? syncPulse : 0;
                    return (
                      <div
                        key={i}
                        style={{
                          position: 'absolute',
                          left: 60 + it.lv * 44,
                          top: y,
                          height: 50,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 16,
                          padding: '0 14px',
                          marginLeft: -14,
                          borderRadius: 12,
                          background: glow > 0 ? `rgba(82,101,255,${0.12 * glow})` : 'transparent',
                          opacity: appear,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <span style={{width: it.lv ? 9 : 13, height: it.lv ? 9 : 13, borderRadius: 13, background: it.lv ? '#AEB4C0' : C.brand, flexShrink: 0}} />
                        <span style={{fontSize: it.lv ? 25 : 28, fontWeight: it.lv ? 500 : 750, color: it.lv ? pal.ink2 : pal.ink}}>
                          {shown}
                          {(t > it.t && t < it.t + 0.5) || (isNew && t < S06.addItem + 1.0) ? (
                            <span style={{display: 'inline-block', width: 2.5, height: 26, background: C.brand, marginLeft: 3, verticalAlign: '-4px'}} />
                          ) : null}
                        </span>
                      </div>
                    );
                  })}
                  {/* 快捷键提示 */}
                  {(
                    [
                      [0.36, 1.0, 'Shift + Enter 进入子级', 1],
                      [0.8, 1.42, 'Enter 新建同级', 3],
                    ] as const
                  ).map(([a, b, l, row], k) => {
                    const p = keys(t, [a, a + 0.15, b, b + 0.15], [0, 1, 1, 0], [ease.out, ease.linear, ease.in]);
                    if (p <= 0) return null;
                    return (
                      <div
                        key={k}
                        style={{
                          position: 'absolute',
                          left: 470,
                          top: 120 + row * 60 + 8,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '7px 14px',
                          borderRadius: 10,
                          background: C.ink,
                          color: '#fff',
                          fontSize: 17,
                          fontWeight: 650,
                          opacity: p,
                          transform: `translateX(${(1 - p) * -16}px)`,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <Icon name="cmd" size={15} color="#fff" />
                        {l}
                      </div>
                    );
                  })}
                </div>

                {/* 思维导图窗格 */}
                {paneW > 2 ? (
                  <div style={{position: 'absolute', left: outlineW, top: HEAD_H, width: paneW, height: PANE_H, overflow: 'hidden', background: '#FAFBFD', backgroundImage: 'radial-gradient(#DADEE7 1.2px, transparent 1.4px)', backgroundSize: '26px 26px'}}>
                    <div style={{position: 'absolute', left: mmX, top: mmY, width: 900, height: 700, transformOrigin: '0 0', transform: `scale(${mmScale})`}}>
                      <svg width={900} height={700} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
                        {BR.map((b, bi) => (
                          <path
                            key={bi}
                            d={`M ${ROOT.x + ROOT.w} ${ROOT.y + ROOT.h / 2} C ${BR_X - 40} ${ROOT.y + ROOT.h / 2}, ${BR_X - 60} ${b.cy}, ${BR_X} ${b.cy}`}
                            stroke={b.col}
                            strokeWidth={4}
                            fill="none"
                            pathLength={1}
                            strokeDasharray="1 1"
                            strokeDashoffset={1 - mmIn(0.05 + bi * 0.05)}
                          />
                        ))}
                        {children.map((group, bi) =>
                          group.map((_, ci) => {
                            const isNew = bi === 1 && ci === 2;
                            const p = isNew ? addK : mmIn(0.18 + bi * 0.05 + ci * 0.04);
                            const y = chY(bi, ci);
                            return (
                              <path
                                key={`${bi}-${ci}`}
                                d={`M ${BR_X + BR_W} ${BR[bi].cy} C ${CH_X - 30} ${BR[bi].cy}, ${CH_X - 40} ${y}, ${CH_X} ${y}`}
                                stroke={BR[bi].col}
                                strokeOpacity={0.55}
                                strokeWidth={3}
                                fill="none"
                                pathLength={1}
                                strokeDasharray="1 1"
                                strokeDashoffset={1 - p}
                              />
                            );
                          }),
                        )}
                      </svg>
                      <div style={{position: 'absolute', left: ROOT.x, top: ROOT.y, width: ROOT.w, height: ROOT.h, borderRadius: 18, background: C.ink, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 23, fontWeight: 750, transform: `scale(${mmIn(0)})`, boxShadow: '0 14px 30px -10px rgba(17,19,24,0.4)'}}>
                        短视频选题与分镜
                      </div>
                      {BR.map((b, bi) => {
                        const p = sp(t, S06.split + 0.22 + bi * 0.06, fps, {damping: 15, stiffness: 220});
                        return (
                          <div key={bi} style={{position: 'absolute', left: BR_X, top: b.cy - 27, width: BR_W, height: 54, borderRadius: 16, background: '#fff', border: `2.5px solid ${b.col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, color: C.ink, transform: `scale(${p})`, boxShadow: '0 10px 24px -12px rgba(17,19,24,0.25)'}}>
                            {b.label}
                          </div>
                        );
                      })}
                      {children.map((group, bi) =>
                        group.map((it, ci) => {
                          const isNew = bi === 1 && ci === 2;
                          const p = isNew ? addK : sp(t, S06.split + 0.36 + bi * 0.06 + ci * 0.05, fps, {damping: 16, stiffness: 220});
                          if (p <= 0.001) return null;
                          const y = chY(bi, ci);
                          return (
                            <div
                              key={`${bi}-${ci}`}
                              style={{
                                position: 'absolute',
                                left: CH_X,
                                top: y - 23,
                                width: CH_W,
                                height: 46,
                                borderRadius: 13,
                                background: isNew ? `rgba(82,101,255,${0.06 + 0.1 * syncPulse})` : '#fff',
                                border: `1.5px solid ${isNew ? C.brand : '#E2E5EC'}`,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 10,
                                padding: '0 16px',
                                fontSize: 19,
                                fontWeight: 600,
                                color: C.ink2,
                                transform: `scale(${p})`,
                                transformOrigin: 'left center',
                                whiteSpace: 'nowrap',
                                boxShadow: isNew ? `0 0 0 ${6 * syncPulse}px rgba(82,101,255,0.15)` : 'none',
                              }}
                            >
                              <span style={{width: 9, height: 9, borderRadius: 9, background: BR[bi].col, flexShrink: 0}} />
                              {isNew ? newTyped || '…' : it.text}
                            </div>
                          );
                        }),
                      )}
                    </div>
                  </div>
                ) : null}
                {/* 同步标记 */}
                {syncPulse > 0.01 && outlineW > 100 ? (
                  <div style={{position: 'absolute', left: outlineW - 70, top: HEAD_H + 120 + 6 * 60 + 4, width: 140, display: 'flex', justifyContent: 'center', opacity: syncPulse}}>
                    <Pill size={17} active style={{boxShadow: '0 10px 24px -8px rgba(82,101,255,0.6)'}}>
                      <Icon name="link" size={16} color="#fff" /> 实时同步
                    </Pill>
                  </div>
                ) : null}
              </div>
            </AppWindow>
            <Cursor x={cX} y={cY} press={fx.press} ripple={fx.ripple} opacity={cOp} />
          </div>
        </div>
      </AbsoluteFill>

      {/* 标题（特写段） */}
      <AbsoluteFill style={{background: `linear-gradient(90deg, rgba(243,244,247,${0.96 * (1 - pr(t, 1.85, 0.35))}) 0%, rgba(243,244,247,${0.85 * (1 - pr(t, 1.85, 0.35))}) 32%, rgba(243,244,247,0) 52%)`}} />
      <Headline
        t={t}
        at={0.1}
        out={1.85}
        eyebrow="整理 · 大纲 ⇄ 思维导图"
        lines={['一份大纲，', [{g: '两种视角'}]]}
        sub="大纲写作 · 实时分屏 · 一键生成导图"
        size={100}
        subSize={27}
        style={{left: 118, top: 330}}
      />
      {/* 底部说明 */}
      {(
        [
          [2.75, 4.35, '左边写大纲，右边自动长成导图'],
          [4.6, 5.45, '一键切换导图 · 多套配色'],
        ] as const
      ).map(([a, b, l], k) => {
        const p = keys(t, [a, a + 0.3, b, b + 0.25], [0, 1, 1, 0], [ease.out, ease.linear, ease.in]);
        if (p <= 0) return null;
        return (
          <div key={k} style={{position: 'absolute', left: 0, right: 0, bottom: 58, display: 'flex', justifyContent: 'center', opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>
            <div style={{fontFamily: FONT, fontSize: 30, fontWeight: 700, color: '#fff', background: 'rgba(17,19,24,0.88)', padding: '16px 32px', borderRadius: 999, boxShadow: '0 20px 40px -14px rgba(17,19,24,0.5)'}}>{l}</div>
          </div>
        );
      })}
      <AbsoluteFill style={{background: '#FFFFFF', opacity: 1 - pr(t, -0.1, 0.4, ease.out)}} />
      <AbsoluteFill style={{background: C.bg, opacity: pr(t, S06.zoom + 0.25, 0.25, ease.in)}} />
    </AbsoluteFill>
  );
};
