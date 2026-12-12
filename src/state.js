// App state with localStorage autosave. Chords are stored by scale degree
// ({ deg }), never by name, so changing key moves the whole section.

const STORAGE_KEY = 'progression-sketchpad:v0';
export const MIN_BARS = 1;
export const MAX_BARS = 8;
export const MIN_BPM = 40;
export const MAX_BPM = 200;

const DEFAULTS = {
  rootPc: 0, // C
  mode: 'major',
  tempo: 80,
  click: true,
  view: 'diagram', // 'diagram' | 'tab'
  // I – V – vi – IV, so Play does something right away.
  bars: [{ deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 3 }],
  selectedBar: null,
  focusDeg: 0, // the chord shown in the voicing panel
  voicings: {}, // deg → voicing id
};

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === 'object') return { ...DEFAULTS, ...saved };
  } catch {}
  return structuredClone(DEFAULTS);
}

export const state = load();
const listeners = new Set();

export function subscribe(fn) {
  listeners.add(fn);
}

export function update(changes) {
  Object.assign(state, typeof changes === 'function' ? changes(state) : changes);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
  listeners.forEach((fn) => fn(state));
}

export const clampTempo = (bpm) => Math.max(MIN_BPM, Math.min(MAX_BPM, Math.round(bpm)));
