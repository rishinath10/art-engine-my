"""Writes the film's soundtrack from scratch: python3 music.py out.wav

Everything is made here from simple waves, so there is no licence to clear.
The times match timing.js: 100 beats a minute, 23 bars.
"""
import sys
import wave

import numpy as np

SR = 48000
BAR = 2.4
BEAT = BAR / 4
TOTAL = 23 * BAR
N = int(TOTAL * SR)
rng = np.random.default_rng(4)
dry = np.zeros((N + SR * 8, 2))
wet = np.zeros_like(dry)


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def put(sound, at, gain=1.0, pan=0.0, send=0.35):
    i = int(at * SR)
    if i < 0 or i >= len(dry):
        return
    sound = sound[: len(dry) - i]
    side = np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)])
    out = sound[:, None] * side * gain
    dry[i : i + len(sound)] += out
    wet[i : i + len(sound)] += out * send


def span(seconds):
    return np.arange(int(seconds * SR)) / SR


def soften(x, cutoff):
    """A gentle low-pass, done in one go on the whole sound."""
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(np.fft.rfft(x) / np.sqrt(1 + (f / cutoff) ** 4), len(x))


def pad(notes, length, bright=900):
    t = span(length + 1.6)
    x = np.zeros_like(t)
    for n in notes:
        for cents in (-7, 0, 6):
            f = hz(n + cents / 100)
            phase = rng.uniform(0, 6.28)
            for k in range(1, 7):
                x += np.sin(2 * np.pi * f * k * t + phase * k) / k**1.5
    x = soften(x, bright)
    env = np.clip(t / 0.9, 0, 1) * np.clip((length + 1.6 - t) / 1.6, 0, 1)
    return x * env**1.4 / (len(notes) * 3)


def pluck(note, length=1.4, bright=1.0):
    t = span(length)
    f = hz(note)
    x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (3.2 + 2.6 * k)) / k ** (2.1 - 0.7 * bright) for k in range(1, 7))
    return x * np.clip(t / 0.003, 0, 1)


def piano(note, length=3.2):
    t = span(length)
    f = hz(note)
    x = sum(
        np.sin(2 * np.pi * f * k * np.sqrt(1 + 0.0004 * k * k) * t) * np.exp(-t * (1.1 + 0.75 * k)) / k**1.55
        for k in range(1, 9)
    )
    return soften(x * np.clip(t / 0.006, 0, 1) * np.clip((length - t) / 0.3, 0, 1), 2600)


def glass(note, length=2.4):
    """A struck wine glass: tones that do not quite belong together."""
    t = span(length)
    f = hz(note)
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in ((1, 1, 2.2), (2.76, 0.5, 4), (5.4, 0.28, 7), (8.9, 0.12, 12)))
    return x * np.clip(t / 0.002, 0, 1)


def tick():
    """Two well-cut parts seating against each other."""
    t = span(0.16)
    x = np.sin(2 * np.pi * 1850 * t) * np.exp(-t * 70) + 0.6 * np.sin(2 * np.pi * 420 * t) * np.exp(-t * 45)
    return x + rng.normal(0, 0.35, len(t)) * np.exp(-t * 190)


def kick():
    t = span(0.42)
    f = 46 + 74 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


def shaker():
    t = span(0.09)
    x = rng.normal(0, 1, len(t))
    return (x - soften(x, 5200)) * np.exp(-t * 55)


def bass(note, length):
    t = span(length)
    f = hz(note)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.1 * np.sin(6 * np.pi * f * t)
    return x * np.clip(t / 0.012, 0, 1) * np.clip((length - t) / 0.06, 0, 1) * np.exp(-t * 0.8)


def air(length, up=True):
    """A rush of air that opens up, for the moves between scenes."""
    t = span(length)
    k = t / length
    x = rng.normal(0, 1, len(t))
    low, high = soften(x, 500), soften(x, 4200)
    mix = low * (1 - k) + (high - low) * k if up else high * (1 - k) ** 2 + low * k
    env = k**2.6 * np.clip((1 - k) / 0.04, 0, 1) if up else np.exp(-k * 5)
    return mix * env


D, Bm, G, A, Em = (50, 57, 62, 66, 69), (47, 54, 62, 66, 69), (43, 55, 59, 62, 66), (45, 57, 61, 64, 69), (52, 59, 62, 66, 67)
chords = [D, D, Bm, G,  # an idea
          D, Bm, G, A,  # it is built
          D, Bm, G, A, Bm, G,  # six services
          D, Em, Bm, G, A,  # the world
          D, D, D, D]  # home

for bar, chord in enumerate(chords):
    at = bar * BAR
    quiet = bar < 4
    level = 0.34 if quiet else 0.42 if bar < 8 else 0.36 if bar < 14 else 0.5
    if bar < 20:
        put(pad(chord, BAR, 700 if quiet else 1200 if bar < 14 else 1700), at, level, send=0.5)

# The idea: a few unhurried notes.
for at, n in ((0.9, 78), (2.1, 76), (3.0, 74), (4.8, 81), (6.0, 78), (6.9, 76), (8.1, 74), (9.0, 69)):
    put(piano(n), at, 0.3, rng.uniform(-0.3, 0.3), 0.8)
put(piano(50, 4), 0.9, 0.22, 0, 0.6)

# The build: each part seats on its beat, a step higher as the machine closes.
climb = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88, 90, 93]
for n in range(14):
    at = 4 * BAR + n * BEAT
    put(tick(), at, 0.2 + n * 0.008, np.sin(n * 1.9) * 0.6, 0.4)
    put(glass(climb[n]), at, 0.085, np.sin(n * 1.9) * 0.6, 0.8)
put(glass(98, 3), 4 * BAR + 15 * BEAT, 0.1, 0, 1)

# Running: plucks in sixteenths, from the build until the world appears.
for bar in range(5, 19):
    chord = chords[bar]
    tones = [n + 12 for n in chord[1:]] + [chord[2] + 24]
    order = [0, 2, 1, 3, 4, 2, 3, 1]
    open_up = np.clip((bar - 5) / 4, 0.25, 1)
    for s in range(16):
        if bar < 7 and s % 2:
            continue
        accent = 1 if s % 4 == 0 else 0.62 if s % 2 == 0 else 0.42
        level = 0.105 * open_up * accent * (0.62 if bar >= 14 else 1)
        put(pluck(tones[order[s % 8] % len(tones)], 0.9, open_up), bar * BAR + s * BEAT / 4, level, np.sin(s * 0.8 + bar) * 0.55, 0.45)

for bar in range(7, 18):
    if bar == 14:
        continue
    root = chords[bar][0] - 12
    root += 12 if root < 33 else 0
    for b, length in ((0, 1.4), (1.5, 0.9), (2.5, 1.4)):
        put(bass(root, length * BEAT), bar * BAR + b * BEAT, 0.3 if bar < 14 else 0.22, 0, 0.05)
for bar in range(8, 18):
    if bar == 14:
        continue
    for b in range(4):
        put(kick(), (bar + b / 4) * BAR, 0.42 if bar < 14 else 0.28, 0, 0.04)
        put(shaker(), (bar + b / 4) * BAR + BEAT / 2, 0.06, 0.25, 0.2)
        put(shaker(), (bar + b / 4) * BAR + BEAT * 0.75, 0.028, -0.25, 0.2)

# One clear bell as each service lights up.
for i, n in enumerate((81, 78, 83, 81, 86, 90)):
    put(glass(n, 3), (8 + i) * BAR, 0.15, -0.2, 0.9)
    put(piano(n - 12), (8 + i) * BAR, 0.24, -0.1, 0.6)

# Across the world: a note for every country the light reaches.
for i, n in enumerate((78, 81, 83, 86, 90)):
    put(glass(n, 3), (15 + i * 0.36) * BAR + 0.82, 0.12, 0.5 - i * 0.25, 1)
for at, n in ((14.25, 81), (14.75, 78), (15.5, 76), (16.5, 74), (17, 78), (17.75, 76)):
    put(piano(n), at * BAR, 0.24, 0.1, 0.8)

# Between scenes.
put(air(1.5), 8 * BAR - 1.5, 0.11, -0.2, 0.5)
put(air(1.6), 14 * BAR - 1.4, 0.13, 0.2, 0.5)
put(air(2.2), 19.42 * BAR - 2.2, 0.22, 0, 0.5)

# Home: everything lands on the logo together.
home = 19.42 * BAR
t = span(3)
put(np.sin(2 * np.pi * np.cumsum(38 + 40 * np.exp(-t * 9)) / SR) * np.exp(-t * 1.9), home, 0.6, 0, 0.25)
put(air(2.4, up=False), home, 0.13, 0, 0.8)
put(pad((38, 50, 57, 62, 66, 69, 74), 6, 2000), home, 0.62, 0, 0.6)
for i, n in enumerate((62, 69, 74, 78, 81, 86)):
    put(piano(n, 5), home + i * 0.05, 0.28, (i - 2.5) * 0.15, 0.8)
for i, n in enumerate((86, 90, 93, 98)):
    put(glass(n, 4), home + 0.6 + i * BEAT / 2, 0.08, (i - 1.5) * 0.35, 1)
put(piano(81, 4), 21.5 * BAR, 0.2, 0.1, 0.9)
put(piano(74, 4), 22 * BAR, 0.2, -0.1, 0.9)

# One large, soft room around all of it.
t = span(3.4)
room = rng.normal(0, 1, (len(t), 2)) * (np.exp(-t * 1.9) * np.clip(t / 0.02, 0, 1))[:, None]
for c in (0, 1):
    room[:, c] = soften(room[:, c], 3600)
room /= np.sqrt((room**2).sum(0))
size = 1 << int(np.ceil(np.log2(len(wet) + len(room))))
echo = np.fft.irfft(np.fft.rfft(wet, size, axis=0) * np.fft.rfft(room, size, axis=0), size, axis=0)[: len(dry)]

mix = (dry + echo * 0.85)[:N]
fade = np.clip((TOTAL - np.arange(N) / SR) / 1.6, 0, 1) ** 1.5
mix *= (fade * np.clip(np.arange(N) / SR / 0.4, 0, 1))[:, None]
mix = np.tanh(mix / np.percentile(np.abs(mix), 99.9) * 1.05) * 0.84

with wave.open(sys.argv[1], 'wb') as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes((mix * 32767).astype('<i2').tobytes())
print(f'{TOTAL:.1f}s, peak {np.abs(mix).max():.2f}')
