# Connecting Spotify

GitHub Pages is static, so Spotify's secret can't live in the site. A tiny
Cloudflare Worker holds it and exposes only a public feed of what you play.

1. Create an app at https://developer.spotify.com/dashboard.
   Redirect URI: `http://127.0.0.1:8888/callback`. Note the Client ID and Secret.
2. Get a refresh token with scopes `user-read-currently-playing user-read-recently-played user-top-read`
   (authorize once at `https://accounts.spotify.com/authorize?...`, then exchange the code at `/api/token`).
3. Deploy `spotify-worker.js` as a Cloudflare Worker and add the secrets
   `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN`.
4. Create `.env.production` in the repo root: `VITE_SPOTIFY_API=https://<your-worker>.workers.dev`
5. Rebuild the site. The card on the page lights up.

## Switching Spotify accounts

Spotify only serves listening data when the account that **owns the app** has Premium
(a lapsed subscription shows up as `403 ... Active premium subscription required` in the `err` cache row).

1. Signed in as the Premium account, create a new app in the dashboard (redirect URI above, Web API).
2. Put its Client ID in `wrangler.jsonc` (`SPOTIFY_CLIENT_ID`) and run `npx wrangler deploy` here.
3. Run `node connect-spotify.mjs`, paste the new Client Secret, and approve as the account whose
   listening the card should show. The script stores the secrets and clears the old cache.

## Staying connected

Refresh tokens for this app last 180 days. Whenever Spotify returns a new one while the Worker
renews its access, the Worker saves it in the `cache` table (row `refresh`) and uses it from then on.
If Spotify never rotates it, the connection still ends after 180 days: rerun `node connect-spotify.mjs`
(it also deletes the saved `refresh` row, so a reconnect always wins over the old login).

To see why the card is blank, read the cache without printing the tokens. The `err` row holds
the last thing Spotify complained about:

```bash
npx wrangler d1 execute salman-stats --remote --command "SELECT k, datetime(ts/1000,'unixepoch') AS saved, CASE WHEN k IN ('token','refresh') THEN '[hidden]' ELSE substr(v,1,300) END AS value FROM cache"
```

## Visitor stats

The same Worker counts visits (D1 database `salman-stats`): country, city and referrer, with no
cookies and no IP addresses stored. Unique visitors are a daily hash, so they are counted per day.

- Dashboard: `https://salman-spotify.royal-snow-f0a6.workers.dev/dashboard` (asks for your stats key)
- Your key is in `worker/.stats-key` (git-ignored) and stored as the `STATS_KEY` secret.
- Skip your own visits: open `https://salmanbashashaik.github.io/?notrack` once in each browser or device.
- Spotify answers are cached in D1 and the Worker backs off when Spotify returns 429.
