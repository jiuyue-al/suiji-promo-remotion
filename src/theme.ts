// ─────────────────────────────────────────────────────────────
//  随记 · 宣传片设计令牌（改颜色 / 字体 / 帧率都在这里）
// ─────────────────────────────────────────────────────────────

export const FPS = 60;
export const W = 1920;
export const H = 1080;
export const TOTAL_SECONDS = 60;

export const C = {
  bg: '#F3F4F7', // 全片浅色底
  bgDeep: '#E9EBF0',
  ink: '#111318', // 主文字
  ink2: '#4B505C', // 次级文字
  ink3: '#8C919D', // 辅助文字
  line: '#E3E6EC',
  line2: '#D5D9E2',
  card: '#FFFFFF',
  brand: '#5265FF', // 品牌靛蓝（Logo 星芒色）
  brand2: '#8A6BFF', // 渐变尾色
  brandSoft: '#EEF0FF',
  dark: '#0A0C11',
  dark2: '#141821',
  dark3: '#1E2330',
  // 随记 App 默认主题「雾岩灰蓝」
  app: '#637D96',
  appSoft: '#EEF2F6',
  folder: '#7E8898',
  sidebar: '#F7F8FA',
  // 莫兰迪色
  sage: '#658C76',
  clay: '#AD8266',
  lilac: '#8577A3',
  graphite: '#525A66',
  sky: '#3B82F6',
  coral: '#D96B5C',
  sand: '#CBB474',
  rose: '#C48686',
};

export const FONT =
  '"Inter Variable", "Noto Sans SC Variable", "PingFang SC", "Microsoft YaHei", sans-serif';

export const gradText = (
  from: string = C.brand,
  to: string = C.brand2,
): React.CSSProperties => ({
  backgroundImage: `linear-gradient(100deg, ${from} 0%, ${to} 100%)`,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
});

export const SHADOW = {
  card: '0 1px 2px rgba(17,19,24,0.04), 0 12px 32px -8px rgba(17,19,24,0.10)',
  float: '0 2px 6px rgba(17,19,24,0.05), 0 30px 70px -18px rgba(17,19,24,0.22)',
  window: '0 2px 8px rgba(17,19,24,0.05), 0 50px 120px -30px rgba(17,19,24,0.30)',
  brand: '0 20px 50px -12px rgba(82,101,255,0.45)',
};
