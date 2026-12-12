// Keys, diatonic chords, Roman numerals and chord function.
import { parseNote, pcOf, spellWithLetter, noteName, prettyName, mod12 } from './notes.js';

export const MODES = {
  major: { label: 'major', intervals: [0, 2, 4, 5, 7, 9, 11] },
  minor: { label: 'minor', intervals: [0, 2, 3, 5, 7, 8, 10] },
};

// One conventional spelling per root pitch class, per mode
// (fewest accidentals; F# major and Eb minor for the six-accidental keys).
const ROOT_NAMES = {
  major: ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'],
  minor: ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'],
};

export function rootNote(rootPc, mode) {
  return parseNote(ROOT_NAMES[mode][mod12(rootPc)]);
}

export function keyLabel(rootPc, mode) {
  return `${prettyName(rootNote(rootPc, mode))} ${MODES[mode].label}`;
}

export function rootChoices(mode) {
  return ROOT_NAMES[mode].map((name, pc) => ({ pc, label: prettyName(parseNote(name)) }));
}

/** The seven spelled notes of the scale. */
export function scaleNotes(rootPc, mode) {
  const root = rootNote(rootPc, mode);
  return MODES[mode].intervals.map((iv, i) =>
    spellWithLetter((root.letter + i) % 7, mod12(rootPc + iv)),
  );
}

export const QUALITIES = {
  maj: { intervals: [0, 4, 7], suffix: '', degrees: ['R', '3', '5'] },
  min: { intervals: [0, 3, 7], suffix: 'm', degrees: ['R', '♭3', '5'] },
  dim: { intervals: [0, 3, 6], suffix: '°', degrees: ['R', '♭3', '♭5'] },
  aug: { intervals: [0, 4, 8], suffix: '+', degrees: ['R', '3', '♯5'] },
};

function qualityFromThirds(third, fifth) {
  if (third === 4 && fifth === 7) return 'maj';
  if (third === 3 && fifth === 7) return 'min';
  if (third === 3 && fifth === 6) return 'dim';
  if (third === 4 && fifth === 8) return 'aug';
  throw new Error(`Unknown triad ${third}/${fifth}`);
}

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

// Chord function, in plain words. Index = scale degree.
const FUNCTIONS = {
  major: ['home', 'away', 'home', 'away', 'tension', 'home', 'tension'],
  minor: ['home', 'away', 'home', 'away', 'tension', 'away', 'tension'],
};

export const FUNCTION_INFO = {
  home: { label: 'home', theory: 'tonic' },
  away: { label: 'away', theory: 'predominant' },
  tension: { label: 'tension', theory: 'dominant' },
};

/**
 * Resolve a chord reference ({ deg } for now; room for accidentals and
 * quality overrides later) into a full chord in the given key.
 */
export function resolveChord(ref, rootPc, mode) {
  const { intervals } = MODES[mode];
  const notes = scaleNotes(rootPc, mode);
  const d = ref.deg;
  const third = mod12(intervals[(d + 2) % 7] - intervals[d]);
  const fifth = mod12(intervals[(d + 4) % 7] - intervals[d]);
  const quality = ref.quality ?? qualityFromThirds(third, fifth);
  const root = notes[d];
  const q = QUALITIES[quality];
  const rootPcValue = pcOf(root);

  let numeral = NUMERALS[d];
  if (quality === 'min' || quality === 'dim') numeral = numeral.toLowerCase();
  if (quality === 'dim') numeral += '°';
  if (quality === 'aug') numeral += '+';

  return {
    ref,
    deg: d,
    quality,
    root,
    rootPc: rootPcValue,
    name: noteName(root) + q.suffix.replace('°', 'dim'),
    display: prettyName(root) + q.suffix,
    numeral,
    fn: FUNCTIONS[mode][d],
    pcs: q.intervals.map((iv) => mod12(rootPcValue + iv)),
    toneLabels: q.degrees,
  };
}

export function diatonicChords(rootPc, mode) {
  return [0, 1, 2, 3, 4, 5, 6].map((deg) => resolveChord({ deg }, rootPc, mode));
}
