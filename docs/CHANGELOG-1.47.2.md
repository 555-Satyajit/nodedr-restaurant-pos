# OrderRestro 1.47.2

Server security release. Update straight from 1.47.0 (v1.47.1 was tagged but never deployed; use 1.47.2). Image update + restart. **No database changes; no configuration change; existing accounts and data are untouched.**
Also patches two dependency advisories (cross-spawn, engine.io) that failed the CI audit.

- **First-run setup needs a setup token.** A server with no restaurant yet can no longer be claimed by whoever finds its URL. The token is generated on the server, saved to `state/setup-token` and printed once in the backend log; it is never returned by an API and is removed when the first owner is created. The first owner is created atomically, so two simultaneous requests produce one owner.
- **Sign-up stays closed.** After the first owner, `/signup` shows that the installation is already set up (with a Sign in link), the login page no longer shows Create account, and the API refuses registration. `ALLOW_PUBLIC_SIGNUP=true` remains an explicit opt-in for hosted multi-tenant use and is not passed by any shipped installer.
- **No search indexing.** Every page, file and API response carries `X-Robots-Tag: noindex, nofollow` plus robots meta; `robots.txt` still allows crawling so the directive can be read. QR ordering, kiosks, bills and tracking links work as before.

See [FIRST-RUN-SETUP](FIRST-RUN-SETUP.md) for platform steps, recovery, multi-tenant hosting and how to ask Google to remove already-indexed URLs.
