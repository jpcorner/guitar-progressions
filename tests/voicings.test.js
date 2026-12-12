import { describe, it, expect } from 'vitest';
import { diatonicChords, MODES, keyLabel } from '../src/theory/keys.js';
import { voicingsFor, defaultVoicing, pickVoicing, TRIAD_SETS } from '../src/guitar/voicings.js';
import { voicingToTab } from '../src/guitar/tab.js';
import { mod12 } from '../src/theory/notes.js';

const pcsOf = (v) => [...new Set(v.notes.map(mod12))].sort((a, b) => a - b);

for (const mode of Object.keys(MODES))
  for (let pc = 0; pc < 12; pc++)
    describe(keyLabel(pc, mode), () => {
      for (const chord of diatonicChords(pc, mode)) {
        const list = voicingsFor(chord);
        it(`${chord.name}: every voicing sounds exactly the chord tones`, () => {
          const want = [...chord.pcs].sort((a, b) => a - b);
          for (const v of list) {
            expect(pcsOf(v), v.label).toEqual(want);
            expect(v.tones.every((t, s) => (t === null) === (v.frets[s] === null))).toBe(true);
            for (const f of v.frets) if (f !== null) expect(f).toBeLessThanOrEqual(15);
          }
        });
        it(`${chord.name}: has all three inversions on every string set`, () => {
          for (const set of TRIAD_SETS)
            for (let inv = 0; inv < 3; inv++)
              expect(list.some((v) => v.group === set.id && v.inversion === inv)).toBe(true);
        });
        it(`${chord.name}: has a full-size default voicing`, () => {
          const d = defaultVoicing(list);
          expect(d.group === 'open' || d.group === 'E' || d.group === 'A').toBe(true);
          expect(new Set(list.map((v) => v.id)).size).toBe(list.length);
        });
      }
    });

describe('open shapes and tab', () => {
  const [C] = diatonicChords(0, 'major');
  it('C major defaults to the open C', () => {
    expect(defaultVoicing(voicingsFor(C)).frets).toEqual([null, 3, 2, 0, 1, 0]);
  });
  it('falls back to the same group when an id is missing', () => {
    const [D] = diatonicChords(2, 'major');
    expect(pickVoicing(voicingsFor(D), 't1-2-9').group).toBe('t1');
  });
  it('renders text tab high e first', () => {
    expect(voicingToTab(defaultVoicing(voicingsFor(C)))).toBe(
      ['e|--0--|', 'B|--1--|', 'G|--0--|', 'D|--2--|', 'A|--3--|', 'E|--x--|'].join('\n'),
    );
  });
});
