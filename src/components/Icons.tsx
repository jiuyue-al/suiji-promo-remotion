import React from 'react';

type Name =
  | 'search' | 'plus' | 'sticky' | 'kanban' | 'graph' | 'template' | 'clock' | 'star'
  | 'folder' | 'doc' | 'gear' | 'trash' | 'moon' | 'sun' | 'pin' | 'sidebar' | 'sort'
  | 'upload' | 'folderPlus' | 'grid' | 'gallery' | 'table' | 'list' | 'mic' | 'send'
  | 'check' | 'chevR' | 'chevD' | 'wand' | 'min' | 'max' | 'close' | 'lock' | 'link'
  | 'calendar' | 'image' | 'layers' | 'bolt' | 'cloudOff' | 'shield' | 'edit' | 'split'
  | 'mindmap' | 'outline' | 'palette' | 'canvas' | 'wave' | 'cmd' | 'ban';

const P: Record<Name, React.ReactNode> = {
  search: (<><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></>),
  plus: <path d="M12 5v14M5 12h14" />,
  sticky: (<><path d="M5 4h14v10l-6 6H5z" /><path d="M13 20v-6h6" /></>),
  kanban: (<><rect x="4" y="5" width="4" height="14" rx="1.2" /><rect x="10" y="5" width="4" height="9" rx="1.2" /><rect x="16" y="5" width="4" height="6" rx="1.2" /></>),
  graph: (<><circle cx="6" cy="7" r="2.4" /><circle cx="18" cy="6" r="2.4" /><circle cx="15" cy="18" r="2.4" /><path d="M8.2 7.6l7.6-1.1M7.4 9l6.2 7M17.4 8.3l-1.6 7.4" /></>),
  template: (<><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></>),
  clock: (<><circle cx="12" cy="12" r="8" /><path d="M12 7.5V12l3 2" /></>),
  star: <path d="M12 3.8l2.5 5.2 5.6.7-4.1 3.9 1 5.6L12 16.5l-5 2.7 1-5.6-4.1-3.9 5.6-.7z" />,
  folder: <path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" />,
  doc: (<><path d="M6 3.5h8l4 4V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20z" /><path d="M14 3.5V8h4M9 12h6M9 15.5h6" /></>),
  gear: (<><circle cx="12" cy="12" r="3" /><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6" /></>),
  trash: (<><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" /></>),
  moon: <path d="M19.5 14.5A7.5 7.5 0 1 1 9.5 4.5a6 6 0 0 0 10 10z" />,
  sun: (<><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></>),
  pin: (<><path d="M9 4h6l-1 6 3 3H7l3-3z" /><path d="M12 13v7" /></>),
  sidebar: (<><rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><path d="M9.5 4.5v15" /></>),
  sort: (<><path d="M7.5 4v16M4 7.5L7.5 4 11 7.5M16.5 20V4M13 16.5l3.5 3.5 3.5-3.5" /></>),
  upload: (<><path d="M12 15V4M7.5 8.5L12 4l4.5 4.5" /><path d="M4.5 14v4.5a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5V14" /></>),
  folderPlus: (<><path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" /><path d="M12 10.5v5M9.5 13h5" /></>),
  grid: (<><rect x="4" y="4" width="7" height="7" rx="1.2" /><rect x="13" y="4" width="7" height="7" rx="1.2" /><rect x="4" y="13" width="7" height="7" rx="1.2" /><rect x="13" y="13" width="7" height="7" rx="1.2" /></>),
  gallery: (<><rect x="4" y="5" width="7" height="14" rx="1.2" /><rect x="13" y="5" width="7" height="14" rx="1.2" /></>),
  table: (<><rect x="4" y="5" width="16" height="14" rx="1.5" /><path d="M4 10h16M10 10v9" /></>),
  list: (<><path d="M9 6.5h11M9 12h11M9 17.5h11" /><circle cx="5" cy="6.5" r=".9" /><circle cx="5" cy="12" r=".9" /><circle cx="5" cy="17.5" r=".9" /></>),
  mic: (<><rect x="9" y="3.5" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5" /></>),
  send: <path d="M12 19V5M6 11l6-6 6 6" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  chevR: <path d="M9.5 6l6 6-6 6" />,
  chevD: <path d="M6 9.5l6 6 6-6" />,
  wand: (<><path d="M4.5 19.5l10-10M13 8l3 3" /><path d="M18 3.5v3M16.5 5h3M20 10v2M19 11h2M10 3.5v2M9 4.5h2" /></>),
  min: <path d="M5 12h14" />,
  max: <rect x="5.5" y="5.5" width="13" height="13" rx="1.5" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  lock: (<><rect x="5" y="10.5" width="14" height="10" rx="2.2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></>),
  link: (<><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>),
  calendar: (<><rect x="4" y="5.5" width="16" height="14.5" rx="2" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></>),
  image: (<><rect x="4" y="5" width="16" height="14" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="M5 17l4.5-4.5 3.5 3.5 2.5-2.5L19 17" /></>),
  layers: (<><path d="M12 4l8.5 4.5L12 13 3.5 8.5z" /><path d="M3.5 12.5L12 17l8.5-4.5M3.5 16.5L12 21l8.5-4.5" /></>),
  bolt: <path d="M13 3L5 13.5h6L10.5 21 19 10h-6z" />,
  cloudOff: (<><path d="M7 18.5h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.3 9.4 4.5 4.5 0 0 0 7 18.5z" /><path d="M4 4l16 16" /></>),
  shield: (<><path d="M12 3.5l7 3v5.5c0 4.2-3 7.3-7 8.5-4-1.2-7-4.3-7-8.5V6.5z" /><path d="M9 12l2.2 2.2L15.5 10" /></>),
  edit: (<><path d="M5 19h4L19 9l-4-4L5 15z" /></>),
  split: (<><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="M12 4.5v15" /></>),
  mindmap: (<><rect x="2.5" y="10" width="6" height="4" rx="1.2" /><rect x="15.5" y="4" width="6" height="4" rx="1.2" /><rect x="15.5" y="16" width="6" height="4" rx="1.2" /><path d="M8.5 12h3c1.5 0 1.5-6 4-6M11.5 12c1.5 0 1.5 6 4 6" /></>),
  outline: (<><path d="M4 6h3M10 6h10M7 12h3M13 12h7M7 18h3M13 18h7" /></>),
  palette: (<><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.8-1 1.3-2-.6-1.3.2-2.5 1.6-2.5H17a3.5 3.5 0 0 0 3.5-3.5c0-5-3.8-9-8.5-9z" /><circle cx="7.5" cy="11" r="1.1" /><circle cx="10.5" cy="7" r="1.1" /><circle cx="15" cy="7.5" r="1.1" /></>),
  canvas: (<><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="M7 15c2-4 4-5 5-3s3 1 5-3" /></>),
  wave: <path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 7v10M21 12h0" />,
  cmd: <path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z" />,
  ban: (<><circle cx="12" cy="12" r="8.5" /><path d="M6 6l12 12" /></>),
};

export const Icon: React.FC<{
  name: Name;
  size?: number;
  color?: string;
  stroke?: number;
  fill?: string;
  style?: React.CSSProperties;
}> = ({name, size = 20, color = 'currentColor', stroke = 1.8, fill = 'none', style}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill}
    stroke={color}
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{display: 'block', flexShrink: 0, ...style}}
  >
    {P[name]}
  </svg>
);

/** 随记 AI 的四叶草图标（实心） */
export const Clover: React.FC<{size?: number; color?: string; rotate?: number}> = ({
  size = 22,
  color = '#5265FF',
  rotate = -11,
}) => {
  const leaf =
    'M12 11.6 C10.3 8.8 7.5 7.4 8.5 4.4 C9.3 2.3 11.4 3.0 12 4.9 C12.6 3.0 14.7 2.3 15.5 4.4 C16.5 7.4 13.7 8.8 12 11.6 Z';
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} style={{display: 'block', flexShrink: 0}}>
      <g transform={`rotate(${rotate} 12 12)`}>
        <path d={leaf} />
        <path d={leaf} transform="rotate(90 12 12)" />
        <path d={leaf} transform="rotate(180 12 12)" />
        <path d={leaf} transform="rotate(270 12 12)" />
        <circle cx="12" cy="12" r="1.45" />
      </g>
    </svg>
  );
};

/** 四角星芒 */
export const Sparkle: React.FC<{size?: number; color?: string; style?: React.CSSProperties}> = ({
  size = 24,
  color = '#5265FF',
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', ...style}}>
    <path d="M12 1.5 L14.2 9.8 L22.5 12 L14.2 14.2 L12 22.5 L9.8 14.2 L1.5 12 L9.8 9.8 Z" fill={color} />
  </svg>
);
