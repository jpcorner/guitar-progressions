import { keyLabel, rootChoices } from '../theory/keys.js';

export function keyButton(state) {
  return `<button class="key-button" data-action="open-keys" aria-haspopup="dialog">
    ${keyLabel(state.rootPc, state.mode)} <span class="caret">▾</span></button>`;
}

export function keySheet(state) {
  const roots = rootChoices(state.mode)
    .map(
      (r) => `<button class="root ${r.pc === state.rootPc ? 'on' : ''}" data-action="set-root" data-pc="${r.pc}">${r.label}</button>`,
    )
    .join('');
  const mode = (m) =>
    `<button class="seg ${state.mode === m ? 'on' : ''}" data-action="set-mode" data-mode="${m}">${m[0].toUpperCase() + m.slice(1)}</button>`;
  return `<div class="sheet-backdrop" data-action="close-keys"></div>
    <div class="sheet" role="dialog" aria-label="Choose key">
      <div class="sheet-title">Key</div>
      <div class="segmented">${mode('major')}${mode('minor')}</div>
      <div class="root-grid">${roots}</div>
      <button class="done" data-action="close-keys">Done</button>
    </div>`;
}
