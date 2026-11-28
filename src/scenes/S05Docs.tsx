import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {C} from '../theme';
import {clickFx, ease, keys, lerp, pr, sp, typed} from '../lib/anim';
import {useT} from '../lib/time';
import {AppWindow, FolderIcon, PAL_LIGHT, Sidebar, TabsBar} from '../components/AppChrome';
import {Cursor, Keycap} from '../components/Cursor';
import {DotGrid} from '../components/Fx';
import {Clover, Icon} from '../components/Icons';
import {Headline} from '../components/Text';

export const S05 = {
  enter: -0.3,
  files: 0.15,
  grid: 0.62,
  classify: 2.0,
  regroup: 2.42,
  filter: 3.2,
  keys: 3.82,
  palette: 3.98,
  typeAt: 4.18,
  enterKey: 5.45,
};

const WIN_W = 1640;
const WIN_H = 960;
const MX = 290; // 主区域左边界（窗口坐标）
const MY = 54; // 标题栏高度

const CATS = ['视频制作', '内容创作', '学习笔记', 'AI 创作', '工作协作', '生活规划', 'ae效果', '工具'];
const CAT_COL = [C.brand, C.coral, C.sage, C.brand2, C.app, C.sand, C.rose, C.clay];

type F = {n: string; c: number; d: string; cat: number; col?: string};
const FOLDERS: F[] = [
  {n: '111', c: 2, d: '26/11/27', cat: 4},
  {n: '22', c: 5, d: '26/11/27', cat: 4},
  {n: '入门指南', c: 3, d: '26/11/27', cat: 2},
  {n: '工作与项目', c: 1, d: '26/11/27', cat: 4},
  {n: '语录', c: 1, d: '26/11/22', cat: 1},
  {n: '阿落', c: 5, d: '26/11/08', cat: 1},
  {n: '广告', c: 1, d: '26/10/13', cat: 0},
  {n: 'AI方向', c: 17, d: '26/08/23', cat: 3},
  {n: '解说', c: 2, d: '26/08/02', cat: 0},
  {n: '好用工具', c: 16, d: '26/07/22', cat: 7},
  {n: '盛夏之兰', c: 4, d: '26/03/28', cat: 1},
  {n: '灵感古', c: 3, d: '26/03/04', cat: 1},
  {n: '画画笔记', c: 3, d: '24/09/24', cat: 2},
  {n: '导演日志', c: 4, d: '24/09/19', cat: 0},
  {n: '视频制作', c: 1, d: '24/07/24', cat: 0},
  {n: '中药方子', c: 7, d: '24/04/14', cat: 5},
  {n: '故事', c: 29, d: '24/03/23', cat: 1},
  {n: '蓝宝石', c: 4, d: '23/05/21', cat: 1},
  {n: 'universe效果', c: 4, d: '23/05/20', cat: 6},
  {n: 'bcc效果学习', c: 4, d: '23/02/10', cat: 6},
  {n: '摄影人', c: 6, d: '22/12/25', cat: 2},
  {n: '想法', c: 146, d: '22/11/22', cat: 1},
  {n: '拉片', c: 2, d: '22/08/14', cat: 0},
  {n: '动画，插画，学习网站', c: 1, d: '22/07/23', cat: 2},
  {n: '摄影参考和学习', c: 14, d: '22/07/02', cat: 2, col: '#8FA49A'},
  {n: 'ae混合模式', c: 9, d: '22/06/18', cat: 6},
  {n: 'ae效果', c: 90, d: '22/05/30', cat: 6, col: '#C98585'},
  {n: 'ae摄影', c: 113, d: '22/05/12', cat: 0},
  {n: '剪辑模板', c: 12, d: '22/04/02', cat: 0},
  {n: '读书笔记', c: 21, d: '22/03/11', cat: 2},
  {n: '旅行计划', c: 6, d: '22/02/09', cat: 5},
  {n: 'AI 提示词', c: 33, d: '22/01/18', cat: 3},
];

const ORDER = FOLDERS.map((f, i) => ({i, cat: f.cat}))
  .sort((a, b) => a.cat - b.cat || a.i - b.i)
  .map((o) => o.i);
const NEW_IDX: number[] = [];
ORDER.forEach((fi, k) => (NEW_IDX[fi] = k));
const CAT_COUNT = CATS.map((_, ci) => FOLDERS.filter((f) => f.cat === ci).length);

const COL_W = (1350 - 88) / 8;
const cellPos = (k: number) => ({x: 44 + (k % 8) * COL_W, y: 292 + Math.floor(k / 8) * 152});

const CHIPS: {l: string; w: number}[] = [
  {l: '全部', w: 72},
  {l: '视频制作', w: 116},
  {l: '内容创作', w: 116},
  {l: '学习笔记', w: 116},
  {l: 'AI 创作', w: 104},
  {l: '工作协作', w: 116},
  {l: '生活规划', w: 116},
  {l: 'ae效果', w: 96},
  {l: '工具', w: 72},
];
const chipX = (i: number) => 44 + CHIPS.slice(0, i).reduce((s, c) => s + c.w + 10, 0);

const RESULTS = [
  {n: '短视频选题与分镜', p: '我的文档', ic: 'doc' as const},
  {n: '分镜脚本模板', p: '模板中心', ic: 'template' as const},
  {n: '雨天短片 · 分镜表', p: '视频制作', ic: 'doc' as const},
  {n: '拉片笔记：分镜节奏', p: '拉片', ic: 'doc' as const},
  {n: '分镜参考图', p: '摄影参考和学习', ic: 'folder' as const},
];

const hl = (s: string, accent: string) => {
  const k = s.indexOf('分镜');
  if (k < 0) return s;
  return (
    <>
      {s.slice(0, k)}
      <span style={{color: accent, background: 'rgba(82,101,255,0.12)', borderRadius: 4}}>分镜</span>
      {s.slice(k + 2)}
    </>
  );
};

export const S05Docs: React.FC = () => {
  const t = useT();
  const {fps} = useVideoConfig();
  const pal = PAL_LIGHT;

  // ── 镜头 ──
  const T = [-0.3, 0.9, 1.9, 3.35, 3.9, 5.45];
  const ty = keys(t, T, [820, 190, 120, 80, 30, 30], [ease.out, ease.inOut, ease.inOut, ease.inOut, ease.linear]);
  const rx = keys(t, T, [36, 19, 12, 9, 0, 0], [ease.out, ease.inOut, ease.inOut, ease.inOut, ease.linear]);
  const ry = keys(t, T, [0, 0, -7, -4, 0, 0], [ease.out, ease.inOut, ease.inOut, ease.inOut, ease.linear]);
  const rz = keys(t, T, [-4, -1.5, -0.8, 0, 0, 0], [ease.out, ease.inOut, ease.inOut, ease.inOut, ease.linear]);
  const sc = keys(t, T, [0.86, 0.96, 1.06, 1.03, 0.94, 0.95], [ease.out, ease.inOut, ease.inOut, ease.inOut, ease.linear]);
  const tx = keys(t, T, [0, 0, -70, 40, 0, 0], [ease.out, ease.inOut, ease.inOut, ease.inOut, ease.linear]);
  const exitK = pr(t, S05.enterKey + 0.12, 0.45, ease.in);

  // ── 自动分类 / 筛选 ──
  const shimmer = pr(t, S05.classify, 0.6, ease.inOut);
  const tagP = pr(t, S05.classify + 0.1, 0.35, ease.out);
  const filterK = pr(t, S05.filter, 0.35, ease.out);
  const filtered = t > S05.filter;

  // ── 光标（窗口坐标） ──
  const autoBtn = {x: MX + 1218, y: MY + 246};
  const chipVideo = {x: MX + chipX(1) + 58, y: MY + 193};
  const cX = keys(t, [1.25, S05.classify - 0.06, S05.classify + 0.25, S05.filter - 0.06, S05.filter + 0.3], [980, autoBtn.x, autoBtn.x - 30, chipVideo.x, chipVideo.x + 60], ease.inOut);
  const cY = keys(t, [1.25, S05.classify - 0.06, S05.classify + 0.25, S05.filter - 0.06, S05.filter + 0.3], [820, autoBtn.y, autoBtn.y + 60, chipVideo.y, chipVideo.y + 90], ease.inOut);
  const cOp = Math.min(pr(t, 1.25, 0.2), 1 - pr(t, S05.filter + 0.25, 0.2));
  const fx = clickFx(t, [S05.classify, S05.filter]);

  // ── Ctrl+K ──
  const keyP = sp(t, S05.keys, fps, {damping: 16, stiffness: 220});
  const keyPress = keys(t, [S05.palette - 0.06, S05.palette, S05.palette + 0.14], [0, 1, 0.2], [ease.in, ease.out]);
  const keyOut = pr(t, S05.palette + 0.25, 0.3, ease.in);
  const palP = sp(t, S05.palette, fps, {damping: 20, stiffness: 220});
  const dim = pr(t, S05.palette, 0.3) * 0.32;
  const q = typed('分镜', t, S05.typeAt, 9);
  const enterFlash = keys(t, [S05.enterKey, S05.enterKey + 0.1, S05.enterKey + 0.4], [0, 1, 1], [ease.out, ease.linear]);

  return (
    <AbsoluteFill>
      <DotGrid opacity={pr(t, -0.3, 0.5)} />
      <Headline
        t={t}
        at={0.2}
        out={1.55}
        eyebrow="整理 · 我的文档"
        lines={[['一键归类，', {g: '井井有条'}]]}
        size={86}
        align="center"
        style={{left: 0, right: 0, top: 58}}
      />
      <AbsoluteFill style={{perspective: 2400, perspectiveOrigin: '50% 40%'}}>
        <div
          style={{
            position: 'absolute',
            left: 960 - WIN_W / 2,
            top: 540 - WIN_H / 2,
            width: WIN_W,
            height: WIN_H,
            transformOrigin: '50% 30%',
            transform: `translate3d(${tx}px, ${ty}px, 0) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${sc})`,
          }}
        >
          <div style={{position: 'absolute', inset: 0, transformOrigin: '820px 271px', transform: `scale(${lerp(1, 2.4, exitK)})`}}>
            <AppWindow w={WIN_W} h={WIN_H} pal={pal}>
              <Sidebar pal={pal} active="all" />
              <div style={{position: 'relative', flex: 1, background: pal.body, overflow: 'hidden'}}>
                <TabsBar
                  pal={pal}
                  tabs={[
                    {label: '我的文档', icon: 'folder'},
                    {label: '短视频选题与分镜', icon: 'doc'},
                    {label: '摄影参考和学习', icon: 'folder'},
                    {label: 'AI 智能创建', icon: 'ai'},
                    {label: '便利贴速记', icon: 'sticky'},
                    {label: '项目看板与排期', icon: 'kanban'},
                    {label: '页面关系图', icon: 'graph'},
                  ]}
                />
                <div style={{position: 'absolute', left: 44, top: 70, fontSize: 15, color: pal.ink3}}>我的文档{filtered ? ' / 视频制作' : ''}</div>
                <div style={{position: 'absolute', left: 44, top: 98, fontSize: 38, fontWeight: 800, color: pal.ink, letterSpacing: '-0.01em'}}>
                  {filtered ? '视频制作' : '我的文档'}
                  {filtered ? <span style={{fontSize: 22, color: pal.ink3, fontWeight: 600, marginLeft: 12}}>7 个文件夹</span> : null}
                </div>
                {/* 按钮组 */}
                <div style={{position: 'absolute', left: 470, top: 101, display: 'flex', gap: 12, alignItems: 'center'}}>
                  <div style={{height: 46, padding: '0 22px', borderRadius: 12, background: pal.accent, color: '#fff', display: 'flex', alignItems: 'center', gap: 8, fontSize: 17, fontWeight: 650}}>
                    <Icon name="plus" size={18} color="#fff" stroke={2.2} /> 新建文档
                  </div>
                  {(
                    [
                      ['ai', 'AI 创建'],
                      ['folderPlus', '文件夹'],
                      ['upload', '导入'],
                    ] as const
                  ).map(([ic, l], i) => {
                    const glow = i === 2 ? keys(t, [S05.files + 0.45, S05.files + 0.7, S05.files + 1.1], [0, 1, 0], [ease.out, ease.inOut]) : 0;
                    return (
                      <div
                        key={i}
                        style={{
                          height: 46,
                          padding: '0 18px',
                          borderRadius: 12,
                          border: `1.5px solid ${glow > 0 ? C.brand : pal.line}`,
                          background: glow > 0 ? `rgba(82,101,255,${0.1 * glow})` : '#fff',
                          color: pal.ink,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          fontSize: 17,
                          fontWeight: 600,
                          transform: `scale(${1 + glow * 0.06})`,
                        }}
                      >
                        {ic === 'ai' ? <Clover size={17} color={pal.ink2} /> : <Icon name={ic} size={18} color={pal.ink2} />}
                        {l}
                      </div>
                    );
                  })}
                  <div style={{display: 'flex', alignItems: 'center', gap: 6, fontSize: 16, color: pal.ink2, marginLeft: 14}}>
                    <Icon name="sort" size={16} /> 修改日期
                  </div>
                  <div style={{display: 'flex', gap: 4, padding: 4, borderRadius: 11, background: '#F1F2F5', marginLeft: 10}}>
                    {(['grid', 'gallery', 'table', 'list'] as const).map((ic, i) => (
                      <div key={i} style={{width: 34, height: 32, borderRadius: 8, background: i === 0 ? '#fff' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', color: pal.ink2}}>
                        <Icon name={ic} size={17} />
                      </div>
                    ))}
                  </div>
                </div>
                {/* 分类标签 */}
                {CHIPS.map((ch, i) => {
                  const active = filtered ? i === 1 : i === 0;
                  const activeK = i === 1 ? filterK : i === 0 ? 1 - filterK : 0;
                  const cnt = i > 0 ? CAT_COUNT[i - 1] : 0;
                  const cp = sp(t, S05.classify + 0.15 + i * 0.04, fps, {damping: 14, stiffness: 260});
                  return (
                    <div
                      key={i}
                      style={{
                        position: 'absolute',
                        left: chipX(i),
                        top: 172,
                        width: ch.w,
                        height: 42,
                        borderRadius: 21,
                        background: activeK > 0.5 ? (i === 1 ? C.brand : '#E7E9ED') : '#F3F4F6',
                        color: active && i === 1 ? '#fff' : pal.ink,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 16,
                        fontWeight: active ? 700 : 550,
                        transform: i === 1 ? `scale(${1 + 0.08 * fx.press * (t > S05.filter - 0.2 ? 1 : 0)})` : undefined,
                      }}
                    >
                      {ch.l}
                      {i > 0 && t > S05.classify + 0.1 ? (
                        <span
                          style={{
                            position: 'absolute',
                            right: -6,
                            top: -9,
                            minWidth: 22,
                            height: 22,
                            borderRadius: 11,
                            background: CAT_COL[i - 1],
                            color: '#fff',
                            fontSize: 12,
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '0 6px',
                            transform: `scale(${cp})`,
                          }}
                        >
                          {cnt}
                        </span>
                      ) : null}
                    </div>
                  );
                })}
                <div style={{position: 'absolute', left: chipX(9), top: 172, width: 134, height: 42, borderRadius: 21, border: `1.5px dashed ${pal.line}`, color: pal.ink3, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>
                  + 自定义分类
                </div>
                {/* 一键自动分类 */}
                <div
                  style={{
                    position: 'absolute',
                    left: 1130,
                    top: 226,
                    width: 176,
                    height: 40,
                    borderRadius: 20,
                    border: `1.5px solid ${t > S05.classify ? C.brand : pal.line}`,
                    background: t > S05.classify ? C.brandSoft : '#fff',
                    color: t > S05.classify ? C.brand : pal.ink2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    fontSize: 16,
                    fontWeight: 650,
                    transform: `scale(${1 - 0.06 * (t < S05.classify + 0.3 ? fx.press : 0)})`,
                  }}
                >
                  <Icon name="wand" size={17} /> 一键自动分类
                </div>
                {/* 文件夹网格 */}
                {FOLDERS.map((f, i) => {
                  const appear = sp(t, S05.grid + (i % 8) * 0.025 + Math.floor(i / 8) * 0.05, fps, {damping: 16, stiffness: 210});
                  const k = sp(t, S05.regroup + NEW_IDX[i] * 0.012, fps, {damping: 20, stiffness: 160});
                  const a = cellPos(i);
                  const b = cellPos(NEW_IDX[i]);
                  const x = lerp(a.x, b.x, k);
                  const y = lerp(a.y, b.y, k) - Math.sin(Math.PI * Math.min(1, k)) * 26;
                  const out = filtered && f.cat !== 0 ? filterK : 0;
                  return (
                    <div
                      key={i}
                      style={{
                        position: 'absolute',
                        left: x,
                        top: y,
                        width: COL_W,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        opacity: Math.min(1, appear * 1.4) * (1 - out),
                        transform: `scale(${lerp(0.6, 1, appear) * (1 - out * 0.4)})`,
                      }}
                    >
                      <div style={{position: 'relative', marginTop: 8}}>
                        <FolderIcon size={82} color={f.col ?? pal.folder} count={f.c} />
                        <span
                          style={{
                            position: 'absolute',
                            left: -6,
                            top: -4,
                            width: 16,
                            height: 16,
                            borderRadius: 8,
                            background: CAT_COL[f.cat],
                            border: '2.5px solid #fff',
                            transform: `scale(${tagP})`,
                          }}
                        />
                      </div>
                      <div style={{marginTop: 12, fontSize: 17, fontWeight: 600, color: pal.ink, maxWidth: COL_W - 16, textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{f.n}</div>
                      <div style={{marginTop: 4, fontSize: 13, color: pal.ink3}}>{f.d}</div>
                    </div>
                  );
                })}
                {/* 扫光 */}
                {shimmer > 0 && shimmer < 1 ? (
                  <div
                    style={{
                      position: 'absolute',
                      top: 260,
                      bottom: 0,
                      left: lerp(-400, 1500, shimmer),
                      width: 320,
                      background: 'linear-gradient(90deg, transparent, rgba(82,101,255,0.14), rgba(255,255,255,0.6), rgba(82,101,255,0.14), transparent)',
                      transform: 'skewX(-14deg)',
                    }}
                  />
                ) : null}
              </div>
              {/* Ctrl+K 遮罩 + 面板 */}
              {t > S05.palette - 0.05 ? (
                <>
                  <div style={{position: 'absolute', inset: 0, background: `rgba(17,19,24,${dim})`}} />
                  <div
                    style={{
                      position: 'absolute',
                      left: 820 - 400,
                      top: 96,
                      width: 800,
                      borderRadius: 22,
                      background: '#fff',
                      boxShadow: '0 40px 100px -20px rgba(17,19,24,0.45)',
                      border: `1px solid ${pal.line}`,
                      overflow: 'hidden',
                      opacity: Math.min(1, palP * 1.5),
                      transform: `translateY(${(1 - palP) * -30}px) scale(${lerp(0.94, 1, palP)})`,
                    }}
                  >
                    <div style={{height: 82, display: 'flex', alignItems: 'center', gap: 16, padding: '0 28px', borderBottom: `1px solid ${pal.line}`}}>
                      <Icon name="search" size={28} color={pal.ink2} />
                      <span style={{fontSize: 30, fontWeight: 600, color: pal.ink}}>
                        {q}
                        <span style={{display: 'inline-block', width: 2.5, height: 30, background: C.brand, marginLeft: 3, verticalAlign: '-5px'}} />
                      </span>
                      <span style={{marginLeft: 'auto', fontSize: 15, color: pal.ink3, padding: '4px 10px', border: `1px solid ${pal.line}`, borderRadius: 8}}>Esc</span>
                    </div>
                    {RESULTS.map((r, i) => {
                      const rp = pr(t, S05.typeAt + 0.22 + i * 0.05, 0.3, ease.out);
                      const sel = i === 0;
                      return (
                        <div
                          key={i}
                          style={{
                            height: 66,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 16,
                            padding: '0 28px',
                            margin: '6px 10px',
                            borderRadius: 14,
                            background: sel ? (enterFlash > 0 ? `rgba(82,101,255,${0.1 + 0.9 * enterFlash})` : 'rgba(82,101,255,0.09)') : 'transparent',
                            color: sel && enterFlash > 0.5 ? '#fff' : pal.ink,
                            opacity: rp,
                            transform: `translateY(${(1 - rp) * 14}px)`,
                            position: 'relative',
                          }}
                        >
                          {sel ? <span style={{position: 'absolute', left: 0, top: 16, bottom: 16, width: 4, borderRadius: 4, background: C.brand}} /> : null}
                          <Icon name={r.ic} size={24} color={sel && enterFlash > 0.5 ? '#fff' : pal.ink2} />
                          <span style={{fontSize: 22, fontWeight: 650}}>{sel && enterFlash > 0.5 ? r.n : hl(r.n, C.brand)}</span>
                          <span style={{marginLeft: 'auto', fontSize: 16, color: sel && enterFlash > 0.5 ? 'rgba(255,255,255,0.8)' : pal.ink3}}>{r.p}</span>
                        </div>
                      );
                    })}
                    <div style={{height: 54, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', background: '#F8F9FB', borderTop: `1px solid ${pal.line}`, fontSize: 16, color: pal.ink3, opacity: pr(t, S05.typeAt + 0.4, 0.3)}}>
                      <span>
                        611 篇文档 · 找到 <b style={{color: C.brand}}>9</b> 条 · 12 ms
                      </span>
                      <span>↑↓ 选择 · ↵ 打开</span>
                    </div>
                  </div>
                </>
              ) : null}
            </AppWindow>
            {/* 导入的文件格式（飞入「导入」按钮） */}
            {['DOCX', 'PDF', 'MD', 'HTML', 'TXT'].map((f, i) => {
              const p = keys(t, [S05.files + i * 0.07, S05.files + 0.5 + i * 0.07], [0, 1], ease.inOut);
              if (p <= 0 || p >= 1) return null;
              const sx = -260 + i * 30;
              const sy = 120 + i * 120;
              const ex = MX + 952 + 40;
              const ey = MY + 124;
              const col = ['#2B6BE6', '#E5484D', '#5B616E', '#F08A24', '#7C8597'][i];
              return (
                <div
                  key={f}
                  style={{
                    position: 'absolute',
                    left: lerp(sx, ex, p),
                    top: lerp(sy, ey, p) - Math.sin(p * Math.PI) * 160,
                    transform: `translate(-50%, -50%) scale(${lerp(1, 0.3, p * p)}) rotate(${lerp(-12 + i * 6, 0, p)}deg)`,
                    width: 92,
                    height: 112,
                    borderRadius: 16,
                    background: '#fff',
                    boxShadow: '0 20px 40px -14px rgba(17,19,24,0.35)',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'center',
                    paddingBottom: 16,
                    opacity: 1 - pr(p, 0.85, 0.15),
                  }}
                >
                  <span style={{fontSize: 17, fontWeight: 800, color: '#fff', background: col, padding: '4px 8px', borderRadius: 7}}>{f}</span>
                </div>
              );
            })}
            {/* Ctrl + K 键帽 */}
            {t > S05.keys && keyOut < 1 ? (
              <div style={{position: 'absolute', left: 1240, top: 96, display: 'flex', alignItems: 'center', gap: 12, opacity: Math.min(1, keyP * 1.5) * (1 - keyOut), transform: `scale(${lerp(0.6, 1, keyP)})`}}>
                <Keycap label="Ctrl" w={132} h={96} press={keyPress} lit={pr(t, S05.palette - 0.02, 0.1)} fontSize={32} />
                <Keycap label="K" w={96} h={96} press={keyPress} lit={pr(t, S05.palette - 0.02, 0.1)} fontSize={38} />
              </div>
            ) : null}
            <Cursor x={cX} y={cY} press={fx.press} ripple={fx.ripple} opacity={cOp} />
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#FFFFFF', opacity: pr(t, S05.enterKey + 0.3, 0.27, ease.in)}} />
    </AbsoluteFill>
  );
};
