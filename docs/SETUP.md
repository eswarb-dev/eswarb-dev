# Purple animated profile

Node.js 22+ required. Run `npm ci`, `npm run update`, `npm test`, and `npm run preview` locally. The preview binds to `127.0.0.1:4173` by default; set `PORT` to change it.

Edit `profile/config.json` for identity and public links. Pinned project cards follow the public GitHub profile order and refresh through the pinnedItems GraphQL query. `me-1.png` is the transparent portrait used by the header. The renderer embeds a resized copy inside each standalone SVG.

`npm run fetch` retrieves public GitHub repository, language, commit search, contribution and pinned repository data plus public LeetCode GraphQL statistics. `GITHUB_TOKEN` enables GitHub GraphQL and raises request limits. Last valid cache files are retained when a source fails. GitHub commit search covers returned public results, not every branch in every repository. The LeetCode endpoint is unofficial and may change.

`npm run build` regenerates dark and light SVG cards and README. The GitHub Actions workflow runs daily and commits only README and generated data/cards when they change. Workflow permissions must allow the built-in token to write repository contents.
