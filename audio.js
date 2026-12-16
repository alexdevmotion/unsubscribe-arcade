// A small look-ahead sequencer. Sound is entirely local, with no samples to fetch.
// Time is measured on the audio thread so frame rate doesn't affect the groove.
let ctx, output, band, hiss, timer;
let track = 'off', muted = false, paused = false, step = 0, next = 0;
const last = new Map();
const hz = n => 440 * 2 ** ((n - 69) / 12);

function envelope(when, length, volume, dest, attack, pan) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(volume, when + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, when + length);
  if (pan && ctx.createStereoPanner) {
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    g.connect(p).connect(dest);
  } else g.connect(dest);
  return g;
}

function tone(at, type, from, to, seconds, gain, dest = output, attack = .004, pan = 0) {
  const source = ctx.createOscillator();
  source.type = type;
  source.frequency.setValueAtTime(from, at);
  if (from !== to) source.frequency.exponentialRampToValueAtTime(to, at + seconds * .82);
  source.connect(envelope(at, seconds, gain, dest, attack, pan));
  source.start(at);
  source.stop(at + seconds + .01);
}

function noise(at, frequency, duration, volume, dest = output, mode = 'bandpass', pan = 0) {
  const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
  src.buffer = hiss;
  filter.type = mode;
  filter.frequency.setValueAtTime(frequency, at);
  filter.Q.value = .8;
  src.connect(filter).connect(envelope(at, duration, volume, dest, .004, pan));
  src.start(at, Math.random() * .5, duration);
}

function note(t, n, length, volume, type = 'triangle', pan = 0, attack = .008) {
  tone(t, type, hz(n), hz(n), length, volume, band, attack, pan);
}

function schedule() {
  if (!ctx || muted || paused || track === 'off') return;
  if (next < ctx.currentTime - .03) next = ctx.currentTime + .01;
  const unit = 15 / tempo[track];
  while (next < ctx.currentTime + .13) {
    if ((track === 'win' || track === 'lose') && step > 18) {
      clearInterval(timer);
      return;
    }
    playStep(track, step++, next, unit);
    next += unit;
  }
}

function sync() {
  if (!ctx) return;
  clearInterval(timer);
  output.gain.setTargetAtTime(muted || paused ? 0 : .72, ctx.currentTime, .012);
  if (!muted && !paused && track !== 'off') {
    timer = setInterval(schedule, 40);
    schedule();
  }
}

function newBand() {
  if (band) {
    const retired = band;
    retired.gain.setTargetAtTime(0, ctx.currentTime, .025);
    setTimeout(() => retired.disconnect(), 300);
  }
  band = ctx.createGain();
  band.gain.value = .69;
  band.connect(output);
  next = ctx.currentTime + .025;
}

export const audio = {
  unlock() {
    if (!ctx) {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Context) return;
      try {
        ctx = new Context();
        output = ctx.createGain();
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -12;
        limiter.ratio.value = 6;
        limiter.attack.value = .002;
        limiter.release.value = .16;
        output.connect(limiter).connect(ctx.destination);
        hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const data = hiss.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        newBand();
        sync();
      } catch {
        // If Web Audio is unavailable the game remains playable.
        ctx = undefined;
        return;
      }
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  },
  pause(flag) {
    if (paused !== flag) { paused = flag; sync(); }
  },
  mute(flag) {
    if (muted !== flag) { muted = flag; sync(); }
  },
  music(name) {
    if (track === name || (name !== 'off' && !Object.hasOwn(tempo, name))) return;
    track = name;
    step = 0;
    if (ctx) newBand();
    sync();
  },
  sfx(name, volume = 1) {
    if (!ctx || paused || muted || !(volume > 0)) return;
    const t = ctx.currentTime;
    if (t - (last.get(name) ?? -1) < (cooldowns[name] ?? .045)) return;
    last.set(name, t);
    const v = Math.min(1, volume);
    effect(name, t, v);
  },
};

// "Trial Period" • a 32-bar synth-pop loop with a half-time menu arrangement.
// Each row has a bass note and a close-position voicing for the synths.
const tempo = { menu: 104, game: 132, intense: 152, win: 116, lose: 80 };
const chords = [
  [38, 57, 60, 65, 69], [34, 57, 62, 65, 69], [41, 57, 60, 64, 69], [36, 55, 60, 64, 67],
  [38, 57, 60, 65, 69], [34, 53, 57, 62, 65], [31, 55, 58, 62, 65], [33, 55, 61, 64, 69],
];
const bridge = [1, 3, 0, 2, 1, 6, 7, 7];
const danger = [0, 0, 1, 7, 0, 6, 1, 7];
// Pairs of sixteenth-note offsets and pitches. The melody leaves space for pickups.
const hooks = [
  [2, 77, 5, 76, 6, 74, 10, 69, 14, 72], [0, 74, 6, 69, 9, 65, 14, 69],
  [2, 72, 5, 69, 6, 72, 10, 76, 14, 77], [0, 76, 4, 72, 10, 67],
  [0, 69, 3, 72, 6, 74, 12, 77, 14, 81], [0, 81, 3, 77, 6, 74, 10, 69],
  [2, 70, 5, 69, 8, 67, 10, 65, 14, 67], [0, 69, 4, 73, 10, 76, 14, 73],
];

function playStep(mode, step, t, u) {
  if (mode === 'lose' || mode === 'win') {
    const win = mode === 'win';
    const seq = win ? [62, 65, 69, 72, 74, 77, 81, 84, 86] : [69, 67, 65, 62, 61, 57, 50];
    const n = seq[step / 2];
    if (n) {
      note(t, n, .7, .15);
      note(t + .045, n - 12, 1.1, .14, 'sine', -.2);
      if (step % 4 === 0) note(t, n - 24, 1.1, .14);
    }
    return;
  }
  const boss = mode === 'intense', menu = mode === 'menu';
  const bar = (step >> 4) % 32, i = bar % 8, s = step % 16;
  const section = bar >> 3;
  const row = boss ? danger[i] : section === 2 ? bridge[i] : i;
  const chord = chords[row], root = chord[0];

  // Kick, clap, glitter hats and an occasional stuttering fill.
  if (s % (menu ? 8 : 4) === 0 || (boss && s === 14)) {
    tone(t, 'sine', 125, 38, .32, .31, band);
    noise(t, 2300, .027, .08, band);
  }
  if (s % 8 === 4 && (!menu || s === 12)) {
    noise(t, 1900, .21, .22, band);
    noise(t + .018, 5100, .15, .12, band);
    tone(t, 'triangle', 203, 140, .15, .095, band);
  }
  if (s % 4 === 2 || (boss && s % 2)) {
    noise(t, 6900, s % 4 === 2 ? .11 : .04, s % 2 ? .032 : .064, band, 'highpass', .23);
  }
  if ((i === 7 || boss && i === 3) && s >= 13) {
    tone(t, 'triangle', 175 - 8 * s + 90, 60, .22, .17, band);
    noise(t, 1200, .08, .11, band);
  }
  if (s % 2 === 0 || (boss && s % 4 === 3)) {
    const bass = root + (s === 10 || s === 6 || (s % 2 && boss) ? 12 : s === 14 ? 7 : 0);
    note(t, bass, u * 3.2, s % 4 ? .19 : .125);
    if (!menu) note(t, bass + 12, u * 2.4, .037, 'sawtooth');
  }
  if (s === 0 || s === 6 || s === 12) {
    for (let k = 1; k < chord.length; k++) {
      const pan = k % 2 ? -.43 : .43;
      note(t + k * .006, chord[k], menu ? 1.4 : .66, .05, 'triangle', pan, .045);
      note(t + .012, chord[k] + .10, .6, .015, 'sawtooth', -pan, .065);
    }
  }
  if (boss || section === 1 || section === 2 || menu) {
    if (!menu || s % 2 === 0) {
      const degree = [1, 3, 2, 4, 3, 2, 4, 3][(menu ? s >> 1 : s) % 8];
      const n = chord[degree] + (s < 8 ? 12 : 0);
      note(t, n, u * 2.5, .052, 'sine', s % 4 ? -.53 : .53);
    }
  }
  if (section !== 2 && !(menu && section === 1)) {
    const phrase = hooks[row];
    for (let k = 0; k < phrase.length; k += 2) {
      if (phrase[k] !== s) continue;
      const n = phrase[k + 1] - (boss || menu ? 12 : 0);
      const length = Math.min(7, (phrase[k + 2] ?? 19) - s) * u;
      note(t, n, length, .105, 'triangle', -.08);
      note(t, n + .07, length, .032, 'square', .08);
      note(t + u * 3, n, .37, .034, 'sine', .52);
    }
  }
}

const cooldowns = { zap: .076, hit: .092, pop: .062, pickup: .072, boom: .13, combo: .2 };
function effect(name, t, v) {
  const pitch = .96 + Math.random() * .08;
  const sweep = (a, b, d, g, wave = 'sine', dt = 0) => tone(t + dt, wave, a, b, d, g * v);
  const chord = (keys, gap = .065, amp = .14) => keys.forEach((key, i) => {
    const f = hz(key);
    sweep(f, f, .32, amp, 'triangle', gap * i);
    sweep(f * 2, f * 2, .14, amp * .33, 'sine', gap * i + .008);
  });
  switch (name) {
    case 'hover': sweep(550, 830, .058, .07); break;
    case 'accept': chord([69, 76]); break;
    case 'back': chord([72, 65]); break;
    case 'start': chord([50, 62, 65, 69, 74, 81], .062); noise(t, 3500, .54, .12 * v); break;
    case 'zap':
      sweep(810 * pitch, 148, .105, .078, 'triangle');
      sweep(1500 * pitch, 350, .066, .025);
      break;
    case 'pop':
      sweep(280 * pitch, 66, .16, .15);
      noise(t, 1080, .112, .14 * v);
      break;
    case 'hit': noise(t, 2200, .05, .09 * v); sweep(135, 85, .09, .09, 'triangle'); break;
    case 'ouch':
      sweep(340, 42, .47, .16, 'sawtooth');
      sweep(367, 58, .54, .16, 'triangle');
      noise(t, 520, .44, .36 * v);
      break;
    case 'boom':
      sweep(138, 29, .8, .37);
      noise(t, 320, .98, .83 * v, output, 'lowpass');
      noise(t + .025, 2100, .45, .26 * v);
      break;
    case 'boss':
      for (let i = 0; i < 3; i++) {
        sweep(125, 248, .38, .14, 'sawtooth', i * .29);
        sweep(66, 122, .43, .23, 'triangle', i * .29);
      }
      break;
    case 'warn': sweep(670, 490, .12, .09, 'triangle'); sweep(670, 490, .12, .09, 'triangle', .12); break;
    case 'pulse':
      sweep(90, 1700, .48, .17, 'triangle');
      sweep(240, 32, .84, .33);
      noise(t, 2800, .92, .36 * v);
      break;
    case 'ready': chord([81, 88, 93], .09, .102); break;
    case 'pickup': sweep(720 * pitch, 1480 * pitch, .1, .085); break;
    case 'heart': chord([72, 76, 79, 84]); break;
    case 'power': chord([62, 69, 74, 77, 81], .048); break;
    case 'clear': chord([65, 69, 72, 77, 81, 84], .07, .107); break;
    case 'combo': chord([74, 81], .045, .088); break;
  }
}
