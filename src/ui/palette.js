export function palette(chords, state, playing) {
  const buttons = chords
    .map(
      (c) => `<button class="chord fn-${c.fn} ${state.focusDeg === c.deg ? 'focus' : ''}" data-action="chord" data-deg="${c.deg}" aria-label="${c.display}, ${c.numeral}, ${c.fn}">
        <span class="chord-name">${c.display}</span><span class="numeral">${c.numeral}</span></button>`,
    )
    .join('');
  return `<div class="palette">${buttons}
    <button class="play ${playing ? 'on' : ''}" data-action="play" aria-label="${playing ? 'Stop' : 'Play'}">${playing ? '■' : '▶'}</button>
  </div>
  <div class="legend"><span class="fn-home">home</span><span class="fn-away">away</span><span class="fn-tension">tension</span></div>`;
}
