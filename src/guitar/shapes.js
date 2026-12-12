// Standard tuning, low E (index 0, string 6) to high E (index 5, string 1).
export const TUNING = [40, 45, 50, 55, 59, 64]; // MIDI
export const STRING_NAMES = ['E', 'A', 'D', 'G', 'B', 'e'];
export const MAX_FRET = 15;

// Hand-picked open chords, keyed by "rootPc:quality". null = muted string.
export const OPEN_CHORDS = {
  '0:maj': { frets: [null, 3, 2, 0, 1, 0] }, // C
  '2:maj': { frets: [null, null, 0, 2, 3, 2] }, // D
  '2:min': { frets: [null, null, 0, 2, 3, 1] }, // Dm
  '4:maj': { frets: [0, 2, 2, 1, 0, 0] }, // E
  '4:min': { frets: [0, 2, 2, 0, 0, 0] }, // Em
  '5:maj': { frets: [null, null, 3, 2, 1, 1], note: 'small F' }, // F
  '7:maj': { frets: [3, 2, 0, 0, 0, 3] }, // G
  '9:maj': { frets: [null, 0, 2, 2, 2, 0] }, // A
  '9:min': { frets: [null, 0, 2, 2, 1, 0] }, // Am
};

// Movable shapes as offsets from the root fret r. null = muted.
// `barre` marks a full first-finger barre for the diagram.
export const MOVABLE = {
  E: {
    rootString: 0,
    maj: { offsets: [0, 2, 2, 1, 0, 0], barre: true },
    min: { offsets: [0, 2, 2, 0, 0, 0], barre: true },
    dim: { offsets: [0, 1, 2, 0, null, null], barre: false },
  },
  A: {
    rootString: 1,
    maj: { offsets: [null, 0, 2, 2, 2, 0], barre: true },
    min: { offsets: [null, 0, 2, 2, 1, 0], barre: true },
    dim: { offsets: [null, 0, 1, 2, 1, null], barre: false },
  },
};
