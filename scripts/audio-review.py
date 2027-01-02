"""Build local, loudness-matched comparisons from Brightwick's shipped assets."""
import argparse
import json
from pathlib import Path
import random
import re
import shutil
import subprocess

import numpy as np
from scipy.io import wavfile

AUDIO = Path(__file__).resolve().parents[1] / 'web/audio'
RATE = 48000


def music(name, rate=RATE):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', AUDIO / (name + '.mp3'),
                                   '-ar', str(rate), '-f', 'f32le', '-'])
    return np.frombuffer(raw, '<f4').reshape(-1, 2)


def soften(x, rate):
    y = x.copy()
    n = round(rate / 1000)
    ramp = np.sin(np.linspace(0, np.pi / 2, n))[:, None] ** 2
    y[:n] *= ramp
    y[-n:] *= ramp[::-1]
    assert np.array_equal(x[n:-n], y[n:-n]) and np.max(abs(y)) <= np.max(abs(x))
    return y


def joins(rate):
    jumps = []
    for path in sorted(AUDIO.glob('*.mp3')):
        x = music(path.stem, rate)
        if path.stem == "break":
            assert abs(len(x) - 424 * 60 / 124 * rate) < 2, "Break must loop on beat 424"
        row = [abs(z[0] - z[-1]).sum() for z in (x, soften(x, rate))]
        jumps.append(row)
        print(path.stem, '%.6f → %.6f' % tuple(row))
    old, new = np.mean(jumps, axis=0)
    print(rate, 'mean seam %.6f → %.6f' % (old, new))
    assert len(jumps) == 20 and new <= old * .2 and max(v for _, v in jumps) < .002


def transition(left, right):
    n = round(.65 * RATE)
    a, b = music(left)[-3 * RATE:], music(right)[:3 * RATE]
    t = np.linspace(0, 1, n)[:, None]
    x, y = a[-n:], b[:n]
    mid = slice(n // 2 - RATE // 20, n // 2 + RATE // 20)
    reference = (np.mean(x[mid] ** 2) + np.mean(y[mid] ** 2)) / 2
    pair, errors = [], []
    for mix in (x * (1 - t) + y * t, x * np.cos(t * np.pi / 2) + y * np.sin(t * np.pi / 2)):
        errors.append(abs(10 * np.log10(np.mean(mix[mid] ** 2) / reference)))
        pair.append(np.concatenate([a[:-n], mix, b[n:]]))
    print(left, right, 'absolute dip %.2f → %.2f dB' % tuple(errors))
    assert np.max(abs(pair[1])) < 10 ** (-1 / 20) and errors[1] <= errors[0] + .5
    return pair, errors[0] - errors[1]


def steps(surface, actor, seed):
    names = ['snow', 'snow3', 'snow5', 'snow2', 'snow4'] if surface == 'snow' else ['sand', 'sand3', 'sand2']
    rate, bank = wavfile.read(AUDIO / 'effects.wav')
    offsets = re.findall(r'(\w+): \[([\d.]+), ([\d.]+)\]', (AUDIO / 'effects.js').read_text())
    assert len(offsets) == 36
    clips = {k: bank[round(float(a)*rate):round((float(a)+float(b))*rate)] / 32768
             for k, a, b in offsets}
    rng = random.Random(seed)
    pair, repeats = [], []
    for varied in (False, True):
        events, bag = [], []
        for i in range(40):
            if not bag:
                bag = names.copy()
                if varied:
                    rng.shuffle(bag)
                    if events and bag[0] == events[-1][0]:
                        bag.append(bag.pop(0))
            pitch = rng.uniform(.975, 1.025) if varied else (.98 if i % 2 else 1.02)
            events.append((bag.pop(0), round(pitch * (1 if actor < 2 else 1.055), 4)))
        keys = [k for k, _ in events]
        counts = [keys.count(k) for k in names]
        assert max(counts) - min(counts) <= 1 and all(a != b for a, b in zip(keys, keys[1:]))
        repeats.append(any(events[:30] == events[p:p+30] for p in range(2, 11)))
        out = np.zeros(RATE * 12)
        for i, (key, pitch) in enumerate(events):
            # Original 60 fps mixer reaches its 265 ms cooldown on frame 16.
            at = i * 16 * RATE // 60
            clip = clips[key]
            voice = np.interp(np.arange(0, len(clip), pitch * rate / RATE), np.arange(len(clip)), clip)
            out[at:at+len(voice)] += voice * .32
        assert abs(out).max() < 1
        pair.append(np.repeat(out[:11*RATE, None], 2, axis=1))
    print(surface, actor, 'short periodic pattern', *repeats)
    assert repeats == [True, False]
    return pair


def loudness(path):
    result = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'loudnorm=print_format=json',
                             '-f', 'null', '-'], capture_output=True, check=True, text=True)
    return float(json.loads(result.stderr[result.stderr.rindex('{'):])['input_i'])


def export(folder, index, pair):
    paths = [folder / f'{index}-{i}.wav' for i in range(2)]
    for path, x in zip(paths, pair):
        wavfile.write(path, RATE, x.astype('float32'))
    levels = list(map(loudness, paths))
    target = min(-20, *(level - 2 - 20*np.log10(abs(x).max()) for level, x in zip(levels, pair)))
    for path, x, level in zip(paths, pair, levels):
        pcm = x * 10 ** ((target - level) / 20)
        assert abs(pcm).max() < 1
        wavfile.write(path, RATE, np.rint(pcm * 32767).astype('<i2'))
    a, b = map(loudness, paths)
    print(index, 'LUFS', a, b)
    assert abs(a - b) <= .2


def compare(reserved):
    joins(44100 if reserved else RATE)
    routes = [('lake', 'greenhouse'), ('bedroom', 'outside')] if reserved else [('forest', 'beach'), ('house', 'town')]
    mixes = [transition(*route) for route in routes]
    assert np.mean([score for _, score in mixes]) >= 1
    first = 2 if reserved else 0
    feet = [steps(surface, i, 1214 + i) for i, surface in enumerate(['snow', 'sand'], first)]
    return mixes[0][0], feet


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path, help='New directory for the blind comparison')
    args = parser.parse_args()
    args.output.mkdir(parents=True)
    normal, feet = compare(False)
    reserved, other = compare(True)
    x = music('dining')
    seam = [np.concatenate([z[-3*RATE:], z[:3*RATE]]) for z in (x, soften(x, RATE))]
    final = [np.concatenate([a[:5*RATE], np.zeros((RATE//2,2)), b[:5*RATE]]) for a,b in zip(*other)]
    for index, pair in enumerate([seam, normal, reserved, *feet, final]):
        export(args.output, index, pair)
    shutil.copyfile(Path(__file__).with_suffix('.html'), args.output / 'index.html')
