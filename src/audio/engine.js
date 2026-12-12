// Tone.js setup, mobile audio unlock, the looping transport and tempo.
import * as Tone from 'tone';
import { createGuitar, createClick } from './instruments.js';

let guitar, click, ready = null;
let loopId = null;
let wakeLock = null;

// iOS mutes Web Audio when the ring/silent switch is on. Safari 17+ has
// navigator.audioSession; older versions need a looping silent <audio>
// element to move the page into the "playback" audio category.
function unlockIOSAudio() {
  if (navigator.audioSession) {
    try { navigator.audioSession.type = 'playback'; } catch {}
    return;
  }
  const el = document.createElement('audio');
  el.setAttribute('x-webkit-airplay', 'deny');
  el.loop = true;
  el.src = silentWavUrl();
  el.play().catch(() => {});
}

function silentWavUrl() {
  const rate = 8000, samples = rate / 2;
  const buf = new ArrayBuffer(44 + samples);
  const v = new DataView(buf);
  const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + samples, true); str(8, 'WAVEfmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate, true);
  v.setUint16(32, 1, true); v.setUint16(34, 8, true);
  str(36, 'data'); v.setUint32(40, samples, true);
  for (let i = 0; i < samples; i++) v.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

/** Must be called from a tap/click handler. */
export function ensureAudio() {
  ready ??= setup();
  return ready;
}

async function setup() {
  unlockIOSAudio();
  await Tone.start();
  const master = new Tone.Volume(-4).toDestination();
  const reverb = new Tone.Reverb({ decay: 1.8, wet: 0.18 }).connect(master);
  const tone = new Tone.Filter(5200, 'lowpass').connect(reverb);
  guitar = createGuitar(tone);
  click = createClick(master);
  Tone.getContext().lookAhead = 0.05;
}

export function audition(frets) {
  if (!guitar) return;
  guitar.strum(frets, Tone.now() + 0.01, { velocity: 0.9 });
}

export function setTempo(bpm) {
  Tone.getTransport().bpm.value = bpm;
}

export function isPlaying() {
  return Tone.getTransport().state === 'started';
}

/**
 * Start looping. `getStep(beatIndex)` is called on every beat with the
 * absolute beat count and returns { frets, bar, beat, click } so edits made
 * while playing are heard on the next beat. `onBeat(bar, beat)` runs in
 * sync with the audio, for UI highlighting.
 */
export function startLoop(getStep, onBeat) {
  const transport = Tone.getTransport();
  if (loopId !== null) transport.clear(loopId);
  let beatCount = 0;
  loopId = transport.scheduleRepeat((time) => {
    const step = getStep(beatCount++);
    if (step.click) click.tick(time, step.beat === 0);
    if (step.frets) {
      guitar.strum(step.frets, time, { velocity: step.beat === 0 ? 0.9 : 0.55 });
    }
    Tone.getDraw().schedule(() => onBeat(step.bar, step.beat), time);
  }, '4n', 0);
  transport.start('+0.05');
  keepAwake(true);
}

export function stopLoop() {
  const transport = Tone.getTransport();
  transport.stop();
  if (loopId !== null) transport.clear(loopId);
  loopId = null;
  keepAwake(false);
}

async function keepAwake(on) {
  if (!('wakeLock' in navigator)) return;
  try {
    if (on && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => (wakeLock = null));
    } else if (!on && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch {}
}

// The browser drops the wake lock when the tab is hidden; take it back.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && isPlaying()) keepAwake(true);
});
