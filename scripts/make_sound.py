"""Original temporary sound design, synthesized locally; no third-party samples."""
import math
import random
import struct
import wave
from pathlib import Path

random.seed(17)
RATE = 24000
DURATION = 40
samples = [0.0] * (RATE * DURATION)
for i in range(len(samples)):
    t = i / RATE
    tension = 0.018 if t < 18.7 else 0.032
    fade = min(1, t / 1.5, max(0, (40 - t) / 1.5))
    samples[i] = fade * (tension * math.sin(2 * math.pi * 58 * t)
        + 0.011 * math.sin(2 * math.pi * 87.4 * t)
        + 0.003 * (random.random() * 2 - 1))

def tone(start, duration, freq, volume, decay=4, second=None):
    for j in range(int(duration * RATE)):
        i = int(start * RATE) + j
        if i >= len(samples):
            break
        t = j / RATE
        envelope = min(1, t * 80) * math.exp(-decay * t)
        signal = math.sin(2 * math.pi * freq * t)
        if second:
            signal += .5 * math.sin(2 * math.pi * second * t)
        samples[i] += volume * envelope * signal

# Light kitchen clinks stop at 18.7 seconds, as scripted.
for start in [4.1, 5.25, 6.4, 11.9, 13.2, 15.7, 17.1, 18.15]:
    tone(start, .65, 1270, .07, 9, 2050)
for start in [7.7, 8.35, 9.1, 9.75]:
    tone(start, .35, 720, .10, 4, 960)
for start in [27.1, 29.5, 34.45]:
    tone(start, 1.4, 75, .13, 3, 112)
for start in [37.7, 38.2, 38.9]:
    tone(start, .4, 390, .06, 10, 610)

out = Path('public/episodes/001-panggilan-dari-dapur/sound-design.wav')
out.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(out), 'wb') as f:
    f.setnchannels(1)
    f.setsampwidth(2)
    f.setframerate(RATE)
    f.writeframes(b''.join(struct.pack('<h', int(max(-.95, min(.95, s)) * 32767)) for s in samples))
print(out)
