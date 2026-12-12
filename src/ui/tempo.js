import { MIN_BPM, MAX_BPM } from '../state.js';

export function tempoControls(state) {
  return `<div class="tempo">
    <button class="icon" data-hold="tempo-down" aria-label="Slower">−</button>
    <div class="bpm"><span class="bpm-value">${state.tempo}</span><span class="bpm-unit">BPM</span></div>
    <button class="icon" data-hold="tempo-up" aria-label="Faster">+</button>
    <button class="tap" data-action="tap-tempo">Tap</button>
  </div>
  <input class="tempo-slider" type="range" min="${MIN_BPM}" max="${MAX_BPM}" value="${state.tempo}" aria-label="Tempo">`;
}

// Tap tempo: average the last few intervals; reset after a 2 s pause.
let taps = [];
export function tapTempo(now = performance.now()) {
  if (taps.length && now - taps[taps.length - 1] > 2000) taps = [];
  taps.push(now);
  taps = taps.slice(-5);
  if (taps.length < 2) return null;
  const gaps = taps.slice(1).map((t, i) => t - taps[i]);
  return 60000 / (gaps.reduce((a, b) => a + b) / gaps.length);
}
