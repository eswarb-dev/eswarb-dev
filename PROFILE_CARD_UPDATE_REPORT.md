# Photographic profile card update

## Source photograph and optimization

Source: `E:\Projects\Eswar\my readme\eswarb-dev\me.jpeg`, visually confirmed as the original portrait (1346 × 1920). `scripts/optimize_portrait.py` corrects EXIF orientation, resizes proportionally to 897 × 1280, and exports `assets/profile/portrait.webp` at WebP quality 92 (126,074 bytes). A fresh RGB image strips EXIF, GPS, ICC, and XMP. There is no generative enhancement, retouching, recoloring, background removal, or facial reconstruction. The white studio background is retained. The card crops the lower torso with CSS, never the hair, glasses, eyes, or smile; the optimized source retains the full photograph.

The original `me.jpeg` stays ignored locally. The previously tracked original `me.png` is now untracked and ignored, while its local file remains. Existing Git history has not been rewritten.

## Removed ASCII implementation

Removed `avi-ascii.svg`, `scripts/make_ascii_svg.py`, `scripts/prep_photo.py`, and obsolete `source-prepped.png` after checking their references. Removed ASCII instructions from the maintenance guide and replaced portrait references in README and its template. The prior implementation report is explicitly marked historical. No ASCII asset remains as an active fallback. NumPy, OpenCV, rembg, and onnxruntime were removed from the local requirements; Pillow remains for photographic optimization. BeautifulSoup remains only for the preserved legacy contribution scraper.

The current six-hour statistics workflow never generated the portrait, so no portrait step needed removal. Existing statistics fetchers, cache handling, and renderers are unchanged.

## React Bits integration and license

The complete official JavaScript + CSS implementations were retrieved from:

- https://reactbits.dev/r/ProfileCard-JS-CSS
- https://reactbits.dev/r/FlipCard-JS-CSS

Both source and CSS are retained under `interactive-profile/src/components/`. Registry dependencies were verified. The official license is **MIT + Commons Clause**, copyright 2026 David Haz; the full text is retained in `interactive-profile/REACT_BITS_LICENSE.md` and deployed with the site. Source checksums and retrieval provenance are recorded in `react-bits-source.json`; adaptations and attribution are documented in `ATTRIBUTION.md`. These are integrated application components, not a standalone redistributed component library.

ProfileCard uses graphite framing, restrained cyan/blue/violet foil, the unaltered photo, a separate name/title area, handle, and the truthful `Developer` label. There is no fake online status or contact button. FlipCard presents a terminal back with the requested role, focus, accounts, and curated stack. It supports pointer click, horizontal drag, mouse tilt, keyboard Enter/Space, and reduced motion.

## Animation ownership and accessibility

FlipCard alone owns perspective, rotation, pointer capture, drag, hover scaling, spring transitions, and glare. A small explicit `passive` extension to ProfileCard skips its entire RAF/pointer/ResizeObserver engine and orientation listener. Its tilt, intro, parallax, and glare are disabled; application CSS removes its independent perspective/transform. The remaining foil is a static presentation layer, behind the photograph. FlipCard glare is masked to the frame edges to keep facial colors clear.

The root is keyboard focusable with a visible focus ring and a descriptive label; hidden faces are `aria-hidden` and inert. There are no nested buttons or links inside it. Reduced motion uses an immediate face switch without 3D movement. Live validation exposed that Motion 12's preference hook only snapshots at mount; FlipCard now subscribes to preference changes, cleans up that listener, stops active springs, and explicitly clears the rotor transform. A regression test covers toggling the preference while the page is open. Touch uses vertical-pan behavior; a simulated mobile swipe scrolled 340 px without flipping. Device-orientation tilt is disabled. The passive inner card starts no animation loops.

## Shared metadata and preserved content

`data/profile.json` holds the existing hand-authored terminal rows plus the requested card title/focus and account identifiers. Both the interactive app and `scripts/make_info_card.py` consume it. The regenerated `info-card.svg` was byte-identical to the original. The biography, featured work, social/contact links, terminal styling, and statistics are preserved. README panel widths change from 370/490 to 320/490, giving approximately equal 420 px rendered heights for the new card and adjacent terminal panel.

## Two rendering targets

README: `assets/profile/profile-card.webp`, a self-contained 960 × 1260 browser capture at 3× resolution, WebP quality 94, 79,348 bytes. `scripts/render-profile-card.mjs` captures the passive neutral front after image/font decoding and compositor settlement. Two consecutive captures were byte-identical; unchanged output is not rewritten. It needs no React, JavaScript, external CSS, or fonts when embedded in GitHub. It is static, not interactive. No optional GIF was added.

Interactive: an isolated Vite/React application in `interactive-profile/`. Asset URLs use `import.meta.env.BASE_URL`; the production base is `/eswarb-dev/` and can be explicitly overridden for a different deployment. No backend or runtime API collector is added. Builds copy the existing generated statistics SVGs. Maintenance/build/render instructions are in `interactive-profile/README.md`.

## Automation and Pages

The existing `23 */6 * * *` statistics workflow is unchanged. A separate Pages deployment workflow runs on relevant source changes, manual dispatch, and completion of successful existing statistics workflow runs. This keeps published statistics current without adding another scheduler or API fetcher. It checks out trusted `main`, installs locked dependencies, builds, runs browser tests, and deploys via GitHub's official Pages actions pinned to verified commit SHAs. Only the deployment job gets Pages-write and OIDC permissions.

The repository initially had no Pages configuration (API returned 404). A new workflow-based Pages configuration was created successfully with no custom domain or conflicting deployment. Verified deployed URL: https://eswarb-dev.github.io/eswarb-dev/ (HTTP 200, all images loaded). The README portrait now links to that verified site.

## Dependencies and validation

Added React/React DOM, Motion (the registry-compatible 12.x range), `@hugeicons/react`, and `@hugeicons/core-free-icons`. Development dependencies: Vite, its React plugin, Playwright, and Sharp. A package lock is committed; node_modules, build output, public copies, test output, and screenshots are ignored. No unrelated package versions existed to modify.

Executed locally:

- Production build succeeded; production dependency audit reported zero known vulnerabilities.
- Four Playwright browser tests passed in installed Edge: photo/assets, keyboard/inert faces, click/drag flipping, reduced-motion behavior (including changes after page load), mobile width and back-face overflow.
- All eight existing Python statistics tests passed.
- YAML workflows parsed; `git diff --check` passed.
- Desktop (1000 px) and mobile (390 px) front/back screenshots were rendered and inspected. Facial features and natural colors remain intact; back text is upright, no face shows through the other, panel edges align, and mobile content stacks. Screenshot files are ignored under `.preview/`.
- Optimized portrait metadata was inspected: no EXIF/GPS/XMP/ICC fields. Original image assets are not staged.
- Browser rendering repeated twice produced identical WebP output. Reproducibility is scoped to the same browser/font environment; rasterization can differ across operating systems.

Visual refinement follows the supplied direction with targeted guidance from [Unslop by Damir Sokolovsky](https://heydamir.design/unslop), CC BY 4.0. The portrait replaces the inaccurate ASCII result; unrelated README sections are not redesigned.

## Git and deployment record

Repository-local identity: `eswarb-dev <eswarbalu28@gmail.com>`. Remote: `https://github.com/eswarb-dev/eswarb-dev.git`. Branch: verified default `main`. Global settings and other authenticated accounts are unchanged.

Implementation commit: [`97a2f35`](https://github.com/eswarb-dev/eswarb-dev/commit/97a2f35). Normal push to `main` succeeded. [Initial Pages build and deployment](https://github.com/eswarb-dev/eswarb-dev/actions/runs/49493149357) passed, including all three browser tests then present on Ubuntu/Chromium. The deployed front/back were captured and inspected; click and keyboard interaction worked. The later preference-change regression fix passes the expanded four-test suite locally.

The unchanged [statistics workflow](https://github.com/eswarb-dev/eswarb-dev/actions/runs/49493243652) was manually executed successfully: both public API fetches validated and all eight Python tests passed. A real updated recent-project push timestamp produced bot commit `072464b`; it was fast-forwarded locally. The subsequent [workflow_run Pages refresh](https://github.com/eswarb-dev/eswarb-dev/actions/runs/49493293649) also passed, verifying the data-to-Pages update chain.

The actual GitHub README loaded the static card and all three existing SVGs; desktop and 390 px mobile screenshots were captured, with no horizontal document overflow.

The final accessibility follow-up is [`6f5edd5`](https://github.com/eswarb-dev/eswarb-dev/commit/6f5edd5); normal push succeeded. Its [Pages build and deployment](https://github.com/eswarb-dev/eswarb-dev/actions/runs/49494655276) passed with all four browser tests. The live site was rechecked after deployment: HTTP 200, all assets loaded, click/keyboard interactions worked, reduced-motion mode switched faces immediately, mobile had no horizontal overflow, and there were no browser exceptions. Final `main` matches `origin/main`; working tree was clean before this report update.

## Limitations

The README card is intentionally static; real interaction is confined to the Pages application. The two README panels retain the existing table structure and shrink together on mobile; the interactive site stacks them for readability. Statistics on Pages reflect the latest successful build from the existing cached data. Older photographs remain in repository history, which was not rewritten. The static card should be rerendered only after changing the photo, front-face design, or visible identity; it is not regenerated during periodic statistics runs.
