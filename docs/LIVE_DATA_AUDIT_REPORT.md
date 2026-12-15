# Live data audit and synchronization repair

## Evidence and root cause

On 2026-12-15, the authenticated local GitHub GraphQL `pinnedItems(first: 6, types: [REPOSITORY])` query returned `totalCount: 4`, ordered AURA, VenueVerse, Agent-Escape-Room, AgroSphere360. AgroSphere360 is public and has a null description. The previous published snapshot had three repositories. Manual dispatch of the existing workflow (run 49579049482) published all four without changing pin normalization or renderer logic. This shows the built-in Actions token could read the fourth repository. The observed discrepancy was stale snapshot timing under the former once-daily schedule; neither missing description nor token scope was established as the cause. No alternate credential is required.

## Repairs

- Fetches now record independent status, attempt time, last successful time, record count, and sanitized error for statistics, calendar, languages, commits, pins, and LeetCode. Valid snapshots remain available after source failure. The workflow publishes successful updates, then fails if a source was degraded.
- The schedule is `17 */3 * * *`; manual dispatch remains available.
- Statistics and the calendar use the same previous 365 completed UTC dates (2025-12-15 through 2026-12-14 for this audit). Calendar continuity and weekdays are checked before streak calculation. The SVG uses GitHub's five `contributionLevel` values directly.
- Zero to six eligible public commits are accepted. The language matrix uses the five largest categories plus Other, with the legend covering all 100 cells.
- `npm run verify:live` compares live APIs with snapshots and generated SVG values. `--remote` additionally compares generated and published SVG bytes.

## Acceptance evidence

Local fetch marked all six sources FRESH: statistics 5 values, calendar 365 dates, languages 12 categories, commits 6, pins 4, LeetCode 1. The statistics snapshot has 306 commits, 4 PRs, 1 issue, 3 stars and 17 public repositories. Tests: 9 passed. Build: 34 SVGs rendered and validated. Live verification: six API/snapshot comparisons and both themes' dynamic cards passed. Production push run 49581185395 and manual run 49581180305 both succeeded. The manual run passed fetch, tests, build, live verification, publication and freshness reporting. Local `npm run verify:live -- --remote` passed all 18 published dynamic SVG byte comparisons across dark and light themes. The published pinned count is four, matching the native profile.

## Limitations

GitHub's contribution calendar total (359) can exceed the commit count (306) because the measures differ. The live comparison can report a transient mismatch if public activity changes between fetch and verification; this correctly prevents an unverified run from being reported as fully healthy.

