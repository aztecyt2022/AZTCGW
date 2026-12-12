# Aztec Modding V2.00 — publishing the blog

The public website has Home, R3D AC1D and Blog. Removed V1.33 sections stay removed; original assets and backend remain in source history/repository, not the deployed site.

## Automatic sources
GitHub Actions rebuilds on main pushes, manual dispatch and every three hours (scheduled runs may be delayed). Public GitHub release metadata from the explicit repository allowlist and the public YouTube upload Atom feed are generated into the deployed static JSON. No account tokens or private chat access are needed. If YouTube cannot resolve its handle, copy the channel's UC identifier into blog/sources.json. Failed sources are labelled and omitted until the next successful build. The feed contains recent releases/videos, not an unlimited historical archive. Refresh on the site reloads the published snapshot; it does not trigger a GitHub workflow.

## Publish approved notes
Edit blog/posts.json using GitHub's editor or ask ChatGPT in a connected conversation to publish a specific approved public update. Append a unique id, source (development or facebook), ISO timestamp with timezone, title, summary and optional HTTPS url. Facebook posts must link to the configured group. Commit on main to rebuild. Do not put credentials, private chats, unpublished files or personal data into this public repository. The system never automatically exports ChatGPT conversations. Facebook Groups API was removed in 2024; group posts require owner-curated links/summaries rather than automatic scraping. No visitor editing interface is provided.

Official YouTube: https://www.youtube.com/@AztecModding2026
Official Facebook group: https://www.facebook.com/groups/aztecyt25
