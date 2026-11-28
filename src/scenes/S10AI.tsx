import React from 'react';
import {AbsoluteFill, interpolateColors, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import {caretOn, clickFx, ease, keys, lerp, pr, sp, typed} from '../lib/anim';
import {useT} from '../lib/time';
import {Cursor, Keycap} from '../components/Cursor';
import {DotGrid, Glow} from '../components/Fx';
import {Clover, Icon, Sparkle} from '../components/Icons';
import {Headline} from '../components/Text';

export const S10 = {
  keys: 0.0,
  press: 0.5,
  morph: 0.78,
  light: 0.95,
  typeAt: 1.3,
  model: 2.05,
  send: 2.62,
  panel: 2.72,
  steps: [3.0, 3.35, 3.7, 4.05],
  done: 4.45,
  fly: 4.6,
};

const BAR = {x: 340, y: 330, w: 1240, h: 170};
const SPACE = {x: 920, y: 465, w: 420, h: 150};

const STEPS = [
  ['读取 12 篇拉片笔记', '12 篇'],
  ['提炼要点，生成三级大纲', '18 条'],
  ['拆成任务卡片，排进看板', '+6 张'],
  ['关联到页面关系图', '+5 条'],
];
const MODELS = ['DeepSeek', 'Gemini', 'OpenAI', '智谱 GLM', 'Ollama 本地'];

const Spinner: React.FC<{t: number; size?: number}> = ({t, size = 26}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{transform: `rotate(${t * 520}deg)`}}>
    <circle cx="12" cy="12" r="9" stroke="#DADDF8" strokeWidth="3" fill="none" />
    <path d="M12 3 A 9 9 0 0 1 21 12" stroke={C.brand} strokeWidth="3" fill="none" strokeLinecap="round" />
  </svg>
);

export const S10AI: React.FC = () => {
  const t = useT();
  const {fps} = useVideoConfig();

  const darkIn = pr(t, -0.25, 0.25, ease.out);
  const kIn = (d: number) => sp(t, S10.keys + d, fps, {damping: 16, stiffness: 200});
  const press = keys(t, [S10.press - 0.06, S10.press, S10.press + 0.16], [0, 1, 0.3], [ease.in, ease.out]);
  const lit = pr(t, S10.press - 0.02, 0.12);
  const m = pr(t, S10.morph, 0.48, ease.inOut);
  const othersOut = pr(t, S10.morph, 0.22, ease.in);
  const lightR = keys(t, [S10.light, S10.light + 0.55], [0, 2200], ease.inOut);

  const rx = lerp(SPACE.x, BAR.x, m);
  const ry = lerp(SPACE.y, BAR.y, m);
  const rw = lerp(SPACE.w, BAR.w, m);
  const rh = lerp(SPACE.h, BAR.h, m);
  const barBg = interpolateColors(m, [0, 0.6, 1], [C.brand, '#E9ECFF', '#FFFFFF']);
  const content = pr(t, S10.morph + 0.38, 0.3, ease.out);

  const prompt = '把这周的拉片笔记整理成大纲，并排进项目看板';
  const shown = typed(prompt, t, S10.typeAt, 19);
  const modelIdx = keys(t, [S10.model, S10.model + 0.45], [0, 4], ease.inOut);

  const sendBtn = {x: BAR.x + BAR.w - 30 - 66, y: BAR.y + 22};
  const cX = keys(t, [2.0, S10.send - 0.05, S10.send + 0.35], [1700, sendBtn.x + 33, sendBtn.x + 90], ease.inOut);
  const cY = keys(t, [2.0, S10.send - 0.05, S10.send + 0.35], [900, sendBtn.y + 33, sendBtn.y + 140], ease.inOut);
  const cOp = Math.min(pr(t, 2.0, 0.2), 1 - pr(t, S10.send + 0.3, 0.2));
  const fx = clickFx(t, [S10.send]);

  const panelP = sp(t, S10.panel, fps, {damping: 20, stiffness: 160});
  const done = t > S10.done;
  const flyP = (i: number) => sp(t, S10.fly + i * 0.1, fps, {damping: 18, stiffness: 150});

  const pushOut = pr(t, 5.72, 0.3, ease.in);

  return (
    <AbsoluteFill style={{transform: `scale(${lerp(1, 1.12, pushOut)})`, filter: pushOut > 0.01 ? `blur(${pushOut * 10}px)` : undefined}}>
      {/* 暗场：快捷键 */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 70% at 50% 50%, #161B29 0%, #0B0D13 65%, #07080C 100%)', opacity: darkIn}}>
        <Glow x={960} y={540} r={520} opacity={0.25 * lit} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', fontFamily: FONT, fontSize: 28, fontWeight: 600, color: 'rgba(255,255,255,0.6)', letterSpacing: '0.06em', opacity: pr(t, 0.05, 0.3) * (1 - othersOut)}}>
          任意界面 · 唤起 AI
        </div>
        <div style={{position: 'absolute', left: 580, top: 465, opacity: Math.min(1, kIn(0) * 1.4) * (1 - othersOut), transform: `translateY(${(1 - kIn(0)) * -70}px)`}}>
          <Keycap label="Ctrl" w={240} h={150} press={press} lit={lit} fontSize={52} dark />
        </div>
        <div style={{position: 'absolute', left: 850, top: 505, width: 40, textAlign: 'center', fontFamily: FONT, fontSize: 56, fontWeight: 600, color: 'rgba(255,255,255,0.45)', opacity: kIn(0.05) * (1 - othersOut)}}>+</div>
        {m <= 0.001 ? (
          <div style={{position: 'absolute', left: SPACE.x, top: SPACE.y, opacity: Math.min(1, kIn(0.08) * 1.4), transform: `translateY(${(1 - kIn(0.08)) * -70}px)`}}>
            <Keycap label="Space" w={SPACE.w} h={SPACE.h} press={press} lit={lit} fontSize={52} dark />
          </div>
        ) : null}
      </AbsoluteFill>

      {/* 亮场展开 */}
      {t > S10.light ? (
        <AbsoluteFill style={{clipPath: `circle(${lightR}px at 960px ${BAR.y + BAR.h / 2}px)`, background: C.bg}}>
          <DotGrid />
        </AbsoluteFill>
      ) : null}

      <Headline
        t={t}
        at={S10.light + 0.3}
        eyebrow="创造 · AI 助手"
        lines={[['一句话，', {g: 'AI 帮你理好'}]]}
        sub="Ctrl + Space 随叫随到 · 多模型自由切换 · 支持本地 Ollama"
        size={82}
        subSize={26}
        align="center"
        style={{left: 0, right: 0, top: 52}}
      />

      {/* 进度面板（参考片式的「任务进度」） */}
      {panelP > 0.001 ? (
        <AbsoluteFill style={{perspective: 2000}}>
          <div
            style={{
              position: 'absolute',
              left: 430,
              top: 548,
              width: 1060,
              borderRadius: 28,
              background: '#fff',
              border: '1px solid #E2E5EC',
              boxShadow: '0 50px 100px -40px rgba(17,19,24,0.4)',
              padding: '26px 34px 22px',
              fontFamily: FONT,
              opacity: Math.min(1, panelP * 1.4),
              transformOrigin: '50% 0%',
              transform: `translateY(${(1 - panelP) * -60}px) rotateX(${lerp(24, 8, panelP) - pr(t, S10.done, 1.2, ease.inOut) * 6}deg) scale(${lerp(0.92, 1, panelP)})`,
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, fontWeight: 800, color: C.ink}}>
              {done ? (
                <span style={{width: 30, height: 30, borderRadius: 30, background: C.sage, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sp(t, S10.done, fps, {damping: 12, stiffness: 260})})`}}>
                  <Icon name="check" size={20} color="#fff" stroke={3} />
                </span>
              ) : (
                <Clover size={28} color={C.brand} rotate={t * 90} />
              )}
              {done ? '整理完成' : 'AI 正在整理…'}
              <span style={{marginLeft: 'auto', fontSize: 18, fontWeight: 600, color: C.ink3}}>{done ? '用时 3.2 秒' : `步骤 ${Math.min(4, 1 + S10.steps.filter((s) => t > s + 0.32).length)} / 4`}</span>
            </div>
            <div style={{marginTop: 16, height: 6, borderRadius: 6, background: '#EEF0F5', overflow: 'hidden'}}>
              <div style={{height: '100%', width: `${keys(t, [S10.steps[0], S10.done], [4, 100], ease.inOut)}%`, background: `linear-gradient(90deg, ${C.brand}, ${C.brand2})`}} />
            </div>
            {STEPS.map(([l, r], i) => {
              const st = S10.steps[i];
              const appear = pr(t, st - 0.12, 0.3, ease.out);
              const ok = t > st + 0.32;
              return (
                <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, height: 62, marginTop: i === 0 ? 14 : 0, borderBottom: i < 3 ? '1px solid #F0F1F4' : 'none', opacity: appear, transform: `translateX(${(1 - appear) * 20}px)`}}>
                  {ok ? (
                    <span style={{width: 28, height: 28, borderRadius: 28, background: C.brandSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sp(t, st + 0.32, fps, {damping: 12, stiffness: 300})})`}}>
                      <Icon name="check" size={18} color={C.brand} stroke={3} />
                    </span>
                  ) : (
                    <Spinner t={t} size={28} />
                  )}
                  <span style={{fontSize: 23, fontWeight: 650, color: ok ? C.ink : C.ink2}}>{l}</span>
                  <span style={{marginLeft: 'auto', fontSize: 17, fontWeight: 700, padding: '6px 12px', borderRadius: 10, background: ok ? '#F1F3FF' : 'transparent', color: C.brand, opacity: ok ? 1 : 0}}>{r}</span>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      ) : null}

      {/* 结果卡片飞出 */}
      {t > S10.fly
        ? [
            {x: 70, y: 610, title: '大纲 · 拉片精要', icon: 'outline' as const, rot: -5},
            {x: 1530, y: 600, title: '看板 · 新增 6 张', icon: 'kanban' as const, rot: 5},
          ].map((c, i) => {
            const p = flyP(i);
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: c.x,
                  top: c.y,
                  width: 320,
                  height: 230,
                  borderRadius: 24,
                  background: '#fff',
                  border: '1px solid #E2E5EC',
                  boxShadow: '0 30px 60px -24px rgba(17,19,24,0.35)',
                  padding: 22,
                  fontFamily: FONT,
                  opacity: Math.min(1, p * 1.5),
                  transform: `translate(${(1 - p) * (i === 0 ? 420 : -420)}px, ${(1 - p) * 60}px) rotate(${c.rot * p}deg) scale(${lerp(0.5, 1, p)})`,
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 21, fontWeight: 800, color: C.ink}}>
                  <span style={{width: 38, height: 38, borderRadius: 11, background: C.brandSoft, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <Icon name={c.icon} size={22} color={C.brand} />
                  </span>
                  {c.title}
                </div>
                {i === 0 ? (
                  <div style={{marginTop: 16}}>
                    {[0, 1, 1, 0, 1].map((lv, k) => (
                      <div key={k} style={{display: 'flex', alignItems: 'center', gap: 10, marginLeft: lv * 24, marginTop: 9}}>
                        <span style={{width: 8, height: 8, borderRadius: 8, background: lv ? '#B9BEC9' : C.brand}} />
                        <span style={{height: 9, width: lv ? 150 : 190, borderRadius: 5, background: lv ? '#E6E8ED' : '#D5D9E2'}} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{display: 'flex', gap: 10, marginTop: 16}}>
                    {[3, 2, 1].map((n, k) => (
                      <div key={k} style={{flex: 1, background: '#F4F5F8', borderRadius: 10, padding: 7}}>
                        {Array.from({length: n}).map((__, j) => (
                          <div key={j} style={{height: 30, borderRadius: 7, background: k === 0 && j < 2 ? '#E5E8FF' : '#fff', border: `1px solid ${k === 0 && j < 2 ? '#C9D0FF' : '#E6E8EE'}`, marginBottom: 6}} />
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        : null}

      {/* 输入条（由空格键变形而来） */}
      {m > 0.001 ? (
        <div
          style={{
            position: 'absolute',
            left: rx,
            top: ry,
            width: rw,
            height: rh,
            borderRadius: lerp(26, 38, m),
            background: barBg,
            border: `1.5px solid ${interpolateColors(m, [0, 1], ['#6A79FF', '#DFE3EE'])}`,
            boxShadow: `0 ${lerp(10, 40, m)}px ${lerp(30, 90, m)}px -20px rgba(${m < 0.5 ? '82,101,255' : '17,19,24'},${lerp(0.6, 0.3, m)})`,
            fontFamily: FONT,
            overflow: 'hidden',
          }}
        >
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 600, color: '#fff', opacity: 1 - pr(m, 0, 0.35)}}>Space</div>
          <div style={{opacity: content}}>
            <div style={{position: 'absolute', left: 30, top: 22, width: 66, height: 66, borderRadius: 20, background: C.brandSoft, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Clover size={36} color={C.brand} rotate={-11 + pr(t, S10.send, 1.5) * 180} />
            </div>
            <div style={{position: 'absolute', left: 120, top: 32, right: 120, fontSize: 34, fontWeight: 600, color: shown ? C.ink : C.ink3, whiteSpace: 'nowrap', overflow: 'hidden'}}>
              {shown || '问问随记 AI…'}
              {t < S10.send + 0.1 && (caretOn(t) || (t > S10.typeAt && t < S10.typeAt + 1.3)) ? (
                <span style={{display: 'inline-block', width: 3, height: 36, background: C.brand, marginLeft: 4, verticalAlign: '-6px'}} />
              ) : null}
            </div>
            <div
              style={{
                position: 'absolute',
                left: sendBtn.x - BAR.x,
                top: 22,
                width: 66,
                height: 66,
                borderRadius: 20,
                background: shown.length > 4 ? C.brand : '#D9DDF0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${1 - 0.12 * fx.press})`,
              }}
            >
              <Icon name="send" size={30} color="#fff" stroke={2.6} />
            </div>
            <div style={{position: 'absolute', left: 30, right: 30, bottom: 20, display: 'flex', alignItems: 'center', gap: 10}}>
              {['智能操控', '新建大纲', '贴便利贴', '加入看板'].map((a, i) => (
                <span key={i} style={{display: 'flex', alignItems: 'center', gap: 6, fontSize: 18, fontWeight: 650, padding: '8px 14px', borderRadius: 11, background: i === 0 ? C.brandSoft : '#F3F4F7', color: i === 0 ? C.brand : C.ink2}}>
                  {i === 0 ? <Sparkle size={14} color={C.brand} /> : null}
                  {a}
                </span>
              ))}
              <div style={{marginLeft: 'auto', position: 'relative', display: 'flex', gap: 6}}>
                {MODELS.map((md, i) => {
                  const on = Math.max(0, 1 - Math.abs(modelIdx - i));
                  return (
                    <span key={i} style={{fontSize: 17, fontWeight: 700, padding: '8px 13px', borderRadius: 10, background: interpolateColors(on, [0, 1], ['#F3F4F7', C.ink]), color: interpolateColors(on, [0, 1], [C.ink3, '#FFFFFF'])}}>
                      {md}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : null}
      <Cursor x={cX} y={cY} press={fx.press} ripple={fx.ripple} opacity={cOp} />
    </AbsoluteFill>
  );
};
