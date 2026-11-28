import './fonts';
import React from 'react';
import {Composition} from 'remotion';
import {FPS, H, TOTAL_SECONDS, W} from './theme';
import {SuijiPromo} from './Video';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="SuijiPromo" component={SuijiPromo} durationInFrames={TOTAL_SECONDS * FPS} fps={FPS} width={W} height={H} />
  </>
);
