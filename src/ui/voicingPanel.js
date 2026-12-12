import { GROUPS } from '../guitar/voicings.js';
import { voicingToTab } from '../guitar/tab.js';
import { chordDiagramSvg } from './chordDiagram.js';
import { FUNCTION_INFO } from '../theory/keys.js';

export function voicingPanel(chord, list, current, view) {
  const index = list.indexOf(current);
  const groups = GROUPS.filter((g) => list.some((v) => v.group === g.id))
    .map(
      (g) => `<button class="chip ${current.group === g.id ? 'on' : ''}" data-action="voicing-group" data-group="${g.id}">${g.label}</button>`,
    )
    .join('');
  const body =
    view === 'tab'
      ? `<pre class="tab" aria-label="Tab">${voicingToTab(current)}</pre>`
      : chordDiagramSvg(current, `fn-${chord.fn}`);
  const fn = FUNCTION_INFO[chord.fn];

  return `<div class="voicing-head">
      <div class="voicing-chord fn-${chord.fn}">
        <span class="vc-name">${chord.display}</span>
        <span class="vc-numeral">${chord.numeral}</span>
        <span class="vc-fn" title="${fn.theory}">${fn.label}</span>
      </div>
      <div class="segmented small-seg">
        <button class="seg ${view === 'diagram' ? 'on' : ''}" data-action="view" data-view="diagram">Diagram</button>
        <button class="seg ${view === 'tab' ? 'on' : ''}" data-action="view" data-view="tab">Tab</button>
      </div>
    </div>
    <div class="chips">${groups}</div>
    <div class="voicing-body">
      <button class="nav" data-action="voicing-prev" aria-label="Previous voicing">‹</button>
      <button class="shape" data-action="audition" aria-label="Play this voicing">${body}</button>
      <button class="nav" data-action="voicing-next" aria-label="Next voicing">›</button>
    </div>
    <div class="voicing-label">${current.label} <span class="count">${index + 1}/${list.length}</span></div>`;
}
