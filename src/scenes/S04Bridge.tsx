import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ease, lerp, pr} from '../lib/anim';
import {useT} from '../lib/time';
import {KineticLine} from '../components/Text';

export const S04 = {
  l1: -0.02,
  l2: 0.62,
  zoom: 1.62,
};

/** 承上启下：记得快，更要理得清。→ 推进到「整理」 */
export const S04Bridge: React.FC = () => {
  const t = useT();
  const z = pr(t, S04.zoom, 0.42, ease.in);
  return (
    <AbsoluteFill
      style={{
        transform: `scale(${lerp(1, 5.5, z)})`,
        transformOrigin: '1236px 640px',
        opacity: 1 - pr(t, S04.zoom + 0.22, 0.2),
        filter: z > 0.01 ? `blur(${z * 18}px)` : undefined,
      }}
    >
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center'}}>
        <KineticLine t={t} at={S04.l1} text="记得快，" size={176} stagger={0.07} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 548, display: 'flex', justifyContent: 'center'}}>
        <KineticLine t={t} at={S04.l2} text="更要理得清。" size={176} stagger={0.065} keep={[2, 3, 4]} />
      </div>
    </AbsoluteFill>
  );
};
