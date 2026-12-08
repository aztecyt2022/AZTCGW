# Secure giveaway service — setup

The website is static; this service must be deployed separately. This is a fresh V1.30 schema, not a migration for an already deployed older giveaway database. No actual campaign, prize, credentials or public service are included. The GitHub Pages workflow continues to deploy only public website files.

## 1. Provision
- Install Node.js and run `npx wrangler login` from this folder.
- Run `npx wrangler d1 create aztec-giveaways`. Copy the resulting database ID into `wrangler.toml`.
- Set `SITE_URL` to the exact published website URL and `PUBLIC_API_URL` to the final HTTPS Worker origin (no path). Use that same origin for all provider callbacks and the Turnstile allowed hostname. Set `assets/projects.js` in the website to the Worker origin after deployment.
- Run `npx wrangler d1 migrations apply aztec-giveaways --remote`.
- Generate a strong stable receipt secret (for example `openssl rand -hex 32`). Store it with `npx wrangler secret put RECEIPT_SECRET`. Keep a protected backup; changing it invalidates existing NameKey receipts. Never commit secrets or production database exports.

## 2. Enable entry methods independently
Only configured methods appear. For each provider set the public client ID in `wrangler.toml`, and use `npx wrangler secret put SECRET_NAME` for the corresponding secret. Provider production approval, consent screens, privacy policy and testing are the organizer's responsibility.

| Method | Setup | Exact callback path | Secret name |
|---|---|---|---|
| Discord | Discord Developer Portal application, OAuth2 identify | `/callback/discord` | `DISCORD_CLIENT_SECRET` |
| YouTube | Google Cloud OAuth web client; enable YouTube Data API v3, configure consent and request youtube.readonly; verified channel required | `/callback/youtube` | `GOOGLE_CLIENT_SECRET` |
| Facebook | Meta developer application with Facebook Login, public_profile, supported Graph API version configured in `FACEBOOK_GRAPH_VERSION` | `/callback/facebook` | `FACEBOOK_CLIENT_SECRET` |
| Custom NameKey | Cloudflare Turnstile widget, allowed Worker hostname; configure `TURNSTILE_SITE_KEY` | No OAuth callback | `TURNSTILE_SECRET_KEY` |

Google's YouTube API scope may require verification before public use. Facebook login must be enabled for the public and configured with an available Graph API version; app review or business verification may apply. Do not advertise a method as live before verifying production sign-in. YouTube sign-in verifies a channel ID, not a subscription. No method checks follows, likes, subscriptions or purchases. See official provider policies before publishing your giveaway rules.

- Discord: https://discord.com/developers/docs/topics/oauth2
- YouTube: https://developers.google.com/youtube/data/guides/authentication
- Facebook: https://developers.facebook.com/docs/facebook-login/
- Turnstile: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/

## 3. Deploy and publish
Run `npx wrangler deploy`. Verify `GET /campaigns` at the Worker origin returns JSON and the expected methods. Set `giveawayApi` in `assets/projects.js` to that origin and commit the website. The existing Pages workflow deploys the update automatically. Backend changes require a separate Wrangler deployment; no Cloudflare deployment credentials are bundled. Open the website, test all configured entry methods with a private test campaign before announcing a real giveaway. Example campaign SQL is in `admin-example.sql`; edit and execute it in your authenticated Cloudflare D1 console or `npx wrangler d1 execute aztec-giveaways --remote --file=admin-example.sql`. It defaults to unpublished. Publish after writing the official rules, eligibility, free entry conditions, privacy/retention policy, time zone, prize, contact and drawing details. If publishing in Canada or elsewhere, check applicable contest laws and platform rules. Do not use a real giveaway before the setup and legal review are complete.

## NameKey format and proof
Every entry receives a globally unique positive integer from D1, displayed with at least ten digits. The number is public and is NOT a password. The private 64-hex-character HMAC recovery key is derived server-side from the immutable record and secret. The TXT includes ID, giveaway, method, custom name (if used), UTC time, recovery key, and status. No raw social ID appears in the file. Save it privately, especially for custom entries. Social entrants can reauthenticate using the same provider and identity, even after close. A custom name by itself never grants access. Upload the original TXT to `/verify` to compare against the canonical record (CRLF line endings are accepted); or enter the ID and recovery key for a new copy. Editing a local TXT is possible, but altered content fails verification. The public winner ID does not expose recovery keys. If a receipt leaks, anyone holding it can retrieve it: treat the file as a bearer credential. Do not publish it or ask entrants to post it in public channels. No direct email or social-message delivery is implemented.

## Owner controls and limitations
- D1's uniqueness constraint enforces one entry per provider identity per campaign, or one case-insensitive custom name. This is NOT one entry per human across all providers. Turnstile helps deter automated custom entries but cannot stop a human creating multiple names. Enforce one-person eligibility separately or disable custom/social alternatives for stricter events.
- The database blocks updates to entry rows and no public edit/delete/admin endpoint exists. The database owner retains administrative control and may delete records for valid privacy/withdrawal requests. A winning row has a foreign-key reference; handle winner record retention/deletion appropriately. Do not modify campaign rules after entries open. Reopen only under a new campaign ID if materially changed.
- Use D1's private console to inspect entries and select an eligible winner after closing. `admin-example.sql` contains a one-time draw example; review/filter eligibility first, especially duplicate people. Winner ID alone is public. Arrange a private claim process in your official rules; entrant identity is not necessarily a contact channel, especially custom names. Never publish entrant lists.
- No passwords or OAuth access/refresh tokens are stored. Provider IDs, names, accepted rules and timestamps are personal data; restrict access, limit retention, provide privacy and withdrawal contact. OAuth state expires after 10 minutes and is cleaned when sign-in starts. The service is not a full anti-fraud system or audited production service. Configure rate limits and monitoring at Cloudflare before a large event; avoid logging receipt contents or secrets.

## Tests
`node --experimental-sqlite tests/worker.test.mjs` (Node 22+) exercises actual SQLite constraints, server logic and mocked provider/Turnstile responses. It is not a test of real provider approvals or Cloudflare deployment. `node --check worker.mjs` checks syntax. Do not use the test credentials in production.
