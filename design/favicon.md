# Astronomy favicon

`favicon.svg` is the original artwork. The transparent rounded midnight-blue tile contains an ES127-inspired silver refractor, blue objective, tripod and golden four-point star. All PNG and ICO variants derive from this SVG.

After any automated HTML generation, run:

```sh
node scripts/favicons.mjs --write
node scripts/favicons.mjs
```

Commit both generated HTML pages and all favicon assets. The root-absolute `/Astrophotography/` URLs support the GitHub Pages project path. The favicon check workflow restores references on future pushes and validates the committed variants. It does not modify gallery data, photographs or website functionality.

To regenerate raster assets, run `npm install --no-save --package-lock=false sharp`, then `node scripts/render-favicons.cjs`. Do not commit node_modules. The renderer creates all five PNG sizes and packages the 16, 32 and 48 PNG streams in an ICO directory. Sharp is only an artwork build tool; no browser or site runtime dependency is required.
