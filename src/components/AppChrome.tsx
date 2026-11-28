import React from 'react';
import {interpolateColors} from 'remotion';
import {C, FONT} from '../theme';
import {Clover, Icon} from './Icons';
import {LogoIcon} from './Logo';

// ─────────────────────────────────────────────────────────────
//  按截图 1:1 重建的随记桌面端界面（可换主题色 / 深色模式）
// ─────────────────────────────────────────────────────────────

export type AppPal = {
  accent: string;
  accentSoft: string;
  body: string;
  side: string;
  sel: string;
  ink: string;
  ink2: string;
  ink3: string;
  line: string;
  card: string;
  chrome: string;
  folder: string;
  dark: number; // 0 浅色 · 1 深色
};

export const PAL_LIGHT: AppPal = {
  accent: C.app,
  accentSoft: '#EDF1F5',
  body: '#FFFFFF',
  side: '#F7F8FA',
  sel: '#E9EBEF',
  ink: '#1F2329',
  ink2: '#4E535C',
  ink3: '#8F959E',
  line: '#E7E9ED',
  card: '#FFFFFF',
  chrome: '#FFFFFF',
  folder: '#7E8898',
  dark: 0,
};

export const PAL_DARK: AppPal = {
  accent: '#7C8DF5',
  accentSoft: '#232A3C',
  body: '#1A1D25',
  side: '#15181F',
  sel: '#262B37',
  ink: '#ECEEF3',
  ink2: '#B4BAC6',
  ink3: '#7B8291',
  line: '#2A2F3B',
  card: '#20242E',
  chrome: '#15181F',
  folder: '#5E6779',
  dark: 1,
};

export const mixPal = (a: AppPal, b: AppPal, k: number): AppPal => {
  const out = {} as AppPal;
  (Object.keys(a) as (keyof AppPal)[]).forEach((key) => {
    if (key === 'dark') out.dark = a.dark + (b.dark - a.dark) * k;
    else (out as Record<string, string | number>)[key] = interpolateColors(k, [0, 1], [a[key] as string, b[key] as string]);
  });
  return out;
};

export const withAccent = (p: AppPal, accent: string, k = 1): AppPal => ({
  ...p,
  accent: interpolateColors(k, [0, 1], [p.accent, accent]),
  accentSoft: interpolateColors(k, [0, 1], [p.accentSoft, interpolateColors(p.dark > 0.5 ? 0.82 : 0.12, [0, 1], [accent, p.dark > 0.5 ? '#1A1D25' : '#FFFFFF'])]),
});

export const TitleBar: React.FC<{pal: AppPal; h?: number; aiGlow?: number}> = ({pal, h = 54, aiGlow = 0}) => (
  <div
    style={{
      height: h,
      flexShrink: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 10px 0 18px',
      background: pal.chrome,
      borderBottom: `1px solid ${pal.line}`,
      fontFamily: FONT,
    }}
  >
    <div style={{display: 'flex', alignItems: 'center', gap: 14, color: pal.ink2}}>
      <Icon name="sidebar" size={21} />
      <LogoIcon size={28} dark={pal.dark > 0.5} />
      <span style={{fontSize: 18, fontWeight: 700, color: pal.ink}}>随记</span>
    </div>
    <div style={{display: 'flex', alignItems: 'center', gap: 22, color: pal.ink2}}>
      <Icon name="search" size={20} />
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          fontSize: 16,
          fontWeight: 600,
          padding: '6px 10px',
          borderRadius: 9,
          background: aiGlow > 0 ? `rgba(82,101,255,${0.12 * aiGlow})` : 'transparent',
          color: pal.ink2,
        }}
      >
        <Clover size={17} color={pal.ink2} />
        AI 助手
      </div>
      <Icon name="gear" size={20} />
      <Icon name={pal.dark > 0.5 ? 'sun' : 'moon'} size={20} />
      <Icon name="pin" size={20} />
      <div style={{width: 1, height: 22, background: pal.line}} />
      <Icon name="min" size={18} />
      <Icon name="max" size={17} />
      <Icon name="close" size={18} />
    </div>
  </div>
);

const SideRow: React.FC<{
  pal: AppPal;
  icon?: React.ReactNode;
  label: string;
  count?: string | number;
  active?: boolean;
  bg?: string;
  indent?: number;
  bold?: boolean;
  right?: React.ReactNode;
  caret?: 'r' | 'd';
}> = ({pal, icon, label, count, active, bg, indent = 0, bold, right, caret}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      height: 38,
      padding: `0 12px 0 ${12 + indent}px`,
      borderRadius: 9,
      background: active ? pal.sel : bg ?? 'transparent',
      color: pal.ink,
      fontSize: 16,
      fontWeight: bold || active ? 650 : 500,
      whiteSpace: 'nowrap',
    }}
  >
    {caret ? <Icon name={caret === 'r' ? 'chevR' : 'chevD'} size={14} color={pal.ink3} /> : null}
    {icon ? <span style={{color: pal.ink2, display: 'flex'}}>{icon}</span> : null}
    <span style={{flex: 1, overflow: 'hidden', textOverflow: 'ellipsis'}}>{label}</span>
    {right}
    {count !== undefined ? <span style={{fontSize: 14, color: pal.ink3, fontWeight: 500}}>{count}</span> : null}
  </div>
);

export const Sidebar: React.FC<{pal: AppPal; w?: number; active?: string; tree?: boolean}> = ({pal, w = 290, active = 'all', tree = true}) => (
  <div
    style={{
      width: w,
      flexShrink: 0,
      background: pal.side,
      borderRight: `1px solid ${pal.line}`,
      display: 'flex',
      flexDirection: 'column',
      padding: '16px 12px 12px',
      fontFamily: FONT,
      gap: 2,
      overflow: 'hidden',
    }}
  >
    <div style={{display: 'flex', gap: 8, marginBottom: 12}}>
      <div
        style={{
          flex: 1,
          height: 40,
          borderRadius: 20,
          border: `1.5px solid ${pal.line}`,
          background: pal.body,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '0 14px',
          color: pal.ink3,
          fontSize: 15,
        }}
      >
        <Icon name="search" size={17} />
        搜索 Ctrl+K
      </div>
      <div style={{width: 40, height: 40, borderRadius: 20, border: `1.5px solid ${pal.line}`, background: pal.body, display: 'flex', alignItems: 'center', justifyContent: 'center', color: pal.ink2}}>
        <Icon name="plus" size={18} />
      </div>
    </div>
    <SideRow
      pal={pal}
      icon={<Clover size={18} color={pal.ink2} />}
      label="智能创建"
      active={active === 'ai'}
      right={
        <span style={{display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, padding: '4px 9px', borderRadius: 8, background: pal.sel, color: pal.ink2}}>
          <Clover size={12} color={pal.ink2} />
          助手
        </span>
      }
    />
    <SideRow pal={pal} icon={<Icon name="sticky" size={18} />} label="便利贴速记" count={6} active={active === 'sticky'} />
    <SideRow pal={pal} icon={<Icon name="kanban" size={18} />} label="项目看板与排期" count={5} active={active === 'kanban'} />
    <SideRow pal={pal} icon={<Icon name="graph" size={18} />} label="页面关系图" active={active === 'graph'} />
    <SideRow pal={pal} icon={<Icon name="template" size={18} />} label="模板中心" active={active === 'tpl'} />
    <div style={{height: 14}} />
    <SideRow pal={pal} icon={<Icon name="clock" size={18} />} label="最近编辑" />
    <SideRow pal={pal} icon={<Icon name="star" size={18} />} label="星标收藏" count={2} />
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 12px 6px', fontSize: 13, color: pal.ink3, fontWeight: 600}}>
      <span>我的文档</span>
      <span style={{display: 'flex', alignItems: 'center', gap: 4, fontWeight: 500}}>
        <Icon name="sort" size={13} /> 自由排序
      </span>
    </div>
    <SideRow pal={pal} icon={<Icon name="folder" size={18} />} label="全部文档" count={611} active={active === 'all'} bold />
    {tree ? (
      <>
        <SideRow pal={pal} icon={<Icon name="doc" size={16} />} label="短视频选题与分镜" indent={18} />
        <SideRow pal={pal} icon={<Icon name="doc" size={16} />} label="摄影参考和学习" indent={18} />
        <SideRow pal={pal} caret="r" icon={<Icon name="folder" size={16} />} label="ae混合模式" count={9} indent={4} />
        <SideRow pal={pal} caret="d" icon={<Icon name="folder" size={16} />} label="ae效果" count={90} indent={4} bg={pal.dark > 0.5 ? '#3A2A2E' : '#F6E4E4'} />
        <SideRow pal={pal} icon={<Icon name="doc" size={16} />} label="光斑模糊" indent={34} bg={pal.dark > 0.5 ? '#22332B' : '#E6F1EA'} />
        <SideRow pal={pal} icon={<Icon name="doc" size={16} />} label="vfx suite" indent={34} />
        <SideRow pal={pal} icon={<Icon name="doc" size={16} />} label="色阶" indent={34} />
        <SideRow pal={pal} icon={<Icon name="doc" size={16} />} label="晕染 混合 cc time blend" indent={34} bg={pal.dark > 0.5 ? '#2C2840' : '#EEEAF8'} />
        <SideRow pal={pal} icon={<Icon name="doc" size={16} />} label="P_BoundaryLine交界线" indent={34} bg={pal.dark > 0.5 ? '#36311F' : '#FBF4DE'} />
        <SideRow pal={pal} icon={<Icon name="doc" size={16} />} label="bcc film glow" indent={34} bg={pal.dark > 0.5 ? '#1F2A3A' : '#E6EEF8'} />
      </>
    ) : null}
    <div style={{flex: 1}} />
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px 0', borderTop: `1px solid ${pal.line}`, color: pal.ink2, fontSize: 15}}>
      <span style={{display: 'flex', alignItems: 'center', gap: 8}}>
        <Icon name="gear" size={17} /> 设置
      </span>
      <span style={{display: 'flex', alignItems: 'center', gap: 8}}>
        <Icon name="trash" size={17} /> 回收站 (4)
      </span>
    </div>
  </div>
);

export const TabsBar: React.FC<{pal: AppPal; tabs: {label: string; icon?: 'doc' | 'folder' | 'ai' | 'sticky' | 'kanban' | 'graph'}[]; active?: number}> = ({pal, tabs, active = 0}) => (
  <div style={{height: 50, flexShrink: 0, display: 'flex', alignItems: 'flex-end', gap: 6, padding: '0 14px', background: pal.side, borderBottom: `1px solid ${pal.line}`, fontFamily: FONT, overflow: 'hidden'}}>
    {tabs.map((tb, i) => (
      <div
        key={i}
        style={{
          height: 40,
          minWidth: 150,
          maxWidth: 230,
          display: 'flex',
          alignItems: 'center',
          gap: 9,
          padding: '0 14px',
          borderRadius: '10px 10px 0 0',
          background: i === active ? pal.body : 'transparent',
          border: i === active ? `1px solid ${pal.line}` : '1px solid transparent',
          borderBottom: 'none',
          color: i === active ? pal.ink : pal.ink2,
          fontSize: 15,
          fontWeight: i === active ? 600 : 500,
          whiteSpace: 'nowrap',
          flexShrink: 0,
        }}
      >
        {tb.icon === 'ai' ? <Clover size={15} color={pal.ink2} /> : <Icon name={tb.icon ?? 'doc'} size={16} color={pal.ink2} />}
        <span style={{overflow: 'hidden', textOverflow: 'ellipsis'}}>{tb.label}</span>
        {i === active ? <Icon name="close" size={13} color={pal.ink3} /> : null}
      </div>
    ))}
  </div>
);

export const AppWindow: React.FC<{
  w: number;
  h: number;
  pal?: AppPal;
  children: React.ReactNode;
  radius?: number;
  style?: React.CSSProperties;
  aiGlow?: number;
}> = ({w, h, pal = PAL_LIGHT, children, radius = 22, style, aiGlow}) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: radius,
      background: pal.body,
      border: `1px solid ${pal.dark > 0.5 ? '#2C313D' : '#DADDE4'}`,
      boxShadow: '0 2px 8px rgba(17,19,24,0.05), 0 60px 140px -40px rgba(17,19,24,0.34)',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: FONT,
      ...style,
    }}
  >
    <TitleBar pal={pal} aiGlow={aiGlow} />
    <div style={{flex: 1, display: 'flex', minHeight: 0, position: 'relative'}}>{children}</div>
  </div>
);

/** 文件夹图标（截图同款） */
export const FolderIcon: React.FC<{color?: string; count?: number; size?: number; dark?: boolean}> = ({color = C.folder, count, size = 76, dark}) => {
  const front = interpolateColors(0.16, [0, 1], [color, '#FFFFFF']);
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 100 80" style={{display: 'block', overflow: 'visible'}}>
      <path d="M8 6 h24 l8 8 h50 a6 6 0 0 1 6 6 v48 a6 6 0 0 1 -6 6 h-82 a6 6 0 0 1 -6 -6 v-56 a6 6 0 0 1 6 -6 z" fill={color} />
      <path d="M2 28 a6 6 0 0 1 6 -6 h84 a6 6 0 0 1 6 6 v40 a6 6 0 0 1 -6 6 h-84 a6 6 0 0 1 -6 -6 z" fill={front} />
      {count !== undefined ? (
        <g>
          <circle cx="94" cy="72" r="11" fill={dark ? '#20242E' : '#FFFFFF'} stroke={dark ? '#3A4050' : '#D5D9E0'} strokeWidth="1.5" />
          <text x="94" y="76" textAnchor="middle" fontSize="11" fontFamily="Inter Variable, sans-serif" fill={dark ? '#B4BAC6' : '#6B717C'}>
            {count}
          </text>
        </g>
      ) : null}
    </svg>
  );
};
