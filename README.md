# AZTEC MODDING — Website V1.32

Static GitHub Pages site, upgraded from V1.31. The main site does not require a backend; secure giveaways require the separately deployed Worker and D1 database.

## Publish and automatically deploy
1. Use the existing public GitHub repository `aztecyt2022/AZTCGW`. The configured release repository is the same repository.
2. Extract the ZIP and commit all contents to `main`, including hidden `.github/workflows/pages.yml` and `.nojekyll`. Git command line or GitHub Desktop is recommended so hidden files are included.
3. In **Settings → Pages → Build and deployment → Source**, select **GitHub Actions**.
4. Under **Actions**, select **Deploy Aztec Modding → Run workflow**, choosing `main`. Future pushes to `main` automatically deploy. The deployment URL appears in the workflow and Pages settings.
5. Expected address for the suggested repository: https://aztecyt2022.github.io/AZTCGW/ (after Pages deployment succeeds).

Docs: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages

## Publish a download
In the configured public release repository, open Releases → Draft a new release. Create a tag from the project ID, `-v`, and its version, e.g. `bo2-mp-v3.57`. Attach only approved distributable files, enter release notes and publish. The website reads the public release API on load and on Refresh releases. The newest matching release is selected by publication date, including explicitly labelled prereleases; older releases appear in the expanded history. The website shows uploaded assets, names, sizes, notes and dates; GitHub auto-generated source archives are not included. Up to 300 recent repository releases are read per sync. No API token is stored or required. If the API is unavailable, configured versions and manual links remain available (or previously loaded release data in the current page session). Release data is not proof of compatibility.

| Project ID | Example tag |
|---|---|
| r3d-loader | r3d-loader-v1.13 |
| bo2-mp | bo2-mp-v3.57 |
| bo2-zm | bo2-zm-v0.82 |
| bo1-mp | bo1-mp-v0.84 |
| bo1-zm | bo1-zm-v0.86 |
| orbiz | orbiz-v1.09 |
| fan | fan-v1.0 |

Only projects in the active catalogue appear in the public release feed and download centre. Tags for removed projects are ignored. Tags are examples, not confirmations of release availability or version numbers. To add a manual download without using GitHub Releases, set the project's `url` and `version` in `assets/projects.js`. Empty URLs deliberately show as unavailable. Where a GitHub release exists, its details are authoritative and a manual link is only used when no matching release exists.

## News and community
Edit `updates` in `assets/projects.js`. Each entry has `type` (`announcement`, `changelog` or `development`), ISO `date`, `title`, `text`, and optional `pinned:true`. The first pinned item appears above the news filter. Public release notes also automatically appear under Releases. Notes are rendered as plain text, not executable HTML.

The social links use the previously supplied GitHub account, YouTube handle and Gaming Dome Discord invite. Verify or replace them before publishing. The site links directly to these platforms; it does not embed a live Discord chat or automatically retrieve YouTube videos.

## Preview and edit
Open `index.html` or run `python3 -m http.server 8000` here and visit http://localhost:8000. Edit `assets/style.css` for themes, `assets/projects.js` for catalogue and news, and `index.html` for layout. The workflow checks JavaScript syntax and deploys only site files. No release binaries are included.

## R3D appearance gallery
The supplied R3D AC1D UI concept archive is preserved under `assets/r3d/` in PNG and SVG formats. The gallery displays ten presets with full-size images and colour palettes, three logo previews and an appearance settings mockup. These are concept images, not installable themes or game assets. The website theme selector is independent. Use `assets/gallery.js` and the gallery markup in `index.html` to modify the preview interaction.

## Giveaways (V1.30)
The website lists published campaigns from a separate Cloudflare Worker. No database credentials or recovery secret belong in GitHub. The entry service is disabled until configured. See [giveaway setup](giveaway-backend/SETUP.md) for all four methods, receipts, deployment, owner commands and tests.

## V1.32 application previews
Three archived V1.60 / loader V1.24.46 interface previews are stored under `assets/r3d/app-previews/`. These are design previews, not verified current console screenshots. Original appearance concepts remain available.
