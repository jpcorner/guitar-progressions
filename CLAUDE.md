# Progression sketchpad

Phone-first single-page web app (Vite + plain JS modules + Tone.js). No backend. DESIGN.md is the living plan: keep its decisions log current when a decision is made.

## Layout
- `src/theory/`: spelling, keys, diatonic chords, numerals, function. Pure, tested.
- `src/guitar/`: open-chord list, movable shapes, voicing generator, text tab. Pure, tested.
- `src/audio/`: Tone.js engine (unlock, loop, tempo, wake lock) and synth instruments.
- `src/ui/`: functions that return HTML strings; `src/main.js` renders and handles taps via `data-action`.
- `src/state.js`: single state object, autosaved to localStorage.

## Conventions
- Store chords by scale degree (`{ deg }`), never by name; resolve names from the key at render time.
- Spell notes by letter (F# major's vii° is E#°, not F°).
- Phone first: portrait, tap targets 44px or larger, the chord palette stays in the bottom thumb zone, dark theme.
- Deploys via Cloudflare Workers Builds using `wrangler.jsonc`; keep its `name` matching the Worker (`guitar-progressions`).
- Before pushing: `npm test` and `npm run build`; for UI changes, check a phone-size screenshot (375×667 and 390×664).
