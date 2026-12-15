# Architecture

`profile/fetch.mjs` retrieves and validates public data, writing atomic JSON cache updates to `profile/data`. `profile/render.mjs` reads the central configuration and caches, then creates self-contained SVG cards in two themes and a GitHub README. `profile/validate.mjs` performs basic asset checks; `tests/profile.test.mjs` checks commit cache, contribution dates and theme/README parity. `profile/preview.mjs` serves the generated files locally.

The activity card uses real public commit SHAs, messages, repository names and author dates. Project cards use the ordered, public GitHub pinnedItems snapshot; a successful empty response renders zero project cards, while a fetch failure retains the prior snapshot. The calendar maps actual UTC dates to week columns. The language matrix allocates repository language bytes to exactly 100 cells. CSS animation is embedded inside every SVG; reduced motion returns the completed state.
