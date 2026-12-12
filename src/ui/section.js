import { MIN_BARS, MAX_BARS } from '../state.js';

export function section(chordsByDeg, state) {
  const bars = state.bars
    .map((ref, i) => {
      const c = ref ? chordsByDeg[ref.deg] : null;
      const sel = state.selectedBar === i ? 'selected' : '';
      return `<button class="bar ${c ? `fn-${c.fn}` : 'empty'} ${sel}" data-action="bar" data-bar="${i}" aria-label="Bar ${i + 1}${c ? `: ${c.display}` : ', empty'}">
        <span class="bar-num">${i + 1}</span>
        <span class="bar-chord">${c ? c.display : '+'}</span>
        <span class="bar-numeral">${c ? c.numeral : ''}</span>
        <span class="beats"><i></i><i></i><i></i><i></i></span>
      </button>`;
    })
    .join('');
  const sel = state.selectedBar;
  return `<div class="section-head">
      <span class="section-title">Verse</span>
      <button class="small icon-sm" data-action="bars-down" ${state.bars.length <= MIN_BARS ? 'disabled' : ''} aria-label="Fewer bars">−</button>
      <span class="bar-count">${state.bars.length} bars</span>
      <button class="small icon-sm" data-action="bars-up" ${state.bars.length >= MAX_BARS ? 'disabled' : ''} aria-label="More bars">+</button>
      <button class="small push" data-action="clear-bar" ${sel === null || !state.bars[sel] ? 'disabled' : ''}>Clear</button>
      <button class="small ${state.click ? 'on' : ''}" data-action="click" aria-pressed="${state.click}">Click</button>
    </div>
    <div class="bars">${bars}</div>
    <div class="hint">${
      sel === null ? 'Tap a bar to fill it, or tap chords to hear them' : `Bar ${sel + 1} selected · tap a chord to put it there`
    }</div>`;
}
