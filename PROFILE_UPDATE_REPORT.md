> Historical implementation report. The portrait implementation below has been superseded by PROFILE_CARD_UPDATE_REPORT.md; these commands are no longer active.

# Profile update report

## Architecture and scope

The existing project uses Python scripts, Pillow/OpenCV/NumPy for portrait preparation, and native SVG generation. `prep_photo.py` previously removed backgrounds with rembg and applied CLAHE; `make_ascii_svg.py` read the tracked `source-prepped.png`. The repository also contains an older `me.png`; the exact provenance of the old preprocessed image is not recorded. `make_info_card.py` generates the hand-authored neofetch panel. The old scheduled job scraped GitHub contribution HTML with requests/BeautifulSoup and rendered a heatmap.

The implementation retains the portrait generator, terminal dimensions (840 Ã— 875), palette, controls, footer, and SMIL typing animation. `info-card.svg`, its generator, biography, links, stack, highlights, and featured work are unchanged. Two compact statistics panels replace the README's old heatmap reference to avoid duplicate activity statistics. Legacy heatmap scripts/assets remain available but are no longer scheduled or embedded.

Modified: `README.md`, `avi-ascii.svg`, `scripts/prep_photo.py`, `scripts/make_ascii_svg.py`, dependency lists, and `.github/workflows/update-profile-art.yml`.

Added: `.gitignore`, `scripts/profile_data.py`, `scripts/update_profile.py`, `scripts/render_profile_stats.py`, `tests/test_profile.py`, `data/github-stats.json`, `data/leetcode-stats.json`, `github-stats.svg`, `leetcode-stats.svg`, and this report.

## Portrait

Source: local `me.jpeg` (1346 Ã— 1920), visually confirmed as the supplied white-background photograph with glasses and a light shirt. EXIF orientation is corrected. Optional white-background processing preserves glasses and avoids downloading a segmentation model. CLAHE retains facial detail; white pixels become blank glyphs. The headshot crop retains the full top edge and shoulders while omitting the lower torso. Aspect-preserving padding in physical character space corrects the previous direct-resize distortion.

Reproduce locally:

```powershell
python scripts/prep_photo.py me.jpeg source-prepped-local.png --white-background --headshot
python scripts/make_ascii_svg.py
```

The new original and intermediate are ignored and not staged. The pre-existing tracked `me.png` and `source-prepped.png` are untouched; their existing public history is not rewritten.

## Sources and metric definitions

- GitHub official REST `/users/eswarb-dev/repos`, paginated at 100 per page: public repository count includes forks; stars sum owned non-fork public repositories. Recent projects are non-fork, non-archived, nonempty repositories sorted by `pushed_at`, excluding the profile repository. They are separate from curated featured work.
- GitHub official GraphQL `contributionsCollection`: calendar aggregate and public commit contributions, summing `commitCount`, not the number of daily connection nodes. Nested commit connections paginate. Public commit figures follow GitHub's contribution eligibility rules, not every commit on every branch. All profile-repository commit contributions are subtracted from the calendar aggregate and public commit figure, excluding automated updates conservatively along with manual profile commits.
- Date range: previous 365 complete UTC dates, inclusive. The exact dates are displayed. Recent push dates are independent of that activity range.
- Contributions are GitHub's calendar aggregate, not commits; they may include anonymized private contribution counts. No private repository names or private activity breakdowns are persisted or displayed. At the API's 100-repository grouping cap, commit counts and profile subtraction are omitted rather than presenting a partial sum; the card then labels the unadjusted calendar aggregate.
- GitHub public PR search uses `is:pr is:public author:eswarb-dev created:START..END`; the aggregate is displayed only when `incomplete_results` is false.
- LeetCode public unauthenticated `https://leetcode.com/graphql`: the live query validated `matchedUser`, `profile.ranking`, and `submitStatsGlobal` with `acSubmissionNum`/`totalSubmissionNum`. Solved counts use distinct `count`; acceptance uses accepted `submissions` divided by all `submissions`. Optional metrics are omitted when insufficient.

Initial live LeetCode snapshot: 88 solved (42 easy, 35 medium, 11 hard), rank 1,928,821; 97 accepted submissions / 99 total = 97.98%. Initial GitHub snapshot: 17 public repositories, 3 stars, 200 contributions after profile-commit exclusion, 147 public commit contributions, 4 public PRs. These figures are snapshots, not fixed values.

API references: [GitHub contribution schema](https://docs.github.com/en/graphql/reference/users), [GitHub repository REST API](https://docs.github.com/en/rest/repos/repos#list-repositories-for-a-user). LeetCode's endpoint is unofficial; the live response, rather than an assumed schema, was validated.

## Automation, caching, and security

The existing workflow runs at `23 */6 * * *` (UTC), with manual dispatch, serialized concurrency, a ten-minute job timeout, and `contents: write`. It targets verified default branch `main`. Checkout v4.2.2 and setup-python v5.6.0 are pinned to SHAs verified against their upstream tags. Only requests is installed for production; tests use Python's standard library.

Each service fetches and validates independently. Three bounded HTTP attempts use explicit connect/read timeouts and exponential backoff with jitter. Retry-After and GitHub rate-reset headers are respected within a bounded delay; longer limits defer to the next run. Valid caches survive failed fetches. Missing/invalid caches render an honest unavailable state. Writes use same-directory atomic replacement. Request exception bodies are not logged.

`Snapshot` means the last successful changed-data snapshot, not the last polling time. Identical data retains its timestamp and produces no writes or commits. A rolling date-range change is a meaningful change. The workflow stages only the two statistics SVGs and two cache files, uses a bot identity, and performs a normal push. Concurrent remote changes cause a safe push rejection; there is no force push. Scheduled/manual triggers avoid commit loops. No README or static panel content is written by automation.

Hosted execution uses only the built-in `GITHUB_TOKEN`; no additional secret is configured. Local validation temporarily passed the existing active account's CLI token through the process environment without printing or storing it. Other accounts and global Git settings were preserved. No LeetCode cookies, sessions, MCP services, browser credentials, external fonts, JavaScript, or hosted card services are required.

## Validation and visual review

- Eight unit tests passed: distinct-versus-submission counts, missing optional metrics, invalid counts, independent failure handling/cache retention, unchanged snapshot persistence, XML escaping, bounded retries, repository and commit pagination/public filtering.
- Both real API fetches succeeded; LeetCode breakdown was checked against its public GraphQL response. An independent visual comparison with the LeetCode website is not claimed.
- All repository SVGs parsed as XML. Workflow YAML parsed locally; `git diff --check` passed.
- Browser previews rendered with Playwright and installed Microsoft Edge at desktop (1000 px) and narrow (390 px) widths. Stats panels wrap to one column. Browser text bounds found no overflow in either statistics SVG or the unchanged information card. The two original panels keep their existing side-by-side table; their typography necessarily shrinks on narrow screens.
- Portrait and stats were visually inspected after animation completion. Local previews are ignored under `.preview/`. After deployment, the actual GitHub README returned HTTP 200 and all four embedded SVGs loaded at their expected intrinsic dimensions. Desktop (1280 px) and mobile (390 px) screenshots were captured; the live mobile page had no horizontal document overflow, and statistics stacked vertically. The original paired panels remain small on mobile, as in the preserved design.
- Targeted visual direction: an engineering portfolio in a restrained terminal; technical and personal; dark terminal surfaces; portrait and real activity as focal content; existing shell commands as the signature. Alignment and density were refined without rewriting curated copy. Guidance used from [Unslop by Damir Sokolovsky](https://heydamir.design/unslop), CC BY 4.0.

## Deployment record

Repository-local identity: `eswarb-dev <eswarbalu28@gmail.com>`. Remote: `https://github.com/eswarb-dev/eswarb-dev.git`. Default branch: `main`.

Implementation commit: [`edec1c00da6021590a91626baf87a5a80d9648f3`](https://github.com/eswarb-dev/eswarb-dev/commit/edec1c00da6021590a91626baf87a5a80d9648f3). Normal push to `origin/main` succeeded, and a fetch confirmed the remote branch matched the implementation commit.

Manual hosted verification: [run 49480452655](https://github.com/eswarb-dev/eswarb-dev/actions/runs/49480452655) completed successfully. All eight tests passed on Ubuntu/Python 3.11. The actual refresh step logged successful validated fetches for both GitHub and LeetCode using only the built-in token. The commit step logged `No meaningful data changes`; remote HEAD stayed unchanged, verifying the no-change path. Failure warnings in that run's test step came from deliberately mocked outages, not live fetch failures; the tests now suppress that expected output to avoid misleading Actions annotations.

The schedule configuration is verified, but a future scheduled event has not been observed. No deployment blocker remains. This report is finalized in a separate documentation/test-output commit so it can reference the implementation's immutable hash and observed hosted result.

## Limitations

LeetCode may block or change its public endpoint. Caches retain the last successful snapshot in that case; consumers should consult the displayed snapshot time. GitHub contribution eligibility and possible anonymized private aggregate counts follow GitHub's own calendar semantics. Activity figures may lag GitHub's indexing. Recent repository names are ellipsized to fit; complete names and URLs remain in JSON. The old personal image assets were already tracked and have not been removed from history.
