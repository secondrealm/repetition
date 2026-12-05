# Architecture and audit

Repetition Studio’s source was extracted from `public/code/repetition.html` in the Second Realm website. At extraction, the source file matched the deployed HTML byte for byte. The original URL, `/code/repetition.html`, now redirects to [secondrealm.art/tools/repetition](https://secondrealm.art/tools/repetition).

| File | Responsibility |
| --- | --- |
| `app/index.html` | Controls, accessible labels, and the drawing canvas |
| `app/style.css` | Original panel, canvas, and responsive layout styles |
| `app/app.js` | Editor state, input handling, Canvas rendering, JPEG downloads, and clipboard copying |
| `app/composition.js` | Testable helpers for colors, density, angles, phrase ordering, and glyph placement |
| `test/repetition.test.mjs` | Dependency-free tests for composition logic and relative assets |
| `docs/` | A browser screenshot and a JPEG produced by the app |

## Composition and output

The generator shuffles the supplied phrases and places each one at least once before filling the remaining positions from the phrase list. Each placement records a system font, font size, position, angle, and a fractional palette position. Color-only changes reuse those positions with the current palette. Increasing density extends the layout. Changes to phrases, direction, or viewport size, and explicit regeneration, create a new arrangement.

Drawing uses Canvas 2D and `requestAnimationFrame`. A temporary canvas merges the background with the artwork for JPEG export and clipboard PNG. File download uses a Blob URL. Clipboard copying uses `ClipboardItem` and `navigator.clipboard.write`.

## Portability, security, and attribution

- The extraction separates styles and scripts and moves composition helpers into a small file for tests. The control markup, styling, editor interactions, and export formats come from the original application.
- The website's favicon switcher, site-root icon paths, canonical URL, and dynamically generated share image were excluded. The standalone runtime loads only its local scripts and stylesheet. Its asset loader follows TYPE’s inert-template pattern. On the slashless website path it uses `/tools/repetition/` as the asset base. At the standalone root and on a local static server it uses the document directory.
- The release was checked for credentials, tracking, external runtime calls, and bundled dependencies. User-supplied phrases enter the interface as text and are painted on canvas.
- The original **Copyright (c) 2026 Eric Rhodes** MIT notice is preserved in the HTML and root license, including in the release ZIP. There are no bundled third-party font files or libraries.

## Current limits

- State lives in memory. Refreshing the page resets the composition. There is no project import, seed entry, or fixed artboard size.
- JPEG and clipboard images follow the viewport and device pixel ratio, with the ratio capped at 2. Resizing generates a new layout. Font availability and glyph metrics vary by device.
- The controls accept up to 100 phrase entries at 80 characters each. The density slider runs from 50 to 3,000 in steps of 50. Removing all phrases clears the artwork.
- Flip applies to the fixed directions. Random rotation already chooses a full-circle angle for each placement.
- Clipboard image writing depends on a secure context, a user gesture, and browser permissions. Some browsers or embedded contexts reject it. JPEG export remains available.

## Deployment and website integration

The canonical source is [secondrealm/repetition](https://github.com/secondrealm/repetition). The Vercel project is [repetition](https://vercel.com/secondrealms-projects/repetition) on the existing `secondrealms-projects` team.

| Setting | Value |
| --- | --- |
| Git repository / production branch | `secondrealm/repetition` / `main` |
| Framework preset | Other |
| Root directory | `app` |
| Install and build commands | Empty |
| Output directory | `.` relative to `app` |
| Environment variables | None |
| Stable production origin | [repetition-orcin.vercel.app](https://repetition-orcin.vercel.app/) |
| Public application | [secondrealm.art/tools/repetition](https://secondrealm.art/tools/repetition) |

The website owns the `/tools` directory. It rewrites `/tools/repetition` and `/tools/repetition/` to the dedicated project's root, and `/tools/repetition/:asset*` to its corresponding asset. The website keeps the original public URL in the browser. Query strings are preserved. Both `/code/repetition.html` and `/repetition.html` redirect permanently to `/tools/repetition`. Static responses require cache revalidation.

For standalone development, serve `app/` as shown in the README. To test both repos locally, set `REPETITION_DEV_ORIGIN` in the Astro website checkout to that local server. The website's dev proxy otherwise uses the stable deployment.

Push a topic branch for a Vercel preview and run `node --test`. A push to `main` deploys the standalone app automatically. Once the production deployment is verified, tag its commit and publish a new ZIP containing the static app and MIT notice. Use a new version for each release so the existing tags and ZIPs stay reproducible.

To roll back an editor issue, revert the bad change in this repository and let the Git integration deploy the revert. For a website routing issue, use the previous verified website deployment or revert the website integration commits. Restore the deleted legacy HTML before reverting the redirects if the fallback needs that file. Then verify the public and legacy URLs.
