# Security

Found a hole? Please use "Report a vulnerability" on the Security tab of this repository, not a public issue.

How the page protects the sign-in key:
- OAuth with PKCE. There is no client secret, and the one-time code is taken out of the address at once.
- A content security policy allows scripts from this site only, and connections to WarcraftLogs and Wowhead only.
- `check.js` rebuilds every raid from checked values before it is stored or shown. Text from a log is escaped wherever it is drawn.
