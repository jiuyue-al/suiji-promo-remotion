import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {FONT, gradText} from '../theme';
import {ease, keys, lerp, pr, sp} from '../lib/anim';
import {useT} from '../lib/time';
import {Glow} from '../components/Fx';
import {Icon} from '../components/Icons';
import {KineticLine} from '../components/Text';

export const S11 = {
  iris: -0.38,
  l1: 0.05,
  l1out: 1.08,
  l2: 1.18,
  l2out: 2.28,
  slams: [2.45, 2.95, 3.45],
};

/** 纯本地 · 零广告 · 零订阅：黑场大字 */
export const S11Local: React.FC = () => {
  const t = useT();
  const {fps} = useVideoConfig();
  const fadeIn = pr(t, -0.12, 0.12, ease.out);
  const out1 = pr(t, S11.l1out, 0.22, ease.in);
  const out2 = pr(t, S11.l2out, 0.2, ease.in);
  const words = [
    ['lock', '纯本地。'],
    ['shield', '零广告。'],
    ['ban', '零订阅。'],
  ] as const;

  return (
    <AbsoluteFill style={{opacity: fadeIn, background: '#07080B'}}>
      <Glow x={960} y={560} r={700} opacity={0.18} />
      {t < S11.l1out + 0.25 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 452, display: 'flex', justifyContent: 'center', opacity: 1 - out1, transform: `translateY(${-40 * out1}px)`, filter: out1 > 0 ? `blur(${out1 * 10}px)` : undefined}}>
          <KineticLine t={t} at={S11.l1} text="担心隐私？" size={168} stagger={0.07} dark keep={[2, 3]} />
        </div>
      ) : null}
      {t > S11.l2 - 0.05 && t < S11.l2out + 0.25 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 466, display: 'flex', justifyContent: 'center', opacity: 1 - out2, transform: `translateY(${-40 * out2}px)`, filter: out2 > 0 ? `blur(${out2 * 10}px)` : undefined}}>
          <KineticLine t={t} at={S11.l2} text="数据只存在你的电脑里。" size={124} stagger={0.045} dark keep={[5, 6, 7, 8, 9]} />
        </div>
      ) : null}
      {t > S11.slams[0] - 0.05 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 410, display: 'flex', justifyContent: 'center', gap: 56}}>
          {words.map(([ic, w], i) => {
            const s = S11.slams[i];
            const p = sp(t, s, fps, {damping: 15, stiffness: 260});
            const vis = t > s - 0.02;
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 22,
                  opacity: vis ? Math.min(1, p * 1.6) : 0,
                  transform: `scale(${lerp(1.45, 1, p)})`,
                  filter: p < 0.97 ? `blur(${(1 - p) * 16}px)` : undefined,
                }}
              >
                <div style={{width: 92, height: 92, borderRadius: 28, background: 'rgba(82,101,255,0.16)', border: '1.5px solid rgba(140,155,255,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <Icon name={ic} size={48} color="#AEB8FF" stroke={2} />
                </div>
                <div style={{fontFamily: FONT, fontSize: 138, fontWeight: 850, letterSpacing: '-0.02em', color: '#fff', lineHeight: 1.1, whiteSpace: 'nowrap'}}>
                  <span style={i === 0 ? gradText('#8C9BFF', '#C3A8FF') : undefined}>{w.slice(0, 1)}</span>
                  {w.slice(1)}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', fontFamily: FONT, fontSize: 30, fontWeight: 550, color: 'rgba(255,255,255,0.62)', letterSpacing: '0.04em', opacity: pr(t, 3.62, 0.35)}}>
        数据存在自己电脑里 · 断网照样用 · 一键打包换机
      </div>
      {/* 每次重击的白闪 */}
      <AbsoluteFill style={{background: '#fff', opacity: Math.max(...S11.slams.map((s) => keys(t, [s - 0.01, s + 0.02, s + 0.16], [0, 0.07, 0], [ease.out, ease.in])))}} />
    </AbsoluteFill>
  );
};
