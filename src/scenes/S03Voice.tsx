import React from 'react';
import {AbsoluteFill, interpolateColors, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import {blurFromSpeed, ease, keys, lerp, pr, sp} from '../lib/anim';
import {useT} from '../lib/time';
import {DirBlur, DotGrid, Glow} from '../components/Fx';
import {Icon} from '../components/Icons';
import {Headline} from '../components/Text';

export const S03 = {
  enter: -0.2,
  panel: 0.05,
  fix: 2.58,
  exit: 3.66,
};

// 语音分段：[开始, 结束, 文本, 行]
const SEGS: [number, number, string, number][] = [
  [0.45, 0.92, '下周三之前', 0],
  [0.92, 1.32, '完成分镜，', 0],
  [1.48, 2.06, '周五和团对', 1],
  [2.06, 2.38, '过一遍。', 1],
  [2.92, 3.62, '顺便备份素材到移动硬盘。', 2],
];

const speaking = (t: number) => SEGS.some(([a, b]) => t >= a - 0.05 && t <= b + 0.05);

export const S03Voice: React.FC = () => {
  const t = useT();
  const {fps} = useVideoConfig();

  // 入场（承接甩镜）+ 离场（推镜）
  const ix = (tt: number) => keys(tt, [S03.enter, S03.enter + 0.42], [2100, 0], ease.out);
  const vx = (ix(t) - ix(t - 1 / fps)) * fps;
  const mb = blurFromSpeed(vx, fps, 0.5, 70);
  const out = pr(t, S03.exit, 0.32, ease.in);

  const panelP = sp(t, S03.panel, fps, {damping: 20, stiffness: 150});
  const fixK = pr(t, S03.fix, 0.3, ease.out);
  const env = speaking(t) ? 1 : 0.12;

  // 逐字上屏
  const lines: React.ReactNode[][] = [[], [], []];
  SEGS.forEach(([a, b, txt, ln], si) => {
    const chars = Array.from(txt);
    chars.forEach((ch, ci) => {
      const ct = a + ((b - a) * ci) / chars.length;
      const p = pr(t, ct, 0.22, ease.out);
      if (p <= 0) return;
      const isWrong = si === 2 && ci === 4;
      const glyph = isWrong ? (fixK > 0.5 ? '队' : '对') : ch;
      const hl = isWrong ? keys(t, [S03.fix - 0.1, S03.fix + 0.05, S03.fix + 0.6], [0, 1, 0], [ease.out, ease.inOut]) : 0;
      lines[ln].push(
        <span
          key={`${si}-${ci}`}
          style={{
            display: 'inline-block',
            opacity: p,
            filter: p < 0.98 ? `blur(${(1 - p) * 8}px)` : undefined,
            transform: `translateY(${(1 - p) * 10}px)`,
            background: hl > 0 ? `rgba(255,214,102,${0.35 * hl})` : undefined,
            borderRadius: 6,
            color: isWrong ? interpolateColors(fixK, [0, 1], ['#FFD666', '#FFFFFF']) : '#FFFFFF',
            position: 'relative',
          }}
        >
          {glyph}
        </span>,
      );
    });
  });

  const fixTag = keys(t, [S03.fix, S03.fix + 0.2, S03.fix + 0.95, S03.fix + 1.15], [0, 1, 1, 0], [ease.out, ease.linear, ease.in]);

  return (
    <AbsoluteFill style={{opacity: 1 - out, transform: `scale(${lerp(1, 1.22, out)})`, filter: out > 0.01 ? `blur(${out * 14}px)` : undefined}}>
      <DotGrid offsetX={ix(t) * 0.3} />
      <DirBlur x={mb} style={{position: 'absolute', inset: 0, transform: `translateX(${ix(t)}px)`}}>
        <Headline
          t={t}
          at={0.12}
          eyebrow="记录 · 离线语音"
          lines={['开口说，', [{g: '自动成文'}]]}
          sub="边说边出字 · 停顿自动纠错 · 点哪输哪"
          size={100}
          subSize={27}
          style={{left: 118, top: 300}}
        />
        {/* 小特性 */}
        <div style={{position: 'absolute', left: 118, top: 706, display: 'flex', gap: 14}}>
          {(
            [
              ['bolt', '毫秒级上屏'],
              ['lock', '纯本地识别'],
              ['cloudOff', '断网可用'],
            ] as const
          ).map(([ic, l], i) => {
            const p = sp(t, 0.85 + i * 0.08, fps, {damping: 18, stiffness: 200});
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '13px 20px',
                  borderRadius: 16,
                  background: '#FFFFFF',
                  border: `1.5px solid ${C.line}`,
                  fontFamily: FONT,
                  fontSize: 23,
                  fontWeight: 650,
                  color: C.ink,
                  opacity: Math.min(1, p * 1.4),
                  transform: `translateY(${(1 - p) * 26}px)`,
                  boxShadow: '0 8px 24px -12px rgba(17,19,24,0.18)',
                }}
              >
                <Icon name={ic} size={22} color={C.brand} />
                {l}
              </div>
            );
          })}
        </div>

        {/* 语音面板 */}
        <div
          style={{
            position: 'absolute',
            left: 830,
            top: 210,
            width: 990,
            height: 640,
            borderRadius: 40,
            background: 'linear-gradient(160deg, #191D29 0%, #10131B 100%)',
            border: '1.5px solid rgba(255,255,255,0.08)',
            boxShadow: '0 60px 120px -40px rgba(17,19,40,0.55)',
            overflow: 'hidden',
            fontFamily: FONT,
            opacity: Math.min(1, panelP * 1.5),
            transform: `translateY(${(1 - panelP) * 80}px) scale(${lerp(0.94, 1, panelP)})`,
          }}
        >
          <Glow x={500} y={250} r={520} opacity={0.22} />
          <div style={{position: 'absolute', left: 44, right: 44, top: 36, display: 'flex', alignItems: 'center', gap: 14, color: '#fff', fontSize: 26, fontWeight: 700}}>
            <span style={{width: 14, height: 14, borderRadius: 14, background: '#FF5A5F', boxShadow: '0 0 0 6px rgba(255,90,95,0.18)', opacity: 0.55 + 0.45 * Math.abs(Math.sin(t * 4))}} />
            离线语音输入
            <span style={{fontSize: 20, fontWeight: 500, color: 'rgba(255,255,255,0.45)', marginLeft: 6}}>00:{String(12 + Math.floor(Math.max(0, t) * 1.5)).padStart(2, '0')}</span>
            <span style={{marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, fontSize: 19, fontWeight: 600, padding: '8px 16px', borderRadius: 999, background: 'rgba(82,101,255,0.2)', color: '#B9C2FF'}}>
              <Icon name="lock" size={17} color="#B9C2FF" /> 本地识别 · 断网可用
            </span>
          </div>
          {/* 波形 */}
          <div style={{position: 'absolute', left: 44, right: 44, top: 112, height: 150, display: 'flex', alignItems: 'center', gap: 6}}>
            {Array.from({length: 64}).map((_, i) => {
              const a = Math.abs(Math.sin(t * 9 + i * 0.47) * Math.cos(t * 3.1 + i * 0.13));
              const h = 10 + 128 * env * (0.25 + 0.75 * a) * (0.55 + 0.45 * Math.sin((i / 63) * Math.PI));
              return <div key={i} style={{flex: 1, height: h, borderRadius: 6, background: i % 4 === 0 ? '#9AA6FF' : i % 4 === 2 ? '#6C5BFF' : C.brand, opacity: 0.95}} />;
            })}
          </div>
          {/* 逐字稿 */}
          <div style={{position: 'absolute', left: 44, right: 44, top: 300, fontSize: 46, fontWeight: 650, lineHeight: 1.55, color: '#fff'}}>
            {lines.map((l, i) => (
              <div key={i} style={{minHeight: 71, position: 'relative'}}>
                {l}
                {i === 1 && fixTag > 0 ? (
                  <span
                    style={{
                      position: 'absolute',
                      left: 448,
                      top: 20,
                      fontSize: 18,
                      fontWeight: 700,
                      padding: '5px 12px',
                      borderRadius: 999,
                      background: '#FFD666',
                      color: '#3B2E00',
                      opacity: fixTag,
                      transform: `translateY(${(1 - fixTag) * 10}px) scale(${lerp(0.8, 1, fixTag)})`,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    停顿自动纠错
                  </span>
                ) : null}
              </div>
            ))}
          </div>
          {/* 底栏 */}
          <div style={{position: 'absolute', left: 44, right: 44, bottom: 34, display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'rgba(255,255,255,0.55)', fontSize: 20}}>
            <div style={{display: 'flex', gap: 8, padding: 5, borderRadius: 14, background: 'rgba(255,255,255,0.06)'}}>
              {['纪要', '时间轴', '逐字稿'].map((l, i) => (
                <span key={i} style={{padding: '8px 18px', borderRadius: 10, background: i === 2 ? 'rgba(255,255,255,0.14)' : 'transparent', color: i === 2 ? '#fff' : 'rgba(255,255,255,0.55)', fontWeight: 600}}>
                  {l}
                </span>
              ))}
            </div>
            <span>悬浮麦克风 · 点哪输哪</span>
          </div>
        </div>
        {/* 悬浮麦克风 */}
        <div style={{position: 'absolute', left: 770, top: 760, width: 120, height: 120, opacity: pr(t, 0.4, 0.3), transform: `scale(${sp(t, 0.4, fps, {damping: 12, stiffness: 200})})`}}>
          {[0, 1].map((k) => {
            const ph = ((t * 1.1 + k * 0.5) % 1 + 1) % 1;
            return <div key={k} style={{position: 'absolute', inset: 0, borderRadius: 999, border: `3px solid ${C.brand}`, opacity: (1 - ph) * 0.6 * env, transform: `scale(${1 + ph * 0.7})`}} />;
          })}
          <div style={{position: 'absolute', inset: 0, borderRadius: 999, background: 'linear-gradient(140deg, #6A7BFF, #5265FF 50%, #7C5CFF)', boxShadow: '0 20px 40px -10px rgba(82,101,255,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Icon name="mic" size={52} color="#fff" stroke={2.2} />
          </div>
        </div>
      </DirBlur>
    </AbsoluteFill>
  );
};
