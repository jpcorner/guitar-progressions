import './styles.css';
import { state, update, subscribe, clampTempo, MIN_BARS, MAX_BARS } from './state.js';
import { diatonicChords } from './theory/keys.js';
import { voicingsFor, pickVoicing } from './guitar/voicings.js';
import { keyButton, keySheet } from './ui/keyPicker.js';
import { tempoControls, tapTempo } from './ui/tempo.js';
import { section } from './ui/section.js';
import { voicingPanel } from './ui/voicingPanel.js';
import { palette } from './ui/palette.js';
import * as audio from './audio/engine.js';

const app = document.getElementById('app');
let keysOpen = false;
let playhead = null; // { bar, beat } while playing

// Chords and their voicings depend only on the key; cache per key.
let cache = { key: null };
function keyData() {
  const key = `${state.rootPc}:${state.mode}`;
  if (cache.key !== key) {
    const chords = diatonicChords(state.rootPc, state.mode);
    cache = { key, chords, voicings: chords.map(voicingsFor) };
  }
  return cache;
}

function voicingFor(deg) {
  const { voicings } = keyData();
  return pickVoicing(voicings[deg], state.voicings[deg]);
}

function render() {
  const { chords, voicings } = keyData();
  const focus = chords[state.focusDeg];
  app.innerHTML = `
    <header class="top">${keyButton(state)}${tempoControls(state)}</header>
    <main class="middle">
      <section class="section">${section(chords, state)}</section>
      <section class="voicing">${voicingPanel(focus, voicings[focus.deg], voicingFor(focus.deg), state.view)}</section>
    </main>
    <footer class="bottom">${palette(chords, state, audio.isPlaying())}</footer>
    ${keysOpen ? keySheet(state) : ''}`;
  showPlayhead();
}

function showPlayhead() {
  app.querySelectorAll('.bar.now').forEach((el) => el.classList.remove('now'));
  app.querySelectorAll('.beats i.on').forEach((el) => el.classList.remove('on'));
  if (!playhead) return;
  const bar = app.querySelectorAll('.bar')[playhead.bar];
  if (!bar) return;
  bar.classList.add('now');
  bar.querySelectorAll('.beats i')[playhead.beat]?.classList.add('on');
}

function auditionDeg(deg) {
  if (!audio.isPlaying()) audio.audition(voicingFor(deg).frets);
}

// ---- Tempo (live updates without a full re-render, so dragging works) ----
function setTempoLive(bpm) {
  state.tempo = clampTempo(bpm);
  audio.setTempo(state.tempo);
  app.querySelector('.bpm-value').textContent = state.tempo;
  app.querySelector('.tempo-slider').value = state.tempo;
}

app.addEventListener('input', (e) => {
  if (e.target.matches('.tempo-slider')) setTempoLive(Number(e.target.value));
});
app.addEventListener('change', (e) => {
  if (e.target.matches('.tempo-slider')) update({ tempo: state.tempo });
});

let holdTimer = null;
function stopHold() {
  if (holdTimer === null) return;
  clearTimeout(holdTimer);
  holdTimer = null;
  update({ tempo: state.tempo });
}
app.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('[data-hold]');
  if (!el) return;
  e.preventDefault();
  const delta = el.dataset.hold === 'tempo-up' ? 1 : -1;
  let delay = 400;
  const step = () => {
    setTempoLive(state.tempo + delta);
    holdTimer = setTimeout(step, delay);
    delay = Math.max(40, delay * 0.8);
  };
  step();
});
window.addEventListener('pointerup', stopHold);
window.addEventListener('pointercancel', stopHold);

// ---- Taps ----
const actions = {
  'open-keys': () => { keysOpen = true; render(); },
  'close-keys': () => { keysOpen = false; render(); },
  'set-root': (el) => { keysOpen = false; update({ rootPc: Number(el.dataset.pc) }); auditionDeg(0); },
  'set-mode': (el) => { update({ mode: el.dataset.mode }); auditionDeg(0); },

  'tap-tempo': () => {
    const bpm = tapTempo();
    if (bpm) update({ tempo: clampTempo(bpm) });
  },

  chord: (el) => {
    const deg = Number(el.dataset.deg);
    const changes = { focusDeg: deg };
    if (state.selectedBar !== null) {
      const bars = [...state.bars];
      bars[state.selectedBar] = { deg };
      const next = state.selectedBar + 1;
      Object.assign(changes, { bars, selectedBar: next < bars.length ? next : null });
    }
    update(changes);
    auditionDeg(deg);
  },

  bar: (el) => {
    const i = Number(el.dataset.bar);
    if (state.selectedBar === i) return update({ selectedBar: null });
    const ref = state.bars[i];
    update(ref ? { selectedBar: i, focusDeg: ref.deg } : { selectedBar: i });
    if (ref) auditionDeg(ref.deg);
  },
  'bars-up': () => {
    if (state.bars.length < MAX_BARS) update({ bars: [...state.bars, null], selectedBar: state.bars.length });
  },
  'bars-down': () => {
    if (state.bars.length <= MIN_BARS) return;
    const bars = state.bars.slice(0, -1);
    update({ bars, selectedBar: state.selectedBar >= bars.length ? null : state.selectedBar });
  },
  'clear-bar': () => {
    if (state.selectedBar === null) return;
    const bars = [...state.bars];
    bars[state.selectedBar] = null;
    update({ bars });
  },
  click: () => update({ click: !state.click }),

  view: (el) => update({ view: el.dataset.view }),
  audition: () => auditionDeg(state.focusDeg),
  'voicing-prev': () => stepVoicing(-1),
  'voicing-next': () => stepVoicing(1),
  'voicing-group': (el) => {
    const list = keyData().voicings[state.focusDeg];
    const v = list.find((x) => x.group === el.dataset.group);
    setVoicing(v);
  },

  play: () => {
    if (audio.isPlaying()) {
      audio.stopLoop();
      playhead = null;
      render();
      return;
    }
    audio.setTempo(state.tempo);
    audio.startLoop(
      (beatCount) => {
        const bar = Math.floor(beatCount / 4) % state.bars.length;
        const beat = beatCount % 4;
        const ref = state.bars[bar];
        return { bar, beat, click: state.click, frets: ref ? voicingFor(ref.deg).frets : null };
      },
      (bar, beat) => {
        if (!audio.isPlaying()) return;
        playhead = { bar, beat };
        showPlayhead();
      },
    );
    render();
  },
};

function stepVoicing(dir) {
  const list = keyData().voicings[state.focusDeg];
  const i = list.indexOf(voicingFor(state.focusDeg));
  setVoicing(list[(i + dir + list.length) % list.length]);
}

function setVoicing(v) {
  update({ voicings: { ...state.voicings, [state.focusDeg]: v.id } });
  auditionDeg(state.focusDeg);
}

app.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  // Audio can only start inside a user gesture.
  await audio.ensureAudio();
  actions[el.dataset.action]?.(el);
});

subscribe(render);
render();
