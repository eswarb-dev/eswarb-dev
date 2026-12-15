# Profile maintenance

See PROFILE_CARD_UPDATE_REPORT.md for the photographic profile implementation.

- Curated identity and stack: data/profile.json; regenerate the terminal with `python scripts/make_info_card.py`.
- Original photo stays local at me.jpeg. Run `python scripts/optimize_portrait.py` after replacing it.
- Interactive app: `cd interactive-profile`, `npm ci`, `npm run dev`.
- Static card: build the app, start `npm run preview`, then run `npm run render-card`. Set PLAYWRIGHT_CHANNEL=msedge to use installed Edge locally, or install Playwright Chromium.
- Public statistics: `python scripts/update_profile.py`; use `--offline` to render cached snapshots.
- Pages deployment is isolated from the existing six-hour statistics workflow.
