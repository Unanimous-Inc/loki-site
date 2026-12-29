# loki website

loki.artificialx.dev. SvelteKit 5 (runes) with `@sveltejs/adapter-vercel`. Every route prerenders to static HTML.

## Run

```sh
npm install
npm run build          # writes .vercel/output/static and .vercel/output/functions
npm run serve          # PORT=4317 node scripts/serve.mjs (binds 0.0.0.0)
```

`npm run serve` serves `.vercel/output/static` with brotli and gzip. `npm run check` typechecks.

## Files

- `src/routes/+page.svelte` assembles the page.
- `src/lib/data.ts` holds the real catalog data, commands and terminal sessions, taken from Unanimous-Inc/loki, Unanimous-Inc/packages (index.tdm, docs/catalog.md) and Unanimous-Inc/crush.
- `src/lib/components/` holds the hero particle field (WebGL2), the scroll film (WebGL2), the self-typing terminal, the pinned catalog, the lockfile reveal, the counting comparison, the install CTA, docs, spine, cursor and grain.
- `src/app.css` holds tokens and layout. One accent: cobalt from the loki logo (`#1D46E6`, hover `#3B63FF`). Archivo variable and JetBrains Mono variable are served from `static/fonts` with their OFL licences.

## Reduced motion

`prefers-reduced-motion: reduce` hides both canvases, shows the static film, stops the checksum ticker, disables reveals and the custom cursor.

## Deploy

Not deployed. The Vercel project and domain belong to Shahzain. Point Vercel at this repo root; adapter-vercel is configured with runtime `nodejs22.x`.

## Docs routes

The manual is served as static SvelteKit routes under `src/routes/docs`:

- `/docs` and `/docs/<page>` for install, quick-start, package-tdm, loki-toon, loki-lock, commands, catalog, store, audit, lint, fmt, doctor, tandem and troubleshooting.
- Every route is prerendered (`prerender = true`) with `csr = false`, so docs HTML needs no JavaScript and has no client-side router. Navigation is plain `<a href>` with `data-sveltekit-reload`.
- Source markdown lives in `src/docs/` (copied from the loki repo `docs/`) and is rendered at build time by `src/lib/docs.ts`.
- `static/docs.js` is the only script on docs pages. It reveals and wires the copy buttons on code blocks; without JS the buttons are hidden and the code is still readable.
- Preview: `PORT=4318 npm run serve` (or `PORT=4318 node scripts/serve.mjs`) serves the build without touching the 4317 preview.
