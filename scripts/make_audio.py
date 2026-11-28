"""
随记宣传片 · 原创配乐与音效合成（纯 numpy / scipy，无外部素材）
- 120 BPM，F 大调「IV–V–iii–vi」进行（B♭maj9 – C6/9 – Am9 – Dm9）
- 输出两条分轨，方便你替换：public/audio/bgm.wav（音乐）、public/audio/sfx.wav（音效）
- 另存一条总混 out/audio/mix_preview.wav 便于试听
运行：python3 scripts/make_audio.py
"""
import os
import numpy as np
from scipy import signal
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d

SR = 48000
DUR = 60.0
N = int(SR * (DUR + 3.0))
RNG = np.random.default_rng(20261128)
BPM = 120
BEAT = 60 / BPM
BAR = BEAT * 4

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


# ───────────────────────── 基础工具 ─────────────────────────
def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tt(n):
    return np.arange(n) / SR


def noise(n):
    return RNG.standard_normal(n).astype(np.float64)


def sos_filter(x, kind, f, order=2):
    if kind == 'bp':
        sos = signal.butter(order, [max(20, f[0]), min(SR / 2 - 100, f[1])], btype='band', fs=SR, output='sos')
    else:
        sos = signal.butter(order, min(SR / 2 - 100, max(20, f)), btype=kind, fs=SR, output='sos')
    return signal.sosfilt(sos, x, axis=-1)


def lp(x, f, o=2):
    return sos_filter(x, 'low', f, o)


def hp(x, f, o=2):
    return sos_filter(x, 'high', f, o)


def bp(x, lo, hi, o=2):
    return sos_filter(x, 'bp', (lo, hi), o)


def sweep_bp(x, f0, f1, q=1.2, block=256, curve='exp'):
    """时变带通（分块更新系数）"""
    out = np.zeros_like(x)
    nb = int(np.ceil(len(x) / block))
    zi = None
    for b in range(nb):
        k = b / max(1, nb - 1)
        fc = f0 * (f1 / f0) ** k if curve == 'exp' else f0 + (f1 - f0) * k
        bw = fc / q
        lo, hi = max(30, fc - bw / 2), min(SR / 2 - 200, fc + bw / 2)
        sos = signal.butter(2, [lo, hi], btype='band', fs=SR, output='sos')
        seg = x[b * block:(b + 1) * block]
        if zi is None:
            zi = np.zeros((sos.shape[0], 2))
        y, zi = signal.sosfilt(sos, seg, zi=zi)
        out[b * block:(b + 1) * block] = y
    return out


def env_exp(n, tau):
    return np.exp(-tt(n) / tau)


def adsr(n, a, d, s, r):
    t = tt(n)
    total = n / SR
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    rel_start = max(a, total - r)
    e = np.where(t > rel_start, e * np.clip(1 - (t - rel_start) / max(r, 1e-4), 0, 1), e)
    return e


def pan_st(x, pan=0.0):
    a = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)])


def add(bus, sig, t0, gain=1.0, pan=0.0):
    st = pan_st(sig, pan) if sig.ndim == 1 else sig
    i0 = int(round(t0 * SR))
    if i0 < 0:
        st = st[:, -i0:]
        i0 = 0
    i1 = min(N, i0 + st.shape[1])
    if i1 > i0:
        bus[:, i0:i1] += gain * st[:, :i1 - i0]


def make_ir(sec, damp, seed, pre=0.018):
    n = int(SR * sec)
    t = tt(n)
    r = np.random.default_rng(seed)
    ir = r.standard_normal((2, n)) * np.exp(-t / (sec / 6.9))
    ir = lp(ir, damp)
    ir[:, :int(pre * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum(axis=1, keepdims=True))
    return ir


def reverb(x, ir, wet):
    y = np.stack([signal.fftconvolve(x[c], ir[c])[:x.shape[1]] for c in range(2)])
    return x + wet * y


def ping_pong(x, delay, fb, mix):
    d = int(delay * SR)
    y = np.zeros_like(x)
    mono = x.mean(axis=0)
    for k in range(1, 6):
        if d * k >= x.shape[1]:
            break
        g = mix * (fb ** (k - 1))
        side = 0 if k % 2 else 1
        y[side, d * k:] += g * mono[:-d * k]
    return x + lp(y, 5000)


# ───────────────────────── 乐器 ─────────────────────────
def saw_add(f, n, maxf=7000, detune_cents=0.0):
    t = tt(n)
    f = f * 2 ** (detune_cents / 1200)
    K = max(1, int(maxf // f))
    ph0 = RNG.uniform(0, 2 * np.pi)
    s = np.zeros(n)
    for k in range(1, K + 1):
        s += np.sin(2 * np.pi * k * f * t + ph0 * k) / k
    return s * 0.6


def kick(vel=1.0, punch=1.0):
    n = int(SR * 0.5)
    t = tt(n)
    f = 44 + 120 * np.exp(-t / 0.032) * punch
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.16)
    click = hp(noise(n), 2500) * np.exp(-t / 0.003) * 0.45
    return np.tanh(1.8 * (body + click)) * vel * 0.62


def clap(vel=1.0):
    n = int(SR * 0.4)
    t = tt(n)
    nz = bp(noise(n), 900, 4200)
    e = np.zeros(n)
    for d in (0, 0.011, 0.023):
        e += (t >= d) * np.exp(-np.maximum(0, t - d) / 0.007)
    e += (t >= 0.03) * np.exp(-np.maximum(0, t - 0.03) / 0.11) * 0.75
    return nz * e * vel * 0.55


def hat(vel=1.0, open_=False):
    n = int(SR * (0.35 if open_ else 0.08))
    t = tt(n)
    nz = hp(noise(n), 7500, 3)
    return nz * np.exp(-t / (0.11 if open_ else 0.022)) * vel * 0.2


def crash(vel=1.0):
    n = int(SR * 2.6)
    t = tt(n)
    nz = hp(noise(n), 4200, 2) * np.exp(-t / 0.9)
    ring = sum(np.sin(2 * np.pi * f * t + RNG.uniform(0, 6)) for f in (3120, 4410, 5230, 6870, 8010)) * 0.06 * np.exp(-t / 0.7)
    return (nz * 0.5 + ring) * vel * 0.32


def snare(vel=1.0):
    n = int(SR * 0.22)
    t = tt(n)
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.04)
    nz = bp(noise(n), 1500, 7000) * np.exp(-t / 0.07)
    return (tone * 0.4 + nz * 0.8) * vel * 0.5


def bass_note(m, dur, vel=1.0):
    n = int(SR * dur)
    t = tt(n)
    f = mtof(m)
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t + 0.3) + 0.12 * saw_add(f, n, 1200)
    s = lp(s, 520) * adsr(n, 0.004, 0.12, 0.75, 0.05)
    return np.tanh(1.3 * s) * vel * 0.34


def pad_chord(notes, dur, bright=1800, vel=1.0):
    n = int(SR * dur)
    out = np.zeros((2, n))
    for i, m in enumerate(notes):
        for v, det in enumerate((-9, -3, 3, 9)):
            s = saw_add(mtof(m), n, 5000, det)
            out += pan_st(s, -0.6 + 1.2 * (v / 3)) * (0.9 if i else 1.0)
    out = lp(out, bright, 2)
    e = adsr(n, 0.35, 1.0, 0.85, 0.6)
    return out * e * vel * 0.075


def pluck(m, vel=1.0, dur=0.42):
    n = int(SR * dur)
    t = tt(n)
    f = mtof(m)
    s = np.zeros(n)
    for k in range(1, 14):
        if k * f > 12000:
            break
        s += np.sin(2 * np.pi * k * f * t) / k * np.exp(-t * (5 + 3.2 * k))
    return s * vel * 0.46


def bell(m, vel=1.0, dur=1.6, ratio=3.5, idx=2.2):
    n = int(SR * dur)
    t = tt(n)
    fc = mtof(m)
    I = idx * np.exp(-t / 0.35)
    s = np.sin(2 * np.pi * fc * t + I * np.sin(2 * np.pi * fc * ratio * t))
    s += 0.25 * np.sin(2 * np.pi * fc * 2.01 * t) * np.exp(-t / 0.5)
    return s * np.exp(-t / (dur / 4)) * vel * 0.28


def sub_hit(f0=62, f1=34, dur=1.6, vel=1.0):
    n = int(SR * dur)
    t = tt(n)
    f = f1 + (f0 - f1) * np.exp(-t / 0.18)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.tanh(1.5 * np.sin(ph) * np.exp(-t / (dur / 3.5))) * vel * 0.8


# ───────────────────────── 音效 ─────────────────────────
def sfx_click(vel=1.0):
    n = int(SR * 0.05)
    t = tt(n)
    s = np.sin(2 * np.pi * 3400 * t) * np.exp(-t / 0.0022) * 0.5
    s += hp(noise(n), 3000) * np.exp(-t / 0.0014) * 0.55
    s += np.sin(2 * np.pi * 1100 * t) * np.exp(-t / 0.006) * 0.3
    return s * vel


def sfx_key(vel=1.0):
    n = int(SR * 0.16)
    t = tt(n)
    s = lp(noise(n), 3800) * np.exp(-t / 0.011) * 0.8
    s += np.sin(2 * np.pi * 150 * t) * np.exp(-t / 0.03) * 0.9
    rel = (t >= 0.07) * lp(noise(n), 5000) * np.exp(-np.maximum(0, t - 0.07) / 0.006) * 0.35
    return np.tanh((s + rel) * 1.4) * vel * 0.8


def sfx_tick(vel=1.0):
    n = int(SR * 0.03)
    t = tt(n)
    f = RNG.uniform(1700, 2600)
    s = hp(noise(n), 2500) * np.exp(-t / 0.0035) * 0.6 + np.sin(2 * np.pi * f * t) * np.exp(-t / 0.004) * 0.25
    return s * vel * RNG.uniform(0.7, 1.0)


def sfx_pop(vel=1.0, f0=420, f1=980, dur=0.12):
    n = int(SR * dur)
    t = tt(n)
    f = f0 + (f1 - f0) * (1 - np.exp(-t / 0.02))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.035)
    return s * vel * 0.45


def sfx_thud(vel=1.0):
    n = int(SR * 0.22)
    t = tt(n)
    f = 60 + 70 * np.exp(-t / 0.02)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.07)
    s += lp(noise(n), 900) * np.exp(-t / 0.015) * 0.4
    return s * vel * 0.8


def sfx_whoosh(dur=0.5, f0=300, f1=3500, vel=1.0, peak=0.6, pan0=-0.6, pan1=0.6):
    n = int(SR * dur)
    t = tt(n) / dur
    x = sweep_bp(noise(n), f0, f1, q=1.4)
    e = np.where(t < peak, (t / peak) ** 2, ((1 - t) / (1 - peak)) ** 1.5)
    x = x * e
    pans = pan0 + (pan1 - pan0) * t
    a = (pans + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)]) * vel * 1.1


def sfx_riser(dur=1.0, vel=1.0):
    n = int(SR * dur)
    t = tt(n) / dur
    x = sweep_bp(noise(n), 350, 7000, q=2.0) * t ** 2.2
    f = 180 + 900 * t ** 2
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * t ** 2 * 0.15
    return (x + tone) * vel * 0.9


def sfx_impact(vel=1.0, dur=2.2):
    n = int(SR * dur)
    t = tt(n)
    s = sub_hit(70, 32, dur, 1.0)
    s += lp(noise(n), 2200) * np.exp(-t / 0.09) * 0.6
    s += hp(noise(n), 5000) * np.exp(-t / 0.4) * 0.12
    return s * vel


def sfx_woomp(vel=1.0, dur=0.6):
    n = int(SR * dur)
    t = tt(n) / dur
    x = sweep_bp(noise(n), 1600, 160, q=1.0) * np.sin(np.pi * np.clip(t * 1.1, 0, 1)) ** 2
    f = 110 - 70 * t
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t) * 0.5
    return (x * 1.2 + s) * vel


def sfx_swell(vel=1.0, dur=0.7, bright=True):
    n = int(SR * dur)
    t = tt(n) / dur
    x = sweep_bp(noise(n), 800, 9000 if bright else 2500, q=1.6) * (t ** 1.6) * np.clip((1 - t) * 6, 0, 1)
    return x * vel


def sfx_chime(notes, vel=1.0, gap=0.045):
    total = int(SR * (2.2 + gap * len(notes)))
    out = np.zeros(total)
    for i, m in enumerate(notes):
        b = bell(m, 1.0, 1.8, 3.01, 1.2)
        i0 = int(i * gap * SR)
        out[i0:i0 + len(b)] += b * (0.9 ** i)
    return out * vel


def sfx_scribble(dur=0.45, vel=1.0):
    n = int(SR * dur)
    t = tt(n)
    am = 0.5 + 0.5 * np.sin(2 * np.pi * 11 * t + 2 * np.sin(2 * np.pi * 3 * t))
    x = bp(noise(n), 1800, 5200) * am * np.sin(np.pi * t / dur) ** 0.5
    return x * vel * 0.35


def sfx_ping(vel=1.0):
    n = int(SR * 1.4)
    t = tt(n)
    s = np.sin(2 * np.pi * 1320 * t) * np.exp(-t / 0.35) * 0.4 + np.sin(2 * np.pi * 660 * t) * np.exp(-t / 0.5) * 0.3
    return s * vel


def sfx_reverse(dur=0.6, vel=1.0):
    x = sfx_swell(1.0, dur, True)
    return x * vel


# ───────────────────────── 编曲 ─────────────────────────
music = np.zeros((2, N))
drums = np.zeros((2, N))
plk = np.zeros((2, N))
sfx = np.zeros((2, N))

CH = [  # (pad, bass root, arp tones)
    ([58, 62, 65, 69, 72], 34, [70, 74, 77, 81]),  # B♭maj9
    ([60, 64, 67, 69, 74], 36, [72, 76, 79, 81]),  # C6/9
    ([57, 60, 64, 67, 71], 33, [69, 72, 76, 79]),  # Am9
    ([62, 65, 69, 72, 76], 38, [74, 77, 81, 84]),  # Dm9
]
FINAL = ([53, 60, 64, 67, 69, 72], 29)  # Fmaj9 落版和弦


def chord_at(bar):
    return CH[bar % 4]


def in_any(t, ranges):
    return any(a <= t < b for a, b in ranges)


GROOVE = [(2.5, 14.0), (16.0, 46.0), (50.0, 56.9)]
SOFT = [(32.0, 35.7)]  # 关系图暗场：鼓减弱
KICKS = []

for b in range(30):
    t0 = b * BAR
    pad, root, arp = chord_at(b)
    # 铺底
    if t0 < 56.9 and not (46.0 <= t0 < 50.0):
        bright = 900 if t0 < 2 else (1300 if t0 < 6 else 2200)
        if 14.0 <= t0 < 16.0:
            bright = 1100
        add(music, pad_chord(pad, BAR + 0.7, bright, 1.0 if t0 >= 2 else 0.8), t0)
    # 贝斯 + 鼓
    for k in range(8):
        tb = t0 + k * BEAT / 2
        if in_any(tb, GROOVE):
            if k % 2 == 0:
                v = 0.6 if in_any(tb, SOFT) else 1.0
                add(drums, kick(v), tb)
                KICKS.append(tb)
            add(music, bass_note(root + (12 if k % 4 == 3 else 0), BEAT / 2 - 0.02, 0.9 if k % 2 == 0 else 0.7), tb)
            # 开镲（反拍）
            if k % 2 == 1 and not in_any(tb, SOFT):
                add(drums, hat(0.8, True), tb, pan=0.15)
            # 拍手 2、4 拍
            if k in (2, 6) and tb >= 6.0 and not in_any(tb, SOFT):
                add(drums, clap(0.95), tb, pan=-0.05)
        # 十六分闭镲
        for j in range(2):
            th = tb + j * BEAT / 4
            if (1.0 <= th < 14.0 or 16.0 <= th < 46.0 or 50.0 <= th < 56.9) and not in_any(th, SOFT):
                add(drums, hat(0.32 if j else 0.45), th, pan=0.35 if j else -0.25)
    # 琶音拨弦（十六分）
    for s16 in range(16):
        ts = t0 + s16 * BEAT / 4
        if (6.0 <= ts < 46.0 or 50.0 <= ts < 56.9) and not (32.0 <= ts < 35.5):
            seq = [0, 1, 2, 3, 2, 1, 3, 2]
            m = arp[seq[s16 % 8]] + (12 if s16 in (6, 14) else 0)
            v = 0.55 if s16 % 4 == 0 else 0.38
            if 14.0 <= ts < 16.0:
                v *= 0.6
            add(plk, pluck(m, v), ts, pan=(-0.45 if s16 % 2 else 0.45))

# 旋律铃声（整理 / 创造段）
MOTIF = [(0, 81), (0.75, 79), (1.0, 77), (1.5, 76), (2.0, 77), (3.0, 72)]
for start in (16.0, 24.0, 36.0, 50.0):
    for off, m in MOTIF:
        add(music, bell(m, 0.55, 1.6), start + off, pan=0.2)
# 结尾和弦
add(music, pad_chord(FINAL[0], 4.0, 2600, 1.25), 56.9)
add(music, bass_note(FINAL[1], 2.6, 0.9), 56.9)
add(music, sfx_chime([77, 81, 84, 88], 0.7, 0.07), 56.95, pan=0.1)

# 小鼓滚奏 + 镲
for i in range(16):
    tr = 15.0 + 1.0 * (1 - (1 - i / 16) ** 1.4)
    add(drums, snare(0.25 + 0.75 * i / 16), tr, pan=0.05)
for tc in (6.0, 16.0, 36.0, 50.0):
    add(drums, crash(0.9), tc, pan=0.2)
for i in range(8):
    add(drums, snare(0.35 + 0.08 * i), 55.9 + i * BEAT / 4)

# 侧链压缩
gain = np.ones(N)
t_all = tt(N)
for kt in KICKS:
    i0 = int(kt * SR)
    seg = t_all[: min(N - i0, int(0.4 * SR))]
    gain[i0:i0 + len(seg)] = np.minimum(gain[i0:i0 + len(seg)], 1 - 0.5 * np.exp(-seg / 0.11))
music *= gain
plk *= gain

# 拨弦乒乓延迟
plk = ping_pong(plk, 3 * BEAT / 4, 0.38, 0.32)

# 关系图段：音乐低通 → 36s 打开
music_bus = music + plk


def tv_lowpass(x, cut_fn, block=512):
    y = np.zeros_like(x)
    zi = None
    for b in range(0, x.shape[1], block):
        tb = b / SR
        fc = cut_fn(tb)
        if fc >= 18000:
            seg = x[:, b:b + block]
            y[:, b:b + block] = seg
            zi = None
            continue
        sos = signal.butter(2, fc, btype='low', fs=SR, output='sos')
        if zi is None:
            zi = np.zeros((sos.shape[0], 2, 2))
        for c in range(2):
            y[c, b:b + block], zi[:, c, :] = signal.sosfilt(sos, x[c, b:b + block], zi=zi[:, c, :])
    return y


def cutoff(t):
    if t < 0.0:
        return 20000
    if t < 6.0:  # 开场：滤波逐渐打开
        return 900 * (16000 / 900) ** (t / 6.0)
    if 31.8 <= t < 32.2:
        return 20000 * (850 / 20000) ** ((t - 31.8) / 0.4)
    if 32.2 <= t < 35.4:
        return 850
    if 35.4 <= t < 36.0:
        return 850 * (20000 / 850) ** ((t - 35.4) / 0.6)
    if 46.0 <= t < 50.0:
        return 700
    return 20000


music_bus = tv_lowpass(music_bus, cutoff)
music_bus += drums
# 黑场：只留低频心跳
for t_ in (46.0, 47.0, 48.0, 49.0):
    add(music_bus, kick(0.55, 0.6), t_)
add(music_bus, pad_chord([50, 57, 62, 65], 4.2, 600, 1.4), 46.0)

IR_M = make_ir(2.2, 6500, 11)
music_bus = reverb(music_bus, IR_M, 0.22)

# ───────────────────────── 音效时间表（与画面镜头时间同步） ─────────────────────────
S = {1: 0, 2: 6, 3: 10, 4: 14, 5: 16, 6: 22, 7: 28, 8: 32, 9: 36, 10: 40, 11: 46, 12: 50}


def g(scene, local):
    return S[scene] + local


# 01 开场
add(sfx, sfx_pop(0.5, 900, 1500, 0.1), g(1, 0.05))
add(sfx, sfx_pop(0.8, 300, 700, 0.16), g(1, 0.28))
for i, d in enumerate((0.41, 0.52, 0.58)):
    add(sfx, sfx_pop(0.35, 700 + 120 * i, 1300 + 120 * i, 0.08), g(1, d), pan=-0.2 + 0.2 * i)
add(sfx, sfx_chime([88, 91, 96], 0.45, 0.05), g(1, 0.66), pan=0.2)
add(sfx, sfx_whoosh(0.5, 400, 2200, 0.35, 0.7, -0.3, 0.4), g(1, 0.72))
add(sfx, sfx_swell(0.7, 0.32), g(1, 1.1))
add(sfx, sfx_whoosh(0.55, 2500, 300, 0.9, 0.35, 0.8, -0.8), g(1, 1.36))
add(sfx, sfx_thud(0.7), g(1, 1.72))
add(sfx, sfx_whoosh(0.4, 600, 3200, 0.85, 0.75, 0.6, -0.9), g(1, 2.1))
for i in range(6):
    add(sfx, sfx_pop(0.28, 380 + 40 * i, 820 + 40 * i, 0.1), g(1, 2.47 + i * 0.045), pan=-0.6 + 0.24 * i)
for c in (3.5, 4.5, 5.5):
    add(sfx, sfx_click(0.9), g(1, c))
    add(sfx, sfx_woomp(0.55 if c < 5.5 else 0.4, 0.55), g(1, c + 0.02))
    if c < 5.5:
        for i in range(6):
            add(sfx, sfx_pop(0.2, 420 + 30 * i, 900, 0.09), g(1, c + 0.1 + i * 0.045), pan=-0.5 + 0.2 * i)
add(sfx, sfx_riser(0.5, 0.5), g(1, 5.55))

# 02 便利贴
add(sfx, sfx_thud(0.55), g(2, 0.0))
add(sfx, sfx_thud(0.5), g(2, 0.08))
add(sfx, sfx_key(1.0), g(2, 0.48))
add(sfx, sfx_pop(0.75, 300, 900, 0.18), g(2, 0.62))
for i in range(1, 21):
    add(sfx, sfx_tick(0.5), g(2, 1.02 + i / 15), pan=0.15)
for i in range(6):
    add(sfx, sfx_pop(0.3, 360 + 30 * i, 760, 0.1), g(2, 1.15 + i * 0.07), pan=-0.4 + 0.16 * i)
add(sfx, sfx_click(0.55), g(2, 2.55))
add(sfx, sfx_thud(0.45), g(2, 3.2))
add(sfx, sfx_whoosh(0.45, 300, 3200, 1.0, 0.65, 0.8, -0.8), g(2, 3.62))

# 03 离线语音
add(sfx, sfx_swell(0.35, 0.4, False), g(3, -0.1))
add(sfx, sfx_pop(0.6, 250, 600, 0.2), g(3, 0.4))
for a, b_, n_ in ((0.45, 0.92, 5), (0.92, 1.32, 5), (1.48, 2.06, 5), (2.06, 2.38, 4), (2.92, 3.62, 12)):
    for i in range(n_):
        add(sfx, sfx_tick(0.22), g(3, a + (b_ - a) * i / n_), pan=0.1)
add(sfx, sfx_chime([84, 88], 0.55, 0.06), g(3, 2.58), pan=0.25)
add(sfx, sfx_whoosh(0.4, 3000, 500, 0.6, 0.4, -0.2, 0.2), g(3, 3.68))

# 04 承接大字
add(sfx, sfx_thud(0.85), g(4, 0.05))
add(sfx, sfx_thud(0.85), g(4, 0.62))
add(sfx, sfx_riser(0.6, 0.55), g(4, 1.42))
add(sfx, sfx_whoosh(0.45, 400, 4500, 0.8, 0.8, 0, 0), g(4, 1.6))

# 05 我的文档
for i in range(5):
    add(sfx, sfx_whoosh(0.38, 500, 2600, 0.38, 0.6, -0.8, 0.3), g(5, 0.15 + i * 0.07))
for i in range(8):
    add(sfx, sfx_pop(0.22, 400 + 25 * i, 850, 0.09), g(5, 0.62 + i * 0.03), pan=-0.6 + 0.17 * i)
add(sfx, sfx_click(0.9), g(5, 2.0))
add(sfx, sfx_chime([79, 83, 86, 91], 0.4, 0.035), g(5, 2.02), pan=0.3)
add(sfx, sfx_swell(0.35, 0.5), g(5, 2.0))
for i in range(14):
    add(sfx, sfx_tick(0.3), g(5, 2.42 + i * 0.03), pan=-0.5 + i * 0.07)
add(sfx, sfx_click(0.9), g(5, 3.2))
add(sfx, sfx_pop(0.4, 500, 1100, 0.1), g(5, 3.82))
add(sfx, sfx_key(0.9), g(5, 3.96))
add(sfx, sfx_pop(0.5, 350, 800, 0.15), g(5, 4.0))
for i in (1, 2):
    add(sfx, sfx_tick(0.6), g(5, 4.18 + i / 9))
for i in range(5):
    add(sfx, sfx_tick(0.28), g(5, 4.4 + i * 0.05))
add(sfx, sfx_key(0.9), g(5, 5.43))
add(sfx, sfx_whoosh(0.5, 400, 5000, 0.8, 0.85, 0, 0), g(5, 5.52))

# 06 大纲 ⇄ 导图
add(sfx, sfx_swell(0.3, 0.4), g(6, -0.1))
items = [(0.12, 6), (0.36, 6), (0.58, 9), (0.8, 6), (1.02, 11), (1.24, 10), (1.46, 6), (1.66, 9)]
for st, n_ in items:
    for i in range(1, n_ + 1):
        add(sfx, sfx_tick(0.25), g(6, st + i / 34), pan=0.2)
add(sfx, sfx_whoosh(0.4, 2500, 600, 0.4, 0.4, 0.4, -0.4), g(6, 1.92))
add(sfx, sfx_click(0.9), g(6, 2.45))
add(sfx, sfx_whoosh(0.4, 500, 2500, 0.45, 0.6, -0.3, 0.6), g(6, 2.5))
for i in range(9):
    add(sfx, sfx_pop(0.22, 450 + 30 * i, 950, 0.09), g(6, 2.57 + i * 0.05), pan=0.1 + i * 0.07)
for i in range(1, 8):
    add(sfx, sfx_tick(0.45), g(6, 3.5 + i / 16), pan=-0.2)
add(sfx, sfx_chime([81, 86], 0.5, 0.06), g(6, 3.62), pan=0.3)
add(sfx, sfx_click(0.9), g(6, 4.45))
add(sfx, sfx_whoosh(0.45, 500, 2800, 0.45, 0.6, -0.5, 0.5), g(6, 4.5))
add(sfx, sfx_riser(0.5, 0.45), g(6, 5.3))
add(sfx, sfx_whoosh(0.45, 400, 5000, 0.8, 0.8, 0, 0), g(6, 5.52))

# 07 看板排期
add(sfx, sfx_swell(0.3, 0.5), g(7, -0.1))
add(sfx, sfx_click(0.6), g(7, 1.0))
add(sfx, sfx_whoosh(0.6, 600, 1800, 0.25, 0.5, -0.4, 0.2), g(7, 1.08))
add(sfx, sfx_thud(0.6), g(7, 1.75))
add(sfx, sfx_pop(0.35, 700, 1300, 0.1), g(7, 1.85))
add(sfx, sfx_whoosh(0.7, 300, 1800, 0.55, 0.5, 0, 0), g(7, 2.05))
for i in range(5):
    add(sfx, sfx_pop(0.25, 300 + 60 * i, 700 + 80 * i, 0.12), g(7, 2.4 + i * 0.07), pan=-0.4 + 0.2 * i)
add(sfx, sfx_click(0.7), g(7, 3.05))
add(sfx, sfx_pop(0.3, 600, 1000, 0.08), g(7, 3.08))
add(sfx, sfx_click(0.8), g(7, 3.42))
add(sfx, sfx_pop(0.6, 400, 1000, 0.15), g(7, 3.47))

# 08 关系图
add(sfx, sfx_woomp(0.8, 0.7), g(8, -0.3))
for i in range(21):
    add(sfx, sfx_pop(0.12, 900 + 40 * (i % 7), 1600, 0.07), g(8, 0.2 + i * 0.05), pan=-0.7 + (i % 8) * 0.2)
add(sfx, sfx_click(0.8), g(8, 1.95))
add(sfx, sfx_ping(0.55), g(8, 1.96), pan=0.15)
add(sfx, sfx_whoosh(0.4, 800, 2400, 0.35, 0.6, 0.8, 0.3), g(8, 2.05))

# 09 画板 · 主题
add(sfx, sfx_whoosh(0.5, 250, 2000, 0.8, 0.55, 0, 0), g(9, -0.34))
for i in range(8):
    add(sfx, sfx_pop(0.3, 380 + 40 * i, 900, 0.1), g(9, 0.02 + i * 0.05), pan=-0.3 + 0.1 * i)
add(sfx, sfx_scribble(0.45, 0.8), g(9, 0.45), pan=0.2)
add(sfx, sfx_scribble(0.4, 0.6), g(9, 0.62), pan=0.4)
for lt in (0.95, 1.5):
    add(sfx, sfx_whoosh(0.35, 800, 3000, 0.4, 0.5, -0.4, 0.4), g(9, lt - 0.05))
    for i in range(8):
        add(sfx, sfx_tick(0.25), g(9, lt + i * 0.025))
add(sfx, sfx_whoosh(0.5, 3000, 500, 0.5, 0.4, 0.3, -0.3), g(9, 1.95))
for i, c in enumerate((2.35, 2.75, 3.1)):
    add(sfx, sfx_click(0.75), g(9, c))
    add(sfx, bell(76 + [0, 4, 7][i], 0.5, 1.0, 2.0, 1.0), g(9, c + 0.01), pan=0.3)
add(sfx, sfx_click(0.85), g(9, 3.45))
add(sfx, sfx_woomp(0.7, 0.6), g(9, 3.47))

# 10 AI 助手
add(sfx, sfx_thud(0.55), g(10, 0.0))
add(sfx, sfx_thud(0.5), g(10, 0.08))
add(sfx, sfx_key(1.0), g(10, 0.48))
add(sfx, sfx_whoosh(0.5, 300, 2600, 0.6, 0.6, -0.5, 0.5), g(10, 0.78))
add(sfx, sfx_swell(0.6, 0.6, True), g(10, 0.75))
for i in range(1, 22):
    add(sfx, sfx_tick(0.45), g(10, 1.3 + i / 19), pan=0.1)
for i in range(5):
    add(sfx, sfx_tick(0.35), g(10, 2.05 + i * 0.09), pan=0.5)
add(sfx, sfx_click(0.9), g(10, 2.62))
add(sfx, sfx_whoosh(0.5, 500, 4500, 0.55, 0.6, 0, 0), g(10, 2.64))
for i, st in enumerate((3.0, 3.35, 3.7, 4.05)):
    add(sfx, bell([84, 88, 91, 96][i], 0.55, 0.9, 2.0, 0.8), g(10, st + 0.32), pan=0.2)
add(sfx, sfx_chime([84, 88, 91, 96, 100], 0.6, 0.05), g(10, 4.45), pan=0.15)
add(sfx, sfx_whoosh(0.4, 600, 2600, 0.45, 0.5, 0.3, -0.8), g(10, 4.58))
add(sfx, sfx_whoosh(0.4, 600, 2600, 0.45, 0.5, -0.3, 0.8), g(10, 4.68))
add(sfx, sfx_whoosh(0.4, 3500, 300, 0.7, 0.75, 0, 0), g(10, 5.62))

# 11 纯本地
add(sfx, sfx_impact(0.55, 1.6), g(11, 0.05))
add(sfx, sfx_impact(0.5, 1.6), g(11, 1.18))
for st in (2.45, 2.95, 3.45):
    add(sfx, sfx_impact(0.95, 1.8), g(11, st))
    add(sfx, sfx_key(0.6), g(11, st))
add(sfx, sfx_riser(0.75, 0.7), g(11, 3.3))

# 12 架构 → Logo
add(sfx, sfx_swell(0.6, 0.3, True), g(12, -0.3))
for st in (0.05, 1.1, 2.15):
    add(sfx, sfx_thud(0.8), g(12, st))
add(sfx, sfx_swell(0.6, 0.35, True), g(12, 2.95))
add(sfx, sfx_pop(0.7, 900, 1600, 0.1), g(12, 3.22))
add(sfx, sfx_pop(0.9, 260, 620, 0.2), g(12, 3.32))
add(sfx, sub_hit(80, 40, 0.8, 0.5), g(12, 3.32))
for i in range(8):
    add(sfx, sfx_whoosh(0.3, 700, 2600, 0.3, 0.5, 0, (-0.8 if i % 2 else 0.8)), g(12, 3.5 + i * 0.045))
add(sfx, sfx_riser(1.3, 0.75), g(12, 5.6))
for i in range(8):
    add(sfx, sfx_tick(0.55), g(12, 5.6 + i * 0.05 + 0.74), pan=-0.3 + 0.08 * i)
add(sfx, sfx_impact(1.0, 2.6), g(12, 6.9))
add(sfx, sfx_whoosh(0.45, 600, 2200, 0.35, 0.5, -0.4, 0.4), g(12, 7.12))
for i in range(3):
    add(sfx, sfx_pop(0.3, 500 + 80 * i, 1000 + 80 * i, 0.1), g(12, 7.95 + i * 0.06), pan=-0.3 + 0.3 * i)
add(sfx, sfx_chime([93, 96, 100], 0.4, 0.05), g(12, 8.4), pan=-0.2)

IR_S = make_ir(1.3, 7000, 23)
sfx = reverb(sfx, IR_S, 0.14)

# ───────────────────────── 混音 · 母带 ─────────────────────────
music_bus = hp(music_bus, 32)
music_bus *= 0.42
sfx *= 0.95

# 全局淡入淡出
fade = np.ones(N)
fade[: int(0.03 * SR)] = np.linspace(0, 1, int(0.03 * SR))
end_i = int(DUR * SR)
fade_len = int(1.6 * SR)
fade[end_i - fade_len:end_i] = np.linspace(1, 0, fade_len) ** 1.5
fade[end_i:] = 0
music_bus *= fade
sfx *= fade

mix = music_bus + sfx


def smooth_env(x, att, rel):
    # 先降采样再做包络跟随（速度考虑）
    step = 32
    xs = x[::step]
    ys = np.zeros_like(xs)
    a = np.exp(-step / (att * SR))
    r = np.exp(-step / (rel * SR))
    prev = 0.0
    for i, v in enumerate(xs):
        c = a if v > prev else r
        prev = c * prev + (1 - c) * v
        ys[i] = prev
    y = np.interp(np.arange(len(x)), np.arange(len(xs)) * step, ys)
    return y


# 轻度总线压缩
level = np.sqrt(smooth_env((mix ** 2).mean(axis=0), 0.01, 0.15)) + 1e-9
thr = 10 ** (-17 / 20)
gr = np.where(level > thr, (level / thr) ** (1 / 2.0 - 1), 1.0)
# 限制器（峰值 -1 dBFS）
ceil = 10 ** (-1.0 / 20)
peak = np.abs(mix).max(axis=0) * gr
look = int(0.004 * SR)
peak_ahead = maximum_filter1d(peak, size=look, origin=-(look // 2) + 1)
lim = np.minimum(1.0, ceil / np.maximum(peak_ahead, 1e-9))
lim = 1 - smooth_env(1 - lim, 0.001, 0.08)
total_gain = gr * lim

# 响度：BS.1770 K 加权，目标 -14 LUFS（门限积分）
def kweight(x):
    b1 = [1.53512485958697, -2.69169618940638, 1.19839281085285]
    a1 = [1, -1.69065929318241, 0.73248077421585]
    b2 = [1.0, -2.0, 1.0]
    a2 = [1, -1.99004745483398, 0.99007225036621]
    return signal.lfilter(b2, a2, signal.lfilter(b1, a1, x, axis=-1), axis=-1)


def lufs(x):
    k = kweight(x)
    blk, hop = int(0.4 * SR), int(0.1 * SR)
    ms = np.array([(k[:, i:i + blk] ** 2).mean(axis=1).sum() for i in range(0, k.shape[1] - blk, hop)])
    l = -0.691 + 10 * np.log10(ms + 1e-12)
    g1 = ms[l > -70]
    rel = -0.691 + 10 * np.log10(g1.mean()) - 10
    return -0.691 + 10 * np.log10(ms[(l > -70) & (l > rel)].mean())


mix_l = (mix * total_gain)[:, :end_i]
make_up = 10 ** ((-14.0 - lufs(mix_l)) / 20)
total_gain = total_gain * make_up
# 再限一次峰值
peak2 = np.abs(mix * total_gain).max(axis=0)
peak2_ahead = maximum_filter1d(peak2, size=look, origin=-(look // 2) + 1)
lim2 = np.minimum(1.0, ceil / np.maximum(peak2_ahead, 1e-9))
lim2 = 1 - smooth_env(1 - lim2, 0.001, 0.06)
total_gain *= lim2

bgm_out = (music_bus * total_gain)[:, :end_i]
sfx_out = (sfx * total_gain)[:, :end_i]
mix_out = bgm_out + sfx_out
mx = np.abs(mix_out).max()
if mx > ceil:
    bgm_out *= ceil / mx
    sfx_out *= ceil / mx
    mix_out *= ceil / mx


def write(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    wavfile.write(path, SR, (np.clip(x.T, -1, 1) * 32767).astype(np.int16))


write(os.path.join(ROOT, 'public/audio/bgm.wav'), bgm_out)
write(os.path.join(ROOT, 'public/audio/sfx.wav'), sfx_out)
write(os.path.join(ROOT, 'out/audio/mix_preview.wav'), mix_out)
print(f'done · peak {20*np.log10(np.abs(mix_out).max()):.2f} dBFS · {lufs(mix_out):.1f} LUFS (bgm {lufs(bgm_out):.1f} / sfx {lufs(sfx_out):.1f})')
