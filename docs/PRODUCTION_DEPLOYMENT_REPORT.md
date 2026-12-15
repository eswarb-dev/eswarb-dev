# Production deployment report

## Release and rollback

- Previous HEAD: `f4dbc65e353a9408d6f38f01b9a069e43d8c273e` on `main` at `https://github.com/eswarb-dev/eswarb-dev.git`.
- Tracked-file backup: `E:\Projects\Eswar\profile-backups\eswarb-dev-before-purple-f4dbc65.zip`. Relevant previously ignored images and preview artifacts were copied to `E:\Projects\Eswar\profile-backups\eswarb-dev-untracked-before-purple`.
- Source: `E:\Projects\Eswar\new git profile`. Destination: `E:\Projects\Eswar\my readme\eswarb-dev`. The source folder remains separate and has no Git repository.
- Deployment commit: `1a90a9679f6e36ebc70f10ee86ea857ca0177179`; targeted visual follow-up: `2b79ffaba161d35361738eceb1e8d912063c3d29`. Both were pushed normally to `main`. Generated-data commits: `3ad00b0a55293580b9b4be48b78f21a89bb2b4c3` and `ebf03696ff2cb926a51acb7e705b28a89b7ea657`.
- Old ASCII/terminal cards, Python generators, React Bits preview, superseded statistics, old assets and both obsolete workflows were removed. The new README, Node source, configuration, portrait, 34 light/dark SVG cards, public data caches, tests, preview and workflow were migrated. `.git` and repository history were preserved.
- To roll back, review the commit history and revert the documentation commit, the two generated-data commits, the visual follow-up and the migration commit in reverse order, then push normally. The archive above is an independent copy of the old tracked files. Do not force-push or replace `.git`.

## Data and rendering

- `profile/fetch.mjs` uses GitHub REST repositories/languages, GitHub GraphQL contributions and public commit search, plus public LeetCode GraphQL. Responses are normalized into public JSON caches with atomic writes; failed sources retain the last cache. No author email or credential is stored in generated assets.
- Activity searches public commits by `author:eswarb-dev`, sorts by author date, and keeps six records after excluding the profile repository, other authors, duplicate SHAs, bot regeneration messages and deletion housekeeping. Search covers the first 100 returned commits; it is not a complete all-branch history.
- Six rendered commit SHAs: `d243f7e`, `0900922`, `237b5ad`, `38463bc`, `6f2b3be` (Agent-Escape-Room) and `f604484` (LeetCode-Solutions). The card uses real subjects, repository names and author dates.
- Latest tracked snapshot after the second workflow: 17 public repositories, 3 stars, 314 GitHub commit contributions, 4 pull requests, 1 issue and 367 total contributions for the displayed calendar range. The repository-language card measures public repository language bytes. LeetCode reports 88 distinct solved (42 Easy, 35 Medium, 11 Hard) and ranking 1,929,807. Activity-period counts and lifetime counts are labeled separately.
- Featured repository URLs were corrected to public `Hire-Wave` and `Cattle-Breed-Classification`. Contact row: Portfolio, LinkedIn, Email and LeetCode.

## Verification

- Node.js 24.21.0; pinned Sharp 0.35.6, Simple Icons 15.21.0 and subset-font 1.7.0. `npm ci`, `npm test` (3 passed), `npm run build`, `npm run update`, `npm run validate` (34 SVG files), XML parsing, README reference checks and `npm audit --omit=dev` (0 vulnerabilities) passed in the destination repository.
- The first [Profile Cards run](https://github.com/eswarb-dev/eswarb-dev/actions/runs/49573666280) and the [follow-up run](https://github.com/eswarb-dev/eswarb-dev/actions/runs/49574509161) completed successfully. Both fetched GitHub, activity and LeetCode data, rendered cards, validated assets and pushed generated changes. The repository's default workflow permission is `write`. The scheduled daily trigger is configured; its future occurrence has not yet been observed.
- Actual [GitHub profile](https://github.com/eswarb-dev) was inspected in Chrome at desktop light/dark and mobile widths. All 17 README images loaded. Portrait framing, pixel name, activity card, logos, paired statistics, 2×2 projects, four contacts and footer rendered. The mobile layout had no horizontal overflow. Local preview was served at `http://127.0.0.1:4174`.
- Visual follow-up added a Less/More heatmap legend and corrected stale cache labels. The earlier full-page mobile screenshot showed a lazy-load blank before the README entered the viewport; scrolling the README into view confirmed the images render.

## Remaining limitations

- Text inside full-width SVG cards is small on narrow mobile displays because GitHub scales the standalone images to the README width. Dedicated mobile SVG variants would be needed for larger text.
- GitHub public commit search is limited to the first 100 results and may omit activity outside its indexed coverage. Temporary API failure keeps the prior cache; it does not prove fresh data.
- The LeetCode public GraphQL schema is unofficial and may change. The old GitHub Pages deployment workflow was removed; an existing Pages site may retain its prior published version independently of this profile README.
