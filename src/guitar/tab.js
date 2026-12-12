import { STRING_NAMES } from './shapes.js';

/** Voicing → text tab, high e on top. */
export function voicingToTab(voicing) {
  const cells = voicing.frets.map((f) => (f === null ? 'x' : String(f)));
  const width = Math.max(...cells.map((c) => c.length));
  return cells
    .map((c, s) => `${STRING_NAMES[s]}|--${c.padEnd(width, '-')}--|`)
    .reverse()
    .join('\n');
}
