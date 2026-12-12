// Chord box as SVG: strings vertical (low E on the left), frets horizontal.
// Dots are labelled with the chord tone they play (R, 3, 5...).
const W = 220, H = 250;
const LEFT = 40, RIGHT = 190, TOP = 50, ROWS = 5, ROW_H = 38;

export function chordDiagramSvg(voicing, fnClass) {
  const played = voicing.frets.filter((f) => f !== null && f > 0);
  const maxFret = played.length ? Math.max(...played) : 0;
  const minFret = played.length ? Math.min(...played) : 1;
  const base = maxFret <= ROWS ? 1 : minFret; // first fret shown
  const gap = (RIGHT - LEFT) / 5;
  const x = (s) => LEFT + s * gap;
  const y = (row) => TOP + row * ROW_H;
  const out = [];

  // Frets and nut
  for (let r = 0; r <= ROWS; r++) {
    const thick = r === 0 && base === 1;
    out.push(
      `<line x1="${LEFT}" x2="${RIGHT}" y1="${y(r)}" y2="${y(r)}" class="${thick ? 'nut' : 'fret'}"/>`,
    );
  }
  if (base > 1) {
    out.push(`<text x="${LEFT - 12}" y="${y(0) + ROW_H / 2 + 6}" class="fret-label" text-anchor="end">${base}fr</text>`);
  }
  // Strings
  for (let s = 0; s < 6; s++) {
    out.push(`<line x1="${x(s)}" x2="${x(s)}" y1="${y(0)}" y2="${y(ROWS)}" class="string"/>`);
  }
  // Barre
  if (voicing.barre) {
    const row = voicing.barre - base;
    const first = voicing.frets.findIndex((f) => f === voicing.barre);
    out.push(
      `<rect x="${x(first) - 13}" y="${y(row) + ROW_H / 2 - 13}" width="${x(5) - x(first) + 26}" height="26" rx="13" class="barre ${fnClass}"/>`,
    );
  }
  // Muted / open markers and dots
  voicing.frets.forEach((f, s) => {
    const tone = voicing.tones[s];
    if (f === null) {
      out.push(`<text x="${x(s)}" y="${TOP - 14}" class="mark" text-anchor="middle">×</text>`);
    } else if (f === 0) {
      out.push(`<circle cx="${x(s)}" cy="${TOP - 20}" r="9" class="open ${tone === 'R' ? 'root' : ''}"/>`);
      out.push(`<text x="${x(s)}" y="${TOP - 15.5}" class="open-label" text-anchor="middle">${tone}</text>`);
    } else {
      const cy = y(f - base) + ROW_H / 2;
      out.push(`<circle cx="${x(s)}" cy="${cy}" r="14" class="dot ${fnClass} ${tone === 'R' ? 'root' : ''}"/>`);
      out.push(`<text x="${x(s)}" y="${cy + 5}" class="dot-label" text-anchor="middle">${tone}</text>`);
    }
  });
  // String names
  ['E', 'A', 'D', 'G', 'B', 'e'].forEach((n, s) =>
    out.push(`<text x="${x(s)}" y="${y(ROWS) + 24}" class="string-name" text-anchor="middle">${n}</text>`),
  );

  return `<svg viewBox="0 0 ${W} ${H}" class="diagram" role="img" aria-label="Chord diagram">${out.join('')}</svg>`;
}
