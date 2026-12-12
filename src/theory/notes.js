// Pitch spelling. A note is { letter: 0-6 (C..B), acc: -2..2 }.
// Spelling by letter (not just pitch class) is what keeps F# major's
// seventh chord as E#° instead of F°.

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];

export const mod12 = (n) => ((n % 12) + 12) % 12;

export function pcOf(note) {
  return mod12(LETTER_PC[note.letter] + note.acc);
}

/** Spell the pitch class `pc` using the given letter. */
export function spellWithLetter(letter, pc) {
  let acc = mod12(pc - LETTER_PC[letter]);
  if (acc > 6) acc -= 12;
  return { letter, acc };
}

/** ASCII name, e.g. "F#", "Bb", "Cb". */
export function noteName(note) {
  const acc = note.acc > 0 ? '#'.repeat(note.acc) : 'b'.repeat(-note.acc);
  return LETTERS[note.letter] + acc;
}

/** Display name with real accidentals, e.g. "F♯". */
export function prettyName(note) {
  const acc = note.acc > 0 ? '♯'.repeat(note.acc) : '♭'.repeat(-note.acc);
  return LETTERS[note.letter] + acc;
}

export function parseNote(name) {
  const letter = LETTERS.indexOf(name[0].toUpperCase());
  if (letter < 0) throw new Error(`Bad note: ${name}`);
  let acc = 0;
  for (const ch of name.slice(1)) acc += ch === '#' ? 1 : ch === 'b' ? -1 : 0;
  return { letter, acc };
}
