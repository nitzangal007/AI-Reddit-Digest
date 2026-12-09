"""Original music for the AI Reddit Digest film (v2). Pure numpy synthesis, no samples.

Usage:
  python tools/make_music.py A public/audio/music-a-drive.wav
  python tools/make_music.py B public/audio/music-b-tick.wav

Both tracks: 120 BPM (15 video frames per beat at 30 fps), 48 kHz stereo 16-bit, 46.0 s,
arranged on the film's bar grid (one bar = 2 s = 60 frames):
  bars 0-2 hook · 2-6 ask · 6-14 architecture · 14-18 follow-up · 18-20 fallback · 20-23 close
Noise is drawn from numpy.random.default_rng(SEED) so every run is identical.

A "Drive":  A minor, four-on-the-floor kick, offbeat hats, side-chained 8th-note bass, 16th arp.
B "Tick":   D minor, syncopated kick/clap groove, 16th shaker, mallet ostinato, sub bass.
"""
import sys, wave
import numpy as np

SR = 48000
BPM = 120
BEAT = 60 / BPM          # 0.5 s
BAR = 4 * BEAT           # 2.0 s
BARS = 23
DUR = BARS * BAR         # 46.0 s
N = int(DUR * SR)
SEED = {"A": 20261209, "B": 20261210}

SECTIONS = {  # bar ranges
    "hook": (0, 2), "ask": (2, 6), "arch": (6, 14), "follow": (14, 18), "fallback": (18, 20), "close": (20, 23),
}

def in_sec(bar, *names):
    return any(SECTIONS[n][0] <= bar < SECTIONS[n][1] for n in names)

def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)

def add(buf, start_s, sig, gain=1.0):
    i0 = int(round(start_s * SR))
    if i0 >= len(buf):
        return
    sig = sig[: len(buf) - i0]
    buf[i0:i0 + len(sig)] += gain * sig

def tt(dur):
    return np.arange(int(dur * SR)) / SR

# ---------- instruments ----------
def kick(dur=0.45, punch=1.0):
    t = tt(dur)
    f = 48 + 110 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.16)
    click = np.exp(-t / 0.003) * 0.15
    return punch * (body + click)

def hp(x):  # crude high-pass: repeated first difference
    return np.diff(np.diff(x, prepend=0), prepend=0)

def lp(x, k):  # moving-average low-pass
    return np.convolve(x, np.ones(k) / k, mode="same")

def hat(rng, dur=0.05, open_=False):
    t = tt(0.22 if open_ else dur)
    n = hp(rng.standard_normal(len(t)))
    return n * np.exp(-t / (0.07 if open_ else 0.012)) * 0.25

def clap(rng):
    t = tt(0.25)
    n = lp(hp(rng.standard_normal(len(t))), 3)
    env = np.zeros_like(t)
    for d in (0.0, 0.011, 0.022):
        env += (t >= d) * np.exp(-np.clip(t - d, 0, None) / (0.012 if d < 0.02 else 0.09))
    return n * env * 0.35

def saw(freq, dur, harmonics=10, decay=None):
    t = tt(dur)
    s = sum(((-1) ** (k + 1)) * np.sin(2 * np.pi * k * freq * t) / k for k in range(1, harmonics + 1))
    env = np.minimum(1, t / 0.004)
    env *= np.exp(-t / decay) if decay else np.clip((dur - t) / 0.02, 0, 1)
    return s * env * 0.6

def pluck(freq, dur=0.35, bright=4):
    t = tt(dur)
    s = sum(np.sin(2 * np.pi * k * freq * t) * np.exp(-t * (6 + 5 * k)) / k for k in range(1, bright + 1))
    return s * np.minimum(1, t / 0.002)

def mallet(freq, dur=0.5):
    t = tt(dur)
    s = np.sin(2 * np.pi * freq * t) * np.exp(-t * 7) + 0.35 * np.sin(2 * np.pi * 4.0 * freq * t) * np.exp(-t * 30)
    return s * np.minimum(1, t / 0.002)

def pad(freqs, dur):
    t = tt(dur)
    env = np.minimum(1, t / 0.25) * np.clip((dur - t) / 0.3, 0, 1)
    s = np.zeros_like(t)
    for f in freqs:
        s += np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.004 * t + 0.7) + 0.2 * np.sin(2 * np.pi * 2 * f * t)
    return s * env / len(freqs)

def riser(rng, dur):
    t = tt(dur)
    n = hp(rng.standard_normal(len(t)))
    return n * (t / dur) ** 2 * 0.12

def sidechain(n_samples, kick_times, depth=0.6, rel=0.14):
    g = np.ones(n_samples)
    for kt in kick_times:
        i0 = int(kt * SR)
        L = min(int(0.4 * SR), n_samples - i0)
        if L <= 0:
            continue
        seg = np.arange(L) / SR
        g[i0:i0 + L] = np.minimum(g[i0:i0 + L], 1 - depth * np.exp(-seg / rel))
    return g

# ---------- arrangements ----------
def track_a():
    rng = np.random.default_rng(SEED["A"])
    drums, music, bass = np.zeros(N), np.zeros(N), np.zeros(N)
    prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
    kicks = []
    for bar in range(BARS):
        b0 = bar * BAR
        chord = prog[bar % 4]
        last_bar = bar == BARS - 1
        breakdown = in_sec(bar, "fallback")
        # pad every bar (held), quieter in hook
        if not last_bar:
            add(music, b0, pad([hz(m) for m in chord], BAR), 0.10 if in_sec(bar, "hook") else 0.13)
        for beat in range(4):
            t0 = b0 + beat * BEAT
            if last_bar and beat > 0:
                continue
            # kick: four on the floor from the ask; hook only beats 1 & 3 for a lighter start
            if (in_sec(bar, "ask", "arch", "follow", "close") or (in_sec(bar, "hook") and beat in (0, 2))) and not breakdown:
                add(drums, t0, kick(), 0.9)
                kicks.append(t0)
            # clap on 2 & 4 in the main sections
            if in_sec(bar, "arch", "follow", "close") and beat in (1, 3) and not last_bar:
                add(drums, t0, clap(rng), 0.8)
            # offbeat hats
            if not last_bar and not in_sec(bar, "hook") or (in_sec(bar, "hook") and bar == 1):
                add(drums, t0 + BEAT / 2, hat(rng, open_=in_sec(bar, "arch", "close")), 0.9)
                if in_sec(bar, "arch", "follow"):
                    add(drums, t0, hat(rng), 0.45)
            # 8th-note bass on the chord root
            if not last_bar:
                for e in range(2):
                    root = chord[0] - 24 if chord[0] >= 52 else chord[0] - 12
                    add(bass, t0 + e * BEAT / 2, saw(hz(root), BEAT / 2 - 0.01, harmonics=6), 0.22 if not breakdown else 0.12)
        # 16th arpeggio in the architecture and close
        if in_sec(bar, "arch", "close") and not last_bar:
            notes = [chord[0] + 12, chord[1] + 12, chord[2] + 12, chord[1] + 12]
            for s16 in range(16):
                add(music, b0 + s16 * BEAT / 4, pluck(hz(notes[s16 % 4]), 0.25), 0.07 if s16 % 4 else 0.09)
        if bar == 19:  # riser into the close
            add(drums, b0, riser(rng, BAR), 1.0)
        if last_bar:  # final hit
            add(drums, b0, kick(0.8), 1.0)
            add(music, b0, pad([hz(m) for m in [57, 60, 64, 69]], BAR * 1.0), 0.18)
            add(bass, b0, saw(hz(45), 1.6, harmonics=6, decay=0.6), 0.25)
    sc = sidechain(N, kicks)
    return drums + (music + bass) * sc

def track_b():
    rng = np.random.default_rng(SEED["B"])
    drums, music, bass = np.zeros(N), np.zeros(N), np.zeros(N)
    prog = [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]]  # Dm Bb F C
    motif = [0, 2, 1, 2, 0, 2, 1, 3]  # chord-tone indices on 8ths (3 = octave root)
    K = [0, 6, 8]      # kick on 16ths: 1, "and" of 2, 3
    S = [4, 12]        # clap on 2 & 4
    for bar in range(BARS):
        b0 = bar * BAR
        chord = prog[bar % 4]
        last_bar = bar == BARS - 1
        breakdown = in_sec(bar, "fallback")
        full = in_sec(bar, "arch", "follow", "close")
        if not last_bar:
            add(music, b0, pad([hz(m) for m in chord], BAR), 0.07)
        for s16 in range(16):
            t0 = b0 + s16 * BEAT / 4
            if last_bar and s16 > 0:
                continue
            if s16 in K and not breakdown and (in_sec(bar, "ask", "arch", "follow", "close") or (in_sec(bar, "hook") and s16 == 0)):
                add(drums, t0, kick(0.4), 0.85)
                if not last_bar:  # sub bass follows the kick
                    add(bass, t0, saw(hz(chord[0] - 12), 0.32, harmonics=3, decay=0.25), 0.33)
            if s16 in S and not last_bar and (full or in_sec(bar, "ask")):
                add(drums, t0, clap(rng), 0.85 if full else 0.6)
            # 16th shaker with accents, from bar 1
            if not last_bar and bar >= 1 and not (breakdown and s16 % 2):
                add(drums, t0, hat(rng, 0.03), 0.55 if s16 % 4 == 2 else 0.28)
            if full and s16 == 14 and not last_bar:  # rim-like tick pickup
                add(drums, t0, pluck(1800, 0.05, 1), 0.08)
        # mallet ostinato on 8ths (from the ask), octave up in the architecture/close
        if not last_bar and not in_sec(bar, "hook"):
            up = 12 if in_sec(bar, "arch", "close") else 0
            for e in range(8):
                idx = motif[e]
                m = (chord[idx] if idx < 3 else chord[0] + 12) + 12 + up
                add(music, b0 + e * BEAT / 2, mallet(hz(m), 0.45), 0.10 if e % 2 == 0 else 0.07)
        if in_sec(bar, "hook") and not last_bar:  # hook: mallet on quarters only
            for q in range(4):
                add(music, b0 + q * BEAT, mallet(hz(chord[q % 3] + 24), 0.5), 0.08)
        if bar == 19:
            add(drums, b0, riser(rng, BAR), 1.0)
        if last_bar:
            add(drums, b0, kick(0.8), 1.0)
            add(music, b0, pad([hz(m) for m in [50, 53, 57, 62]], BAR), 0.16)
            add(music, b0, mallet(hz(74), 1.2), 0.15)
            add(bass, b0, saw(hz(38), 1.6, harmonics=3, decay=0.6), 0.3)
    return drums + music + bass

TRIM = {"A": -4.4, "B": -1.4}  # dB, set from ffmpeg ebur128 measurements so both sit near -14 LUFS

def write(sig, path, which):
    t = np.arange(N) / SR
    sig = sig * np.minimum(1, t / 0.05) * np.clip((DUR - t) / 1.2, 0, 1)
    sig = np.tanh(sig * 1.2) / np.tanh(1.2)           # gentle glue/limit
    sig *= (10 ** (-1.5 / 20)) / np.max(np.abs(sig))  # peak -1.5 dBFS
    sig *= 10 ** (TRIM[which] / 20)                    # loudness trim (A ~ -14.6 LUFS before encoding)
    left = sig
    right = np.roll(sig, int(0.009 * SR)) * 0.97      # slight width
    pcm = (np.stack([left, right], 1) * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print(path, f"{N / SR:.2f}s")

if __name__ == "__main__":
    which, path = sys.argv[1].upper(), sys.argv[2]
    write(track_a() if which == "A" else track_b(), path, which)
