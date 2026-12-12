// Synth instruments. No sample files: the guitar is six Karplus-Strong
// plucked strings (one per guitar string), like a real guitar where each
// string sounds one note at a time.
import * as Tone from 'tone';
import { TUNING } from '../guitar/shapes.js';

export function createGuitar(output) {
  const strings = Array.from({ length: 6 }, () => {
    const gain = new Tone.Gain(0.8).connect(output);
    const pluck = new Tone.PluckSynth({
      attackNoise: 1.2,
      dampening: 3800,
      resonance: 0.975,
      release: 1,
    }).connect(gain);
    return { pluck, gain };
  });

  return {
    /**
     * Strum the voicing low to high. `frets` is low E → high e (null = muted).
     */
    strum(frets, time, { velocity = 0.8, spread = 0.018 } = {}) {
      let i = 0;
      frets.forEach((f, s) => {
        if (f === null) return;
        const t = time + i * spread;
        const midi = TUNING[s] + f;
        strings[s].gain.gain.setValueAtTime(velocity, t);
        strings[s].pluck.triggerAttack(Tone.Frequency(midi, 'midi').toFrequency(), t);
        i++;
      });
    },
  };
}

export function createClick(output) {
  const synth = new Tone.MembraneSynth({
    pitchDecay: 0.008,
    octaves: 2,
    envelope: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.02 },
    volume: -10,
  }).connect(output);
  return {
    tick(time, accent) {
      synth.triggerAttackRelease(accent ? 'C6' : 'G5', 0.03, time, accent ? 1 : 0.6);
    },
  };
}
