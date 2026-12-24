# Security

Found a hole? Please use "Report a vulnerability" on the Security tab of this repository, not a public issue.

How the page protects the sign-in key:
- OAuth with PKCE. The page has no client secret, and the one-time code is taken out of the address at once.
- A content security policy allows scripts from this site only, and connections to WarcraftLogs, Wowhead and the site's own server only.
- The server (`server/worker.js`) has a key of its own, kept as a secret at Cloudflare. It passes on the questions in `docs/queries.js` and nothing else, only for the page itself, and with a limit per visitor.
- `check.js` rebuilds every raid from checked values before it is stored or shown. Text from a log is escaped wherever it is drawn.
