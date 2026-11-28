import React, {createContext, useContext} from 'react';
import {Sequence, useCurrentFrame, useVideoConfig} from 'remotion';

const SceneCtx = createContext<{lead: number}>({lead: 0});

/**
 * 把一个镜头放到总时间轴上。
 * start / dur 是「名义」起止（秒），lead / tail 是为了转场多留的前后重叠时间。
 * 镜头内部用 useT() 取到的 t=0 就是 start。
 */
export const Shot: React.FC<{
  name: string;
  start: number;
  dur: number;
  lead?: number;
  tail?: number;
  children: React.ReactNode;
}> = ({name, start, dur, lead = 0, tail = 0, children}) => {
  const {fps} = useVideoConfig();
  return (
    <Sequence
      name={name}
      from={Math.round((start - lead) * fps)}
      durationInFrames={Math.round((dur + lead + tail) * fps)}
      layout="absolute-fill"
    >
      <SceneCtx.Provider value={{lead}}>{children}</SceneCtx.Provider>
    </Sequence>
  );
};

/** 当前镜头内的秒数（可为负数 = 提前进场阶段） */
export const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {lead} = useContext(SceneCtx);
  return frame / fps - lead;
};
