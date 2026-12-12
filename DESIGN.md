# Progression sketchpad — design doc

Dec 12, 2026 · @Josh

## Pitch and goals

Progression sketchpad is a phone-first tool that turns a chord loop into a song: a verse, chorus and bridge that each sound different but clearly belong together.

Looping a progression and noodling over it is the easy part. Knowing how the chorus should differ from the verse is the hard part. The app makes that contrast audible and explains it in plain words.

- Get from one progression to a full verse/chorus/bridge sketch in one sitting
- Learn chord function by hearing it, not by reading theory first
- Produce a chord sheet that reads cleanly on a phone at the guitar
- Feed straight into looper practice and real songwriting

## Core loop

A session goes from one loop to a playable song sketch in six steps.

1. Pick a key, major or minor, and a tempo.
2. Build the verse by tapping chords from the key's palette. It loops as you build.
3. Add a chorus. The app offers three contrast moves; audition each, keep one, tweak it.
4. Add a bridge the same way, with bridge-specific moves (leave the home chord, set up the return).
5. Arrange the sections, such as V-C-V-C-B-C, and set bar counts.
6. Play the whole song with a count-in and sing over it, or open the chord sheet.

## MVP features

The first real version needs eight things; everything else waits.

- **Key picker:** major and natural minor, any root
- **Chord palette:** the key's seven chords as names plus Roman numerals; long-press for sus2, sus4, 7 and power-chord variants
- **Borrowed row:** a second palette row with common outside chords (bVII, bVI, iv)
- **Section editor:** up to 8 bars per section, one or two chords per bar
- **Playback:** strummed or piano tone, metronome click, loop one section or play the whole song
- **Contrast suggestions:** three per new section, each with a one-line reason
- **Arranger:** drag sections into song order
- **Chord sheet:** chord names over lyric lines, narrow enough to fit a phone without wrapping; lyrics editable in place

## Theory engine

The engine knows a short list of contrast moves and explains each one by what it does to the ear, not by its textbook name.

| Move | What it does | Best for |
| --- | --- | --- |
| Start somewhere else | Verse opens on I, chorus opens on IV or vi | Chorus |
| Change the pace | Chords change every bar in one section, every two beats in the other | Chorus |
| Relative switch | Minor-key verse, chorus in the relative major (or the reverse) | Chorus |
| Borrow a chord | Drop in bVII or iv for an outside, rock-flavored color | Chorus, bridge |
| Avoid home | Leave the I chord out entirely so the section floats | Bridge |
| Set up the return | End on V so the last chorus lands hard | Bridge |
| Climbing bass | Chords whose roots walk upward step by step | Pre-chorus, bridge |

Two supporting features make the "why" visible:

- **Function tags:** each chord shows home, away or tension (tonic, predominant, dominant), with one plain sentence on tap
- **Transpose and capo:** move the whole song to a singable key; show capo shapes for the chords you already know

## Phone UX

The app is built for a phone propped on a music stand or a knee, with a guitar in your hands.

- Portrait first; landscape only for the play-along view
- Chord palette sits in the bottom thumb zone with large tap targets
- Chord sheets never wrap: short lines, chord names sized to the screen width
- Play-along mode shows the current chord huge and the next chord small, with a count-in
- Screen stays awake during playback
- Dark theme by default

## Tech approach

A single-page web app with no backend, built and deployed the same way as the pool roguelike.

- **Workflow:** GitHub repo, Claude Code from phone or laptop, auto-deploy to Cloudflare Pages
- **Audio:** Tone.js for sampled guitar and piano sounds and tight loop timing
- **Theory:** a small JavaScript module (or the Tonal library) for keys, chords, Roman numerals and transposition
- **Storage:** songs saved in the browser, with export to text or JSON
- **Install:** works as a home-screen app (PWA) so it opens like a native app

## Milestones

Each milestone ends with something you can pick up a guitar and play along to.

1. **v0, one loop:** key picker, chord palette, one section that loops with sound
2. **v1, song shape:** multiple sections, contrast suggestions, arranger, full-song playback
3. **v2, at the guitar:** chord sheet with lyrics, play-along mode, save and export
4. **v3, polish:** chord variants, borrowed row, transpose and capo, home-screen install

## Later ideas and open questions

Later ideas, once the MVP feels good:

- **Melody hints:** highlight which scale notes sit best over each chord, for finding vocal lines
- **Strum and picking patterns:** a pattern editor that doubles as alternate-picking practice
- **Start from a favorite:** type in the chords of a song you love and use it as a template
- **Backing-track export:** render a section to audio to load into the looper
- **Record over it:** capture a rough vocal or guitar take on top of playback

Open questions:

- [x] Start straight in a Claude Code repo, or build a quick v0 prototype here first? *Straight in the repo.*
- [x] Playback sound: strummed guitar, piano, or both? *Plucked synth guitar for now; samples later.*
- [ ] Roman numerals always visible, or behind a toggle?
- [x] Which keys and tempos do most of your songs sit in, for good defaults? *Open on C major at 80 BPM.*

## Decisions log

- **v0 scope:** key picker, diatonic palette (names, numerals, function colors), tempo, one looping section of 1–8 bars, and voicings for every palette chord (open, E/A-shape barres, triads on all four string sets in every inversion).
- **Voicing display:** chord diagrams by default, with a toggle to text tab.
- **Build:** Vite, plain JavaScript modules, no framework.
- **Chords are stored by scale degree, not name,** so changing key moves the whole song.
- **Hosting:** a Cloudflare Worker serving static assets (Workers Builds) instead of Pages. Same result for a static site, and it's Cloudflare's default path for new projects.
