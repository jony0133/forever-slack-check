# The server

It reads public logs from WarcraftLogs with one key, so visitors do not have to sign in. It fits in Cloudflare's free plan.

1. Make a free account at [Cloudflare](https://dash.cloudflare.com/sign-up). Under Workers & Pages you can choose your `workers.dev` name. Everybody can see that name.
2. Make a client on [WarcraftLogs](https://www.warcraftlogs.com/api/clients/) with "Public Client" off. It gives a client ID and a secret.
3. In `wrangler.jsonc`, put the address of your page in `SITES`.
4. In this folder:

```
npx wrangler login
npx wrangler deploy
npx wrangler secret put WCL_ID
npx wrangler secret put WCL_SECRET
```

The last two ask for the client ID and the secret. They are kept at Cloudflare, not in this folder.

5. Put the address that `deploy` shows in `docs/config.js` as `WEB_SERVER`, and add it to `connect-src` at the top of `docs/index.html`.

After a change in `worker.js` or `docs/queries.js`, run `npx wrangler deploy` again.
