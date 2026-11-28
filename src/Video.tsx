import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {C} from './theme';
import {Shot} from './lib/time';
import {S01Opening} from './scenes/S01Opening';
import {S02Sticky} from './scenes/S02Sticky';
import {S03Voice} from './scenes/S03Voice';
import {S04Bridge} from './scenes/S04Bridge';
import {S05Docs} from './scenes/S05Docs';
import {S06Outline} from './scenes/S06Outline';
import {S07Kanban} from './scenes/S07Kanban';
import {S08Graph} from './scenes/S08Graph';
import {S09Canvas} from './scenes/S09Canvas';
import {S10AI} from './scenes/S10AI';
import {S11Local} from './scenes/S11Local';
import {S12Finale} from './scenes/S12Finale';

// ─────────────────────────────────────────────
//  总时间轴（秒）· 120 BPM，一小节 = 2 秒
//  start = 镜头名义起点；lead / tail = 转场重叠
// ─────────────────────────────────────────────
export const SHOTS = [
  {name: '01 开场 · 三个世界', start: 0, dur: 6, lead: 0, tail: 0.1, C: S01Opening},
  {name: '02 便利贴速记', start: 6, dur: 4, lead: 0.1, tail: 0.45, C: S02Sticky},
  {name: '03 离线语音', start: 10, dur: 4, lead: 0.25, tail: 0.1, C: S03Voice},
  {name: '04 记得快，更要理得清', start: 14, dur: 2, lead: 0, tail: 0.1, C: S04Bridge},
  {name: '05 我的文档', start: 16, dur: 6, lead: 0.3, tail: 0, C: S05Docs},
  {name: '06 大纲 ⇄ 思维导图', start: 22, dur: 6, lead: 0.1, tail: 0, C: S06Outline},
  {name: '07 项目看板与排期', start: 28, dur: 4, lead: 0.1, tail: 0.1, C: S07Kanban},
  {name: '08 页面关系图', start: 32, dur: 4, lead: 0.3, tail: 0.1, C: S08Graph},
  {name: '09 自由画板 · 主题', start: 36, dur: 4, lead: 0.32, tail: 0.1, C: S09Canvas},
  {name: '10 AI 助手', start: 40, dur: 6, lead: 0.25, tail: 0.1, C: S10AI},
  {name: '11 纯本地 · 零广告 · 零订阅', start: 46, dur: 4, lead: 0.15, tail: 0.1, C: S11Local},
  {name: '12 架构 → Logo 落版', start: 50, dur: 10, lead: 0.16, tail: 0, C: S12Finale},
];

export const SuijiPromo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    {/* 原创配乐与音效（分轨，可单独替换 / 调音量） */}
    <Audio src={staticFile('audio/bgm.wav')} volume={1} />
    <Audio src={staticFile('audio/sfx.wav')} volume={1} />
    {SHOTS.map(({name, start, dur, lead, tail, C: Scene}) => (
      <Shot key={name} name={name} start={start} dur={dur} lead={lead} tail={tail}>
        <Scene />
      </Shot>
    ))}
  </AbsoluteFill>
);
