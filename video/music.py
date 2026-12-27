"""Writes the film's soundtrack from scratch: python3 music.py out.wav

A trailer score made entirely from simple waves, so there is no licence to clear.
The times match timing.js: 100 beats a minute, 24.5 bars.
"""
import sys
import wave

import numpy as np

SR = 48000
BAR = 2.4
BEAT = BAR / 4
TOTAL = 24.5 * BAR
N = int(TOTAL * SR)
rng = np.random.default_rng(4)
# Hits stay on top; everything in `bed` ducks out of their way.
hits, bed, wet = (np.zeros((N + SR * 9, 2)) for _ in range(3))

GEAR, PLAN, BUILD, START, SERVICES, GLOBE, FALL, BOOM = (BAR * b for b in (2, 3.5, 5, 8, 9, 15, 19.5, 20.5))


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def span(seconds):
    return np.arange(int(seconds * SR)) / SR


def band(x, low=None, high=None, order=2):
    """Keeps the part of a sound between two pitches, with gentle edges."""
    f = np.fft.rfftfreq(len(x), 1 / SR)
    shape = np.ones_like(f)
    if high:
        shape /= np.sqrt(1 + (f / high) ** (2 * order))
    if low:
        shape /= np.sqrt(1 + (low / np.maximum(f, 1e-3)) ** (2 * order))
    return np.fft.irfft(np.fft.rfft(x) * shape, len(x))


def put(sound, at, gain=1.0, pan=0.0, send=0.3, to=None):
    to = bed if to is None else to
    i = int(at * SR)
    if i < 0:
        sound, i = sound[-i:], 0
    sound = sound[: len(to) - i]
    if sound.ndim == 1:
        sound = sound[:, None] * [np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]
    to[i : i + len(sound)] += sound * gain
    wet[i : i + len(sound)] += sound * gain * send


def noise(seconds):
    return rng.normal(0, 1, int(seconds * SR))


def rise(t, power=2.0):
    return (t / t[-1]) ** power


# ---------------------------------------------------------------- instruments


def boom(size=1.0, length=3.2):
    """A deep drum that falls in pitch, with a crack on top."""
    t = span(length)
    pitch = 33 + 90 * np.exp(-t * 16) + 40 * np.exp(-t * 70)
    body = np.sin(2 * np.pi * np.cumsum(pitch) / SR) * np.exp(-t * (2.2 / size))
    skin = band(noise(length), 60, 420) * np.exp(-t * 13)
    crack = band(noise(length), 900, 6000) * np.exp(-t * 46)
    return np.tanh((body * 1.5 + skin * 0.5 + crack * 0.35) * 1.6)


def taiko(note=43, length=0.9):
    t = span(length)
    pitch = hz(note) * (1 + 0.9 * np.exp(-t * 34))
    return np.tanh((np.sin(2 * np.pi * np.cumsum(pitch) / SR) * np.exp(-t * 7) + band(noise(length), 200, 2400) * np.exp(-t * 40) * 0.5) * 1.8)


def braam(notes, length, bright=1500):
    """The big brass-like chord of film trailers."""
    t = span(length)
    out = np.zeros((len(t), 2))
    for note in notes:
        for side in (0, 1):
            for cents in (-11, -4, 5, 12):
                f = hz(note + (cents + side * 3) / 100)
                out[:, side] += 2 * ((t * f + rng.random()) % 1) - 1
    out /= len(notes) * 3
    shape = np.minimum(t / 0.05, 1) * np.exp(-t * 2.2 / length) * np.clip((length - t) / 0.4, 0, 1)
    for side in (0, 1):
        dark = band(out[:, side], 28, 260)
        light = band(out[:, side], 60, bright)
        out[:, side] = np.tanh((dark * 1.2 + light * np.exp(-t * 1.5)[: len(t)]) * 1.7) * shape
    return out


def strings(notes, length, attack=1.2, release=1.2, bright=1800):
    t = span(length)
    out = np.zeros((len(t), 2))
    for note in notes:
        for side in (0, 1):
            for _ in range(4):
                drift = 1 + 0.0035 * np.sin(2 * np.pi * rng.uniform(0.15, 5) * t + rng.uniform(0, 6)) * 0.6
                f = hz(note + rng.uniform(-0.09, 0.09)) * drift
                out[:, side] += 2 * ((np.cumsum(f) / SR + rng.random()) % 1) - 1
    env = np.clip(t / attack, 0, 1) ** 1.5 * np.clip((length - t) / release, 0, 1)
    return np.stack([band(out[:, s], 90, bright) for s in (0, 1)], 1) * env[:, None] / (len(notes) * 4)


def pluck(note, bright, length=0.42):
    """One tick of the running pulse."""
    t = span(length)
    f = hz(note)
    out = np.zeros_like(t)
    for k in range(1, 24):
        out += np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (6 + k * 26 / bright))
    return out * np.minimum(t / 0.002, 1) * np.clip((length - t) / 0.05, 0, 1)


def bell(note, length=4.0):
    t = span(length)
    return sum(np.sin(2 * np.pi * hz(note) * r * t) * a * np.exp(-t * d) for r, a, d in ((1, 1, 1.1), (2.01, 0.4, 2), (3.98, 0.2, 4), (6.7, 0.07, 8)))


def clank(pitch=1.0, length=1.3):
    """Heavy glass and metal meeting."""
    t = span(length)
    out = sum(np.sin(2 * np.pi * f * pitch * t + p) * np.exp(-t * d) for f, p, d in ((317, 0, 9), (741, 1, 11), (1213, 2, 13), (1987, 3, 17), (3271, 4, 23), (4873, 5, 30)))
    return out / 4 + band(noise(length), 1800, 9000) * np.exp(-t * 55) * 0.7


def sweep(length, low, high, power=2.2):
    """Air rushing past, opening from dark to bright."""
    t = span(length)
    layers = np.geomspace(low, high, 7)
    out = np.zeros((len(t), 2))
    k = rise(t, 1.3) * 6
    for i, centre in enumerate(layers):
        near = np.exp(-((k - i) ** 2) / 1.2)[:, None]
        out += np.stack([band(noise(length)[: len(t)], centre * 0.7, centre * 1.5) for _ in (0, 1)], 1) * near * 1.6
    return out * (rise(t, power) * np.clip((length - t) / 0.02, 0, 1))[:, None]


def swoosh(length=0.7):
    t = span(length)
    k = np.sin(np.pi * np.clip(t / length, 0, 1)) ** 3
    return np.stack([band(noise(length), 500, 5200), band(noise(length), 500, 5200)], 1) * (k * np.array([1 - t / length, t / length]))[:, :].T


def riser(length, low, high):
    """A tone that climbs and tightens."""
    t = span(length)
    k = rise(t, 1.6)
    f = hz(low) * (hz(high) / hz(low)) ** k
    phase = np.cumsum(f) / SR
    tone = sum(2 * ((phase * d + rng.random()) % 1) - 1 for d in (0.995, 1.0, 1.006, 2.003)) / 4
    trem = 0.6 + 0.4 * np.sin(2 * np.pi * np.cumsum(4 + 16 * k) / SR)
    return band(tone, 200, 3200) * k**1.5 * trem * np.clip((length - t) / 0.015, 0, 1)


# ---------------------------------------------------------------- the score

ducks = []


def strike(at, gain, size=1.0, length=3.2, send=0.35):
    put(boom(size, length), at, gain, 0, send, hits)
    ducks.append((at, min(1, gain)))


# One light in the dark: a low note, a heartbeat, a few far bells.
put(strings((26, 38), GEAR + 3.5, 2.2, 3, 320), 0, 1.0, send=0.4)
strike(0.32, 0.42, 1.2)
for i, (at, n) in enumerate(((0.32, 86), (1.7, 81), (2.9, 89), (3.8, 88))):
    put(bell(n), at, 0.085, (i % 2 - 0.5) * 0.9, 1.2)
for bar in np.arange(0.5, 5, 0.5):
    for late, g in ((0, 0.3), (0.2, 0.19)):
        put(taiko(33, 0.7), bar * BAR + late, g * (0.6 + bar * 0.11), 0, 0.3)

# It passes over sleeping glass.
put(sweep(1.1, 120, 1600), GEAR - 1.1, 0.16, send=0.4)
strike(GEAR, 0.72, 1.1)
put(braam((26, 38, 45), 3.4, 700), GEAR, 0.42, send=0.5)
put(strings((50, 57, 65), BAR * 3.2, 1.8, 1.4, 1100), GEAR, 0.42, send=0.6)

# It draws the machine: a pulse begins, and tension with it.
strike(PLAN, 0.62)
put(braam((22, 34, 41), 3.4, 800), PLAN, 0.42, send=0.5)
for i in range(24):
    n = (50, 57, 62, 57)[i % 4]
    put(pluck(n, 3 + i * 0.35), PLAN + i * BEAT / 4, 0.05 + i * 0.004, (i % 2 - 0.5) * 0.7, 0.35)
put(riser(BAR * 1.5, 50, 74), PLAN, 0.13, send=0.5)
put(sweep(BAR * 1.3, 90, 6000, 3), PLAN + BAR * 0.2, 0.26, send=0.3)

# It slams together: one hit for each part, closer and closer.
times = [BUILD + n * BEAT for n in range(7)] + [BUILD + (7 + n * 0.5) * BEAT for n in range(6)]
for i, at in enumerate(times):
    big = i in (0, 4)
    strike(at, 0.85 if big else 0.52, 1 if big else 0.6, 3 if big else 1.4, 0.25)
    put(clank(0.8 + i * 0.05), at, 0.3, (i % 3 - 1) * 0.5, 0.5, hits)
    put(swoosh(0.55), at - 0.45, 0.17, send=0.2)
put(braam((26, 38, 45), 2.6, 1500), BUILD, 0.5, send=0.4)
put(braam((29, 41, 48), 2.6, 1500), BUILD + BAR, 0.5, send=0.4)
put(braam((31, 43, 50), 2.6, 1700), BUILD + BAR * 2, 0.5, send=0.4)
for i in range(48):
    n = (50, 57, 62, 65)[i % 4] + (0, 3, 5)[i // 16]
    put(pluck(n, 7 + i * 0.12), BUILD + i * BEAT / 4, 0.12, (i % 2 - 0.5) * 0.7, 0.25)
put(strings((62, 65, 69), BAR * 3, 2.5, 0.05, 2600), BUILD, 0.4, send=0.4)
put(riser(BAR * 2, 50, 81), START - BAR * 2, 0.2, send=0.35)
put(sweep(BAR * 1.6, 90, 9000, 3), START - BAR * 1.6, 0.36, send=0.2)

# It wakes, and runs: D minor, B flat, F, C, with the pulse at full speed.
strike(START, 1.15, 1.7, 4.5, 0.6)
put(braam((26, 38, 45, 50), 5, 2600), START, 0.72, send=0.6)
put(clank(0.6, 2.5), START, 0.35, 0, 1, hits)
chords = {8: (38, 57, 62, 65), 9: (38, 57, 62, 65), 10: (34, 58, 62, 65), 11: (41, 57, 60, 65), 12: (36, 55, 60, 64),
          13: (38, 57, 62, 65), 14: (34, 58, 62, 65), 15: (41, 57, 60, 65), 16: (36, 55, 60, 64), 17: (38, 57, 62, 65), 18: (34, 58, 62, 65)}
for bar, (root, *upper) in chords.items():
    at = bar * BAR
    wide = bar >= 15
    put(strings((*upper, upper[0] + 12), BAR + 0.5, 0.12, 0.5, 3200 if wide else 2100), at, 0.62 if wide else 0.4, send=0.55)
    if bar > 8:
        t = span(BEAT / 2)
        for i in range(8):  # a bass that breathes with the drum
            saw = 2 * ((t * hz(root)) % 1) - 1 + np.sin(2 * np.pi * t * hz(root - 12)) * 1.4
            env = np.clip(t / 0.01, 0, 1) * np.clip((BEAT / 2 - t) / 0.04, 0, 1)
            put(np.tanh(band(saw, 30, 420) * 1.2) * env, at + i * BEAT / 2, 0.3 if i % 2 else 0.17, 0, 0.05)
        for i in range(16):
            n = [*upper, upper[1]][i % 4] + (12 if i % 8 > 3 else 0)
            put(pluck(n, 9 + 5 * np.sin(np.pi * i / 16) + (4 if wide else 0)), at + i * BEAT / 4, 0.13, (i % 2 - 0.5) * 0.9, 0.3)
    # drums
    if 9 <= bar < 19:
        first = 1.0 if bar in (15,) else 0.74
        strike(at, first, 1.3 if bar == 15 else 0.8, 3.5 if bar == 15 else 1.8, 0.35)
        for b, g, n in ((1, 0.34, 45), (1.5, 0.2, 48), (2, 0.5, 40), (2.75, 0.24, 48), (3, 0.36, 45), (3.5, 0.3, 45), (3.75, 0.22, 50)):
            put(taiko(n), at + b * BEAT, g, (n - 45) * 0.08, 0.3, hits)
        for i in range(8):
            tick = band(noise(0.09), 6500) * np.exp(-span(0.09) * 60)
            put(tick, at + (i + 0.5) * BEAT / 2, 0.05, (i % 2 - 0.5) * 0.8, 0.2)
        if bar < 15:  # each wheel arrives with a rush and a ring of glass
            put(sweep(0.75, 200, 5000), at - 0.75, 0.2, send=0.2)
            put(clank(1 + (bar - 9) * 0.08), at, 0.22, 0.25, 0.6, hits)
            put(bell(74 + (0, 3, 5, 2, 7, 10)[bar - 9]), at, 0.11, 0.2, 1)

# The globe opens: a tune over the top.
put(braam((29, 41, 48, 53), 4.5, 2600), GLOBE, 0.55, send=0.6)
put(sweep(BAR, 90, 9000, 3), GLOBE - BAR, 0.3, send=0.2)
tune = ((15, 69, 1.5), (16.5, 72, 0.5), (17, 74, 1), (18, 77, 0.75), (18.75, 76, 0.75))
for bar, note, bars in tune:
    put(strings((note, note + 12, note - 12), bars * BAR + 0.5, 0.25, 0.5, 4200), bar * BAR, 0.6, send=0.7)
for i in range(6):  # each country lands
    put(bell(81 + (0, 3, 5, 8, 10, 12)[i], 3), GLOBE + BAR * (1.25 + i * 0.25) + (0.6 if i else 0), 0.09, (i % 3 - 1) * 0.6, 1)

# Everything rushes back to one point, then silence.
last = BOOM - 0.45 * BAR
put(riser(last - FALL, 57, 93), FALL, 0.34, send=0.15)
put(sweep(last - FALL + BAR * 0.6, 90, 11000, 2.6), FALL - BAR * 0.6, 0.55, send=0.1)
put(strings((57, 61, 64, 69), last - FALL + 0.02, 0.2, 0.02, 4200), FALL, 0.6, send=0.15)
for i in range(18):
    at = FALL + (last - FALL) * (1 - (1 - i / 18) ** 1.6)
    put(taiko(41 + i // 3), at, 0.2 + i * 0.022, (i % 2 - 0.5) * 0.4, 0.15, hits)
    ducks.append((at, 0.3))

# The logo.
strike(BOOM, 1.5, 2.6, 7, 0.9)
put(braam((26, 38, 45, 50, 54), 8.5, 3400), BOOM, 0.95, send=0.8)
put(clank(0.5, 3), BOOM, 0.4, 0, 1.4, hits)
crash = np.stack([band(noise(5), 1500, 12000) for _ in (0, 1)], 1) * np.exp(-span(5) * 1.3)[:, None]
put(crash, BOOM, 0.2, send=0.6)
put(strings((50, 57, 62, 66, 69, 74), BAR * 4, 0.4, 3.5, 3000), BOOM, 0.62, send=0.7)
for i, n in enumerate((74, 78, 81, 86, 90, 93)):
    put(bell(n, 5), BOOM + 0.6 + i * BEAT / 2, 0.09, (i % 3 - 1) * 0.6, 1.2)
put(bell(86, 5), BOOM + 3.15, 0.12, 0.2, 1.2)
put(bell(81, 5), BOOM + 5.4, 0.1, -0.2, 1.2)

# Air moves whenever the picture does (see cuts.js). The dice are put back
# afterwards, so everything else sounds as it did.
dice = rng.bit_generator.state
for at in (PLAN, BUILD + BAR, BUILD + BAR * 2, GLOBE + BAR * 2.25):  # thrown: a rush into the beat
    put(sweep(0.55, 220, 5200), at - 0.55, 0.3, send=0.2)
    put(swoosh(0.5), at - 0.06, 0.2, send=0.35)
for at, long, gain in ((GEAR, 1.1, 0.26), (SERVICES + BAR * 2, 0.8, 0.26), (SERVICES + BAR * 4, 0.8, 0.26), (GLOBE, 1.3, 0.3), (GLOBE + BAR * 1.25, 0.8, 0.28), (GLOBE + BAR * 3.25, 0.8, 0.28)):
    put(swoosh(long), at - 0.08, gain, send=0.5)  # an edge of light passing
    put(bell(98, 1.6), at + 0.05, 0.03, 0.3, 1.2)
# The storm of specks gathers, faster and higher, until it lands and the neon strikes.
LANDED = 2.4
put(sweep(LANDED - 0.1, 150, 9000, 2.6), BOOM + 0.1, 0.42, send=0.3)
put(riser(LANDED - 0.3, 62, 86), BOOM + 0.3, 0.16, send=0.4)
for i in range(60):
    at = 0.5 + (LANDED - 0.55) * (i / 60) ** 0.7
    put(bell(74 + (0, 4, 7, 12, 16, 19, 24)[rng.integers(7)] + 12, 0.7), BOOM + at, 0.012 + 0.022 * i / 60, rng.uniform(-0.8, 0.8), 0.9)
for i, at in enumerate((LANDED, 4.8, 7.2)):  # a volley of light lands in the logo
    put(sweep(0.7, 200, 6500), BOOM + at - 0.7, 0.26, send=0.3)
    strike(BOOM + at, 0.45 if i else 1.1, 1.2 if i else 1.8, 2.2 if i else 4, 0.5)
    for n, late in ((98, 0.2), (105, 0.3), (110, 0.4)):
        put(bell(n, 2.2), BOOM + at + late, 0.035, 0.3 - i * 0.3, 1.3)
rng.bit_generator.state = dice

# ---------------------------------------------------------------- the mix

# One enormous room around all of it, cut dead for the silence.
t = span(4.5)
room = rng.normal(0, 1, (len(t), 2)) * (np.exp(-t * 1.5) * np.clip(t / 0.03, 0, 1))[:, None]
room = np.stack([band(room[:, c], 130, 4200, 1) for c in (0, 1)], 1)
room /= np.sqrt((room**2).sum(0))
size = 1 << int(np.ceil(np.log2(len(wet) + len(room))))
echo = np.fft.irfft(np.fft.rfft(wet, size, axis=0) * np.fft.rfft(room, size, axis=0), size, axis=0)[:N]

clock = np.arange(N) / SR
duck = np.ones(N)
for at, depth in ducks:
    i = int(at * SR)
    k = 1 - 0.62 * depth * np.exp(-(clock[i : i + SR]) * 7)
    duck[i : i + SR] = np.minimum(duck[i : i + SR], k[: len(duck) - i])
mix = hits[:N] * 0.95 + (bed[:N] + echo * 0.8) * duck[:, None]

mix[clock < BOOM] *= np.clip((last + 0.12 - clock[clock < BOOM]) / 0.12, 0.0, 1)[:, None] ** 2
mix *= (np.clip(clock / 0.05, 0, 1) * np.clip((TOTAL - clock) / 2.6, 0, 1) ** 1.3)[:, None]
mix = np.stack([band(mix[:, c], 26) for c in (0, 1)], 1)
# Phones cannot play the lowest notes, so the middle has to carry the weight too.
mix = mix * 0.72 + np.stack([band(mix[:, c], 380, None, 1) * 1.15 + band(mix[:, c], 2600, None, 1) * 0.7 for c in (0, 1)], 1)
mix = np.tanh(mix / np.percentile(np.abs(mix), 99.9) * 1.1)
mix = np.stack([band(mix[:, c], None, 13000) for c in (0, 1)], 1)
mix *= 0.8 / np.abs(mix).max()

with wave.open(sys.argv[1], 'wb') as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes((mix * 32767).astype('<i2').tobytes())
print(f'{TOTAL:.1f}s, peak {np.abs(mix).max():.2f}')
