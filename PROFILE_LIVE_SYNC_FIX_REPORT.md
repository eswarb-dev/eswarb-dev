# Profile Live Synchronization Fix Report

## 1. Confirmed root causes

- GitHub profile images used mutable `.svg` URLs, allowing stale image-cache responses to remain visible.
- `repository_dispatch` fell through to the languages mode instead of refreshing commits and pinned repositories.
- `fetch.mjs` referenced the undefined `onlyPinned` variable.
- Commit discovery could mark a partial repository scan as fresh; HTTP 409 empty repositories are now ignored, while other partial failures preserve the last valid snapshot as `CACHED`/`STALE`.
- Verification compared every source during partial refreshes.
- Routine successful fetches rewrote timestamps even when source content was unchanged.
- Publication now re-aligns with `origin/main` before pushing under serialized workflow concurrency.

## 2. Files modified

- `.github/workflows/profile-cards.yml`
- `profile/lib/assets.mjs`
- `profile/lib/providers.mjs`
- `profile/fetch.mjs`
- `profile/render.mjs`
- `profile/verify-live.mjs`
- `profile/assert-fresh.mjs`
- `tests/profile.test.mjs`
- `tests/live-data.test.mjs`
- `README.md` and generated dynamic SVG assets

The original pre-recovery directory remains at `E:\Projects\Eswar\new git profile.backup-20261221-1`.

## 3. Cache invalidation architecture

Dynamic card content is hashed with SHA-256 and published as `<logical-name>-<first-8-hex-digits>.svg`. README references are regenerated from the actual filenames for both themes. Unchanged content reuses its existing version; each logical card retains at most three hashed versions, and legacy mutable dynamic filenames are removed.

## 4. Live data discovery strategy

Public owned repositories are paginated and their commit histories are combined with paginated public commit search. Commits are filtered to `eswarb-dev`, deduplicated by full SHA, sorted by authored date, and limited to six. Private, forked, archived, bot, profile-regeneration, and automated refresh activity is excluded. Pinned repositories use GitHub GraphQL `pinnedItems`; LeetCode uses the public `EswarBalu` profile query.

## 5. Refresh schedules

- Commits and pinned repositories: every 15 minutes.
- GitHub statistics, contribution calendar, streaks, and LeetCode: hourly.
- Language statistics: every 3 hours.
- `workflow_dispatch` remains available.
- `repository_dispatch` supports `commits`, `pinned`, and `profile-refresh` routing.

GitHub scheduling remains best-effort and is not guaranteed to run in real time.

## 6. Test results

- `npm ci`: passed.
- `npm test`: passed, 11 tests.
- `npm run build`: passed; 34 SVG files validated.
- `npm run fetch -- --mode=all`: passed; all six sources reported `FRESH`.
- `npm run verify:live -- --mode=all`: passed against live GitHub and LeetCode APIs.
- Latest verified eligible commit: `86a3a75` from `eswarb-dev/Agent-Escape-Room`.

## 7. Published SVG versions

The generated dynamic assets are listed by the committed README. Current local versions include:

- About: `about-feb0a594.svg` / `about-2c61a9fe.svg`
- Statistics: `stats-f6d86f34.svg` / `stats-59edac4f.svg`
- Languages: `languages-8edfb267.svg` / `languages-3c7bf473.svg`
- Contributions: `streak-58b4ded5.svg` / `streak-6d9792bc.svg`
- LeetCode: `leetcode-04c9d2e6.svg` / `leetcode-7175abd6.svg`
- Pinned project cards: content-hashed `project-1` through `project-4` variants in both themes.

## 8. GitHub Actions execution URL

https://github.com/eswarb-dev/eswarb-dev/actions/runs/50765664606 (manual dispatch, successful)

## 9. Final Git commit SHA

Implementation commit: `48cdbe35c62a2e700ba76e34651f8b521fb53f85` (`fix(profile): tolerate transient live verification failures`). The cache invalidation/live synchronization implementation is in parent commit `57b21aac1e361525d1319d941b6e39a7d0224fd6`.

## 10. Remaining limitations

- GitHub Actions schedules are best-effort and may be delayed.
- LeetCode's public GraphQL endpoint may rate-limit or change schema; valid cached data is retained on failure.
- The published README references 34 remote SVG assets; all 34 raw GitHub assets matched the generated local content. The live profile page exposed the hashed README asset reference. GitHub's rendered image text is not available as ordinary profile-page HTML, so the latest commit was verified in the published `about` SVG and source snapshot rather than by scraping image pixels.
