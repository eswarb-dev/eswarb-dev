# Live Data Synchronization Report

## Confirmed root cause

The profile workflow was scheduled only once per day (`17 */3 * * *` in the checked-out revision after the prior audit), and it had no event path from pushes in other repositories. The fetcher also depended exclusively on GitHub commit search, which can lag or omit commits. The profile therefore retained an older six-commit snapshot even though `GPU-Interface` contained commit `1fba5d1a248e5d87072c510acb66a11d08a5ce53`.

## Files modified

- `.github/workflows/profile-cards.yml` — 15-minute, hourly, and three-hour schedules; manual and `repository_dispatch` support; mode selection; existing serialized publication lock retained.
- `profile/lib/providers.mjs` — paginated public repository discovery, direct repository commit histories, paginated commit search, GitHub-login authorship checks, full-SHA deduplication, filtering, and chronological selection.
- `profile/fetch.mjs` — independent `commits`, `stats`, `languages`, `pinned`, and `all` refresh modes with per-source freshness preservation.
- `profile/data/*`, `README.md`, and generated dark/light activity/statistics assets — refreshed from live public APIs.

The existing SVG layout, portrait, animations, typography, spacing, links, and `#7600BC` palette were preserved.

## API discovery strategy

The commit provider discovers all public, owned, non-fork, non-archived repositories through the GitHub REST API, reads each repository's paginated commit history, and supplements it with paginated GitHub commit search. A commit is accepted only when its API-associated author login is `eswarb-dev`; private repositories, bots, profile regeneration commits, and duplicate full SHAs are excluded. Partial repository failures are reported and the last valid snapshot is retained unless discovery cannot produce a usable result.

## Refresh schedules

- Recent commits and pinned repositories: every 15 minutes.
- GitHub statistics, contribution calendar/streak, and LeetCode: hourly.
- Repository language statistics: every three hours.
- `workflow_dispatch`: retained for manual refresh.
- `repository_dispatch` type `profile-refresh`: supported for optional event-driven refresh; polling remains the fallback.

Cross-repository dispatch requires an explicitly configured authorized caller and repository secret/token. No token was created and no other repository was modified.

## Live verification results

Completed locally on 2026-12-16:

- `npm test` — passed (9 tests).
- `npm run build` — passed (34 SVGs validated).
- `npm run fetch -- --mode=all` — all six sources `FRESH`.
- `npm run verify:live` — passed; snapshots matched live APIs and both themes/README matched generated data.
- `npm run assert:fresh` — passed.
- `GPU-Interface` commit `1fba5d1` — confirmed by REST API with GitHub author login `eswarb-dev`; it is older than six newer eligible commits at this fetch and therefore is not in the six-row display window.

GitHub Actions run URL: https://github.com/eswarb-dev/eswarb-dev/actions/runs/49739154504 (manual `workflow_dispatch`, completed successfully).

Commit SHA: `7ff6bd54e02afeb4be92f30f858c398e7cb190a2` (implementation); generated publication commits `ba287df` and `3b9ecc1` were produced by the successful refresh and merged as `1c0d372`.

## Remaining limitations

GitHub scheduled workflows can be delayed by platform load and are not guaranteed to run at the exact minute. LeetCode's public GraphQL endpoint is outside GitHub and may rate-limit or change schema. `repository_dispatch` is optional and requires separate secure cross-repository setup; scheduled polling remains universal. A scheduled synchronization is not claimed as verified until an actual scheduled run completes.
