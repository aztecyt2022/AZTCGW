# AZTEC MODDING — Website

Static GitHub Pages site for R3D AC1D, PS4 homebrew and project news. The main site needs no backend; only the optional secure giveaways require the separately deployed Cloudflare Worker and D1 database.

The page shell is `index.html`, which loads a single entry script, `assets/v2/boot-451.js`. That boot script pulls in the live modules: `assets/v2/site.js`, `downloads.js`, `console-451.js` and `ribbon.js`. Styles live in `assets/v2/*.css`. All download, history and news data the page shows comes from one file it fetches at runtime, `catalog.json` — the site does **not** call the GitHub release API in the browser.

## Data model and build

`catalog.json` is generated during deployment, not hand-authored. The source files are:

- `assets/v2/downloads.json` — the download manifest: the `files` list (every download) and the `history` list (version changelog).
- `blog/posts.json` and `blog/sources.json` — approved articles and public feed sources, turned into a news feed by `scripts/build_blog.py`.
- `catalog.json` `previews` — the application preview images under `assets/r3d/app-previews/`.

`scripts/build_catalog.py` merges the manifest, the generated feed and the previews into the final `catalog.json`. The committed `catalog.json` is kept in sync with `assets/v2/downloads.json` so that local preview works; the deploy workflow rebuilds it regardless.

> Note: `assets/projects.js` is legacy and is no longer loaded by the site. Do not edit it to change the catalogue or news.

## Publish and automatically deploy

1. The repository is the public `aztecyt2022/AZTCGW`.
2. Commit changes to `main`, including the hidden `.github/workflows/pages.yml` and `.nojekyll`.
3. In **Settings → Pages → Build and deployment → Source**, select **GitHub Actions** (one-time).
4. The **Deploy Aztec Modding** workflow runs on every push to `main`: it validates with `scripts/check_site.py`, rebuilds the console previews, the blog feed and `catalog.json`, then deploys to Pages. The deployment URL appears in the workflow and in Pages settings.
5. Live address: https://aztecyt2022.github.io/AZTCGW/ (after the first Pages deployment succeeds).

Docs: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages

## Publish a download

Edit the `files` list in `assets/v2/downloads.json`, then mirror the same change into `catalog.json` (or rerun the build) so local preview matches. Each entry carries:

- `id` (unique), `project`, `filename`, `kind`, `bytes`, `sha256`.
- `status`: `available`, `pending` or `locked`. Only `available` files expose a link; `pending`/`locked` deliberately show as unavailable and must have an empty `url`.
- `host`: `github-release` (a GitHub Releases asset), `github` (a file bundled in this repo under `downloads/…`) or `dropbox`.
- `channel`: e.g. `Public release`, `Archived release set`, `Private test`.
- Version labels: `appVersion` / `releaseVersion` for app and menu builds; `.prx` menu files also need `gameVersion`, `mpVersion`, `zmVersion`, `loaderVersion` and `versionNote`.
- `releaseNote`: plain text, rendered as text, not HTML.

For a `github-release` file the `url` must be
`https://github.com/aztecyt2022/<repo>/releases/download/<tag>/<filename>`.
Add a matching entry to the `history` list (`project`, `version`, `title`, `summary`) so the change appears in Downloads → History. Run `python3 scripts/check_site.py` before committing — it verifies IDs, sizes, checksums, links and history.

## Active projects and release repositories

Only projects in the active catalogue appear in the download centre and history. Release assets are hosted in the per-project repositories below (or bundled in this repo); there is no single release repository.

| Project | Current version | Release source |
|---|---|---|
| R3D ORB1S OS+ | 1.00 | `aztecyt2022/R3D-ORB1S-OS-` |
| R3D K1T | 2.27 | `aztecyt2022/R3D-K1T` |
| VSH PS4 | 3.9.2 | `aztecyt2022/VHS-PS4` |
| R3D AC1D — Black Ops I | 1.84 | `aztecyt2022/Black-Ops-1-Mod-menu` |
| R3D AC1D — Black Ops II | 1.84 | `aztecyt2022/Black-ops-2-mod-menu` |
| PS4 A.U.B | 1.22 | pending — no standalone public file (built into VSH PS4) |

Version numbers and tags are examples, not confirmations of availability or compatibility.

## News and community

Edit `blog/posts.json` for articles and `blog/sources.json` for public feed sources; `scripts/build_blog.py` generates the feed that is merged into `catalog.json` at deploy time. Public release notes also appear under Releases. Notes are rendered as plain text, not executable HTML.

Social links (GitHub, YouTube, Discord) live in `index.html`. The site links directly to these platforms; it does not embed a live Discord chat or automatically retrieve YouTube videos. Verify the links before publishing.

## Preview and edit

Run `python3 -m http.server 8000` here and open http://localhost:8000. Edit `assets/v2/*.css` for themes, `assets/v2/downloads.json` for the catalogue and history, `blog/*.json` for news, and `index.html` for layout; the entry script is `assets/v2/boot-451.js`. The workflow checks JavaScript and JSON and deploys only site files. No release binaries are stored in the repository; downloads are served from each project's GitHub Releases (or Dropbox).

## R3D appearance gallery

The R3D AC1D UI concept archive is preserved under `assets/r3d/` in PNG and SVG. The gallery displays ten presets with full-size images and colour palettes, three logo previews and an appearance settings mockup. These are concept images, not installable themes or game assets; the website theme selector is independent. Use `assets/gallery.js` and the gallery markup in `index.html` to modify the preview interaction.

## Giveaways

The site can list published campaigns from a separate Cloudflare Worker. No database credentials or recovery secret belong in GitHub, and the entry service stays disabled until configured. See [giveaway setup](giveaway-backend/SETUP.md) for the entry methods, receipts, deployment, owner commands and tests.

## Application previews

Archived interface previews are stored under `assets/r3d/app-previews/` and listed in `catalog.json` `previews`. These are design previews, not verified current console screenshots.
