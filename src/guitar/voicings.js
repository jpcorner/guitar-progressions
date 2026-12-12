// Every playable voicing for a chord: open shape, E- and A-shape barres,
// and close-voiced triads on each set of three adjacent strings.
import { TUNING, MAX_FRET, OPEN_CHORDS, MOVABLE } from './shapes.js';
import { mod12 } from '../theory/notes.js';

const INVERSIONS = ['root position', '1st inversion', '2nd inversion'];

// Triad string sets, named by guitar string numbers (1 = high e).
// `low` is the index of the lowest string in TUNING.
export const TRIAD_SETS = [
  { id: 't1', strings: '1–3', low: 3 },
  { id: 't2', strings: '2–4', low: 2 },
  { id: 't3', strings: '3–5', low: 1 },
  { id: 't4', strings: '4–6', low: 0 },
];

export const GROUPS = [
  { id: 'open', label: 'Open' },
  { id: 'E', label: 'E shape' },
  { id: 'A', label: 'A shape' },
  ...TRIAD_SETS.map((s) => ({ id: s.id, label: `Triad ${s.strings}` })),
];

export function midiNotes(frets) {
  return frets.flatMap((f, s) => (f === null ? [] : [TUNING[s] + f]));
}

function make(chord, frets, extra) {
  const base = {
    frets,
    notes: midiNotes(frets),
    // Chord-tone label (R, 3, 5...) for each string, for the diagram dots.
    tones: frets.map((f, s) =>
      f === null ? null : chord.toneLabels[chord.pcs.indexOf(mod12(TUNING[s] + f))],
    ),
  };
  return { ...base, ...extra };
}

function openVoicing(chord) {
  const shape = OPEN_CHORDS[`${chord.rootPc}:${chord.quality}`];
  if (!shape) return [];
  const label = shape.note ? `Open (${shape.note})` : 'Open';
  return [make(chord, shape.frets, { id: 'open', group: 'open', label })];
}

function movableVoicings(chord) {
  const out = [];
  for (const [name, shape] of Object.entries(MOVABLE)) {
    const def = shape[chord.quality];
    if (!def) continue;
    let r = mod12(chord.rootPc - TUNING[shape.rootString]);
    // At fret 0 the barre shapes are just the open E/A chords.
    if (r === 0 && def.barre) r = 12;
    const frets = def.offsets.map((o) => (o === null ? null : o + r));
    if (Math.max(...frets.filter((f) => f !== null)) > MAX_FRET) continue;
    const where = r === 0 ? 'open position' : `fret ${r}`;
    out.push(
      make(chord, frets, {
        id: name,
        group: name,
        label: `${name} shape · ${where}`,
        barre: def.barre && r > 0 ? r : null,
      }),
    );
  }
  return out;
}

function fretsFor(string, pc) {
  const out = [];
  for (let f = 0; f <= MAX_FRET; f++) if (mod12(TUNING[string] + f) === pc) out.push(f);
  return out;
}

function triadVoicings(chord) {
  const out = [];
  for (const set of TRIAD_SETS) {
    for (let inv = 0; inv < 3; inv++) {
      const order = [0, 1, 2].map((i) => chord.pcs[(inv + i) % 3]);
      const found = [];
      for (const f0 of fretsFor(set.low, order[0]))
        for (const f1 of fretsFor(set.low + 1, order[1]))
          for (const f2 of fretsFor(set.low + 2, order[2])) {
            const fs = [f0, f1, f2];
            const m = fs.map((f, i) => TUNING[set.low + i] + f);
            const close = m[0] < m[1] && m[1] < m[2] && m[2] - m[0] < 12;
            const span = Math.max(...fs) - Math.min(...fs);
            if (close && span <= 4 && Math.min(...fs) <= 12) found.push(fs);
          }
      found.sort((a, b) => Math.min(...a) - Math.min(...b));
      found.forEach((fs, n) => {
        const frets = Array(6).fill(null);
        fs.forEach((f, i) => (frets[set.low + i] = f));
        out.push(
          make(chord, frets, {
            id: `${set.id}-${inv}-${n}`,
            group: set.id,
            inversion: inv,
            label: `Triad · strings ${set.strings} · ${INVERSIONS[inv]}`,
          }),
        );
      });
    }
    // Within a string set, walk up the neck.
    const start = out.findIndex((v) => v.group === set.id);
    const sorted = out.slice(start).sort((a, b) => lowestFret(a) - lowestFret(b));
    out.splice(start, sorted.length, ...sorted);
  }
  return out;
}

export function lowestFret(v) {
  return Math.min(...v.frets.filter((f) => f !== null));
}

export function voicingsFor(chord) {
  return [...openVoicing(chord), ...movableVoicings(chord), ...triadVoicings(chord)];
}

/** Pick the saved voicing by id, falling back to the same group, then the default. */
export function pickVoicing(list, id) {
  if (id) {
    const exact = list.find((v) => v.id === id);
    if (exact) return exact;
    const group = id.split('-')[0];
    const sameGroup = list.find((v) => v.group === group);
    if (sameGroup) return sameGroup;
  }
  return defaultVoicing(list);
}

export function defaultVoicing(list) {
  const open = list.find((v) => v.group === 'open');
  if (open) return open;
  const shapes = list.filter((v) => v.group === 'E' || v.group === 'A');
  if (shapes.length) return shapes.reduce((a, b) => (lowestFret(b) < lowestFret(a) ? b : a));
  return list[0];
}
