# Interactive developer profile

This isolated Vite/React application uses the official React Bits JavaScript + CSS ProfileCard and FlipCard variants. See `ATTRIBUTION.md` and `REACT_BITS_LICENSE.md` for provenance and terms.

```sh
npm ci
npm run dev
```

The production base is `/eswarb-dev/`; override `PROFILE_BASE_PATH` only if deployment configuration changes. All local asset paths use Vite's base URL. `npm run build` copies the optimized portrait and existing terminal/statistics SVGs into ignored public/build directories. Identity and stack come from the shared `../data/profile.json`; no API fetcher is added.

## Static README card

Run `python scripts/optimize_portrait.py` from the repository root only when the original local photograph changes. It exports a metadata-free WebP without retouching or recoloring.

Build the app, start `npm run preview`, and in a second shell run `npm run render-card`. Install the pinned Playwright browser with `npx playwright install chromium`, or set `PLAYWRIGHT_CHANNEL=msedge` to use installed Edge. The renderer captures the passive front at 3× resolution and writes `../assets/profile/profile-card.webp` only if its bytes changed. Render again after changing the card design or visible identity. Browser/font rasterization can differ across operating systems; use the same browser environment for byte-identical captures.

## Verification and deployment

`npm test` runs browser tests against the production preview, covering keyboard, pointer click, drag, reduced motion, image loading and mobile layout. The Pages workflow builds/tests on relevant pushes and after successful runs of the existing statistics workflow. It has no separate schedule or data collection code. The README image remains a static image; interactive controls run only in the Pages site.
