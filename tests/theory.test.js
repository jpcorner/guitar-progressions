import { describe, it, expect } from 'vitest';
import { diatonicChords, scaleNotes, MODES, keyLabel } from '../src/theory/keys.js';
import { pcOf, noteName } from '../src/theory/notes.js';

const names = (rootPc, mode) => diatonicChords(rootPc, mode).map((c) => c.name);
const numerals = (rootPc, mode) => diatonicChords(rootPc, mode).map((c) => c.numeral);

describe('scales', () => {
  for (const mode of Object.keys(MODES))
    for (let pc = 0; pc < 12; pc++)
      it(`${keyLabel(pc, mode)} uses each letter once with the right pitches`, () => {
        const notes = scaleNotes(pc, mode);
        expect(new Set(notes.map((n) => n.letter)).size).toBe(7);
        notes.forEach((n, i) => expect(pcOf(n)).toBe((pc + MODES[mode].intervals[i]) % 12));
        notes.forEach((n) => expect(Math.abs(n.acc)).toBeLessThanOrEqual(1));
      });
});

describe('diatonic chords', () => {
  it('C major', () => {
    expect(names(0, 'major')).toEqual(['C', 'Dm', 'Em', 'F', 'G', 'Am', 'Bdim']);
    expect(numerals(0, 'major')).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']);
  });
  it('A minor', () => {
    expect(names(9, 'minor')).toEqual(['Am', 'Bdim', 'C', 'Dm', 'Em', 'F', 'G']);
    expect(numerals(9, 'minor')).toEqual(['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII']);
  });
  it('spells F# major by letter', () => {
    expect(names(6, 'major')).toEqual(['F#', 'G#m', 'A#m', 'B', 'C#', 'D#m', 'E#dim']);
  });
  it('spells Eb minor by letter', () => {
    expect(names(3, 'minor')).toEqual(['Ebm', 'Fdim', 'Gb', 'Abm', 'Bbm', 'Cb', 'Db']);
  });
  it('uses sharp-side minors where that is conventional', () => {
    expect(noteName(scaleNotes(8, 'minor')[0])).toBe('G#');
    expect(noteName(scaleNotes(1, 'minor')[0])).toBe('C#');
    expect(noteName(scaleNotes(1, 'major')[0])).toBe('Db');
  });
  it('tags function', () => {
    expect(diatonicChords(0, 'major').map((c) => c.fn)).toEqual([
      'home', 'away', 'home', 'away', 'tension', 'home', 'tension',
    ]);
  });
});
