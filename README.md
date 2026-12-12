# Progression sketchpad

A phone-first sketchpad for turning a chord loop into a song. See [DESIGN.md](DESIGN.md) for the plan.

**v0:** pick a key, tap chords from the key's palette into a looping section, set the tempo, and see every chord as open, barre and triad shapes (diagram or tab).

## Develop

```sh
npm install
npm run dev      # http://localhost:5173 (also on your LAN, for testing on a phone)
npm test         # theory and voicing tests across all 24 keys
npm run build    # static site in dist/
```

## Deploy

Cloudflare Workers (static assets), connected to this GitHub repo with Workers Builds.
`wrangler.jsonc` serves `dist/` and runs `npm run build` before each deploy.

- Build command: empty or `npm run build`
- Deploy command: `npx wrangler deploy`
- Node version: pinned in `.nvmrc` and `.node-version` (Vite 8 needs 22.12+)

Every push to the production branch deploys; other branches can get preview URLs if enabled.
