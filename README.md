# Slack Checker (^^)

Did bro even flask..?

Slack Checker checks enchants and consumables for WoW Forever (World of Warcraft) raids, from the raid's [WarcraftLogs](https://www.warcraftlogs.com) report. One tab lists every raider with missing or weaker enchants, the other counts potions, elixirs, flasks and engineering items.

## Use it

1. Open the page and paste a log link, or a guild link to import all raids of that guild since a date.
2. Send the address of the opened raid to others. Nobody has to sign in, except for private logs.

"Save as HTML" makes one HTML file of the raid, to keep or send.

## Host your own

It is a plain static page. Nothing has to be built or installed.

1. Copy this repository and turn on GitHub Pages for the `docs` folder.
2. Create a client on [WarcraftLogs](https://www.warcraftlogs.com/api/clients/). Turn "Public Client" on, and use the exact address of your page as the redirect URL, with the slash at the end.
3. Put the client ID in `docs/config.js`. A public client has no secret. Never put a secret in this repository.
4. Without a server, every visitor signs in on WarcraftLogs. To spare them that, put the folder `server` online at Cloudflare, see [server/README.md](server/README.md).

Use a GitHub name with no other pages on it. Pages under one name share their browser storage, and this page keeps a sign-in key there.

To run it on your own computer: `npx http-server docs -p 8850`, with `http://127.0.0.1:8850/` as the redirect URL.

## Files

| File in `docs` | What it does |
| --- | --- |
| `rules.js` | What counts as the best enchant, and which consumables are shown. Most changes belong here |
| `app.js`, `bot.js`, `bot.css` | Draw the page |
| `web.js` | Signing in (OAuth with PKCE) and storage in the browser |
| `queries.js` | Every question asked at WarcraftLogs, also used by the server |
| `read.js`, `reader.js` | Read a report and turn it into one raid |
| `check.js` | Lets only clean data through before anything is stored or shown |
| `gamedata.js`, `icons.js` | Names of enchants, and the addresses of pictures |
| `example.js` | The example raid on the start page, with made-up names |

The server is `server/worker.js`.

Test the check and the server with `node --test tests/*.mjs`.

## It can be wrong

A log does not record everything. Something shown as missing was not seen in the log, which is not proof that it was not used.

## Not affiliated

This is a free fan project. It is not made or endorsed by Blizzard Entertainment, WarcraftLogs or Wowhead. World of Warcraft names and pictures belong to Blizzard Entertainment. The game pictures are not in this repository, the page loads them from WarcraftLogs' image server. The licence covers the code only, not the music in `docs/audio`.
