# Repetition Studio

Repetition Studio is a browser-based creative tool by [Second Realm](https://secondrealm.art). It builds typographic compositions by repeating words and phrases across a canvas. Each pass varies the placement, scale, system font, and color. You set the constraints and can regenerate the layout as you work.

[Open the live application](https://secondrealm.art/tools/repetition)

![Repetition Studio with its controls open beside a generated typographic composition](docs/repetition-editor.jpg)

Use Repetition Studio to generate a field of repeated text. For manual, layer-by-layer typography, see [TYPE](https://github.com/secondrealm/type).

## Make a composition

1. Add words or phrases under **Words and layout**. Use the × beside a phrase to remove it.
2. Choose a background and build a text palette. Add or remove colors from the palette, or select **Randomize colors** to change the colors while keeping the current layout.
3. Adjust **Words on canvas** to change the density. Choose horizontal, vertical, either diagonal, or random rotation. **Flip word direction** turns words in a fixed orientation by 180 degrees.
4. Use **Regenerate layout** to generate another arrangement with the same settings, or **Randomize** to vary the colors, palette size, density, direction, and layout together.
5. Hide the panel for a clear view of the composition. The compact controls let you show the panel again, randomize, or export.

## Export

**Save as JPEG** downloads the current composition, including the background. **Copy to clipboard** copies it as a PNG image in browsers that support image clipboard writes. Controls are omitted from both outputs.

The output uses the current viewport dimensions multiplied by the device pixel ratio, capped at 2. Resizing regenerates the arrangement, so set the window size before making a composition you want to keep. Use HTTPS or localhost for clipboard copying. If a browser blocks image clipboard access, use **Save as JPEG**.

[View a composition exported from the editor](docs/repetition-example.jpg)

## Run locally

Serve the `app/` directory using Python 3:

```sh
git clone https://github.com/secondrealm/repetition.git
cd repetition
python3 -m http.server 8000 --bind 127.0.0.1 --directory app
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). Use a current browser with Canvas 2D and Blob downloads. The app can also be served from a subdirectory. It requires no package installation, build step, account, or backend.

## Test

Run the dependency-free tests with Node.js 22 or newer:

```sh
node --test
```

See the [architecture and audit notes](docs/architecture.md) for the composition model, browser requirements, and known limits.

## Deployment

Repetition Studio deploys independently through Vercel’s Git integration. See the [deployment and website integration notes](docs/architecture.md#deployment-and-website-integration) for project settings, local development, releases, and rollback.

## License

Created by Eric Rhodes ([Second Realm](https://secondrealm.art)). Copyright © 2026 Eric Rhodes. Released under the [MIT License](LICENSE). The app uses system font stacks and does not bundle font files.
