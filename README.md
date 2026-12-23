# Sidak Singh · sidak.dev

A static Next.js App Router portfolio. The hero uses Luis Zuno’s three PNG layers with independent pointer and scroll transforms, a Canvas 2D rain overlay and Toronto local time. Tap the clock for a personal detail. Open the command palette with ⌘K, Ctrl+K or Commands in the mobile menu for motion settings and artwork credits. Motion preferences are stored locally.

## Terminal intro

A three-second intro plays on the first direct homepage visit in a tab and on both normal and hard refreshes of `/` or `/#home`. The monospace session animates an SSH command, lists the project slugs from the current build and types npm start. They never execute a command, authenticate a visitor or make a network connection. The street loads underneath and is immediately accessible with JavaScript disabled. Direct section links, history navigation, a saved pause preference and reduced motion bypass the intro.

Choose Skip intro, press Escape or scroll to dismiss it. Refresh the homepage to replay the intro. The text and first-visit check live in app/boot.tsx and timing lives in app/boot.module.css. Keep the safety timeout longer than the reveal when changing timing.

## Run locally

Use Node 24, npm, Git and tar. No credentials or database are needed. See the project preview source and publication notes below before deploying.

    npm ci
    npm run dev

Open http://localhost:3000. Run a production build with the following commands.

    npm run build
    npm start -- -p 3202

Open http://localhost:3202. Stop any older production server before rebuilding. The automated tests reuse port 3202 or launch the production build there.

    npx playwright install chromium firefox webkit
    npm run lint
    npm run typecheck
    npm test

Tests cover the production routes, browser history, keyboard commands, mobile menu, filtering, missing artwork, motion controls, clipboard in Chromium, a 60-entry search fixture and a Chromium axe audit. Screenshots go to qa/. The local Lighthouse summary in qa/lighthouse.json is one simulated mobile run against localhost. Field INP and device-specific frame rates remain unmeasured.

## Add a project

Copy examples/project.json to content/projects/my-project.json. Replace the example content and remove optional keys you cannot verify. The filename is the unique lowercase, hyphenated URL slug. Supply title, summary and nonempty arrays for technologies and categories. Use existing category spellings where possible. Search also checks tags and section text.

Optional fields include role, status, tags, github, live, demo, scene, npm, sections, featured and screenshots. Use HTTPS for external links. Use demo for an external video. Use sandbox to enable a local application as described below. Use a canonical npm package URL for the install command. The sections object maps each heading to its paragraph, in reading order. Each screenshot has src and alt fields. Place permitted images under public/projects/my-project/ and reference them as /projects/my-project/filename.webp. Record their rights in ASSETS.md.

A positive featured number sets display order. The first five appear in the full-width showcase. The résumé lists all featured projects. Omit featured for ordinary entries. Related links use shared categories. Rebuild to validate the content and refresh the archive, generated routes and sitemap. Restart the dev server if a new file does not appear.

## Maintain the profile

Edit content/profile.ts for jobs, education, achievements, skills and contact details. Job rows share the current date range in their mapping function. Change that mapping when positions have distinct dates. Home biography and education live in app/sections.tsx. Update social URLs in the home structured data and icon links if handles change. The résumé path lives in content/profile.ts. Keep the private original at the ignored /resume.pdf in the repo root. Only use a phone-free, reviewed copy in public/documents/resume.pdf. Regenerate the first-page preview with `pdftoppm -f 1 -l 1 -scale-to 1584 -singlefile -png public/documents/resume.pdf public/documents/resume`. For high-density displays also run `pdftoppm -f 1 -l 1 -scale-to-x 1960 -scale-to-y -1 -singlefile -png public/documents/resume.pdf public/documents/resume-large`. The HTML version at /resume remains printable.

## Replace scenery

Keep originals and licence evidence. Update ASSETS.md and public/credits.txt. Current layers in public/art are 192 pixels high with widths of 256, 256 and 352 in back-to-front order. Preserve transparency and tile alignment. Adjust background sizing, color filters, marker coordinates and mobile focal points in app/globals.css. Update transforms in app/scene.tsx, project artwork in app/panels.tsx, overlapping scenery in app/transitions.css and the preload in app/page.tsx. Review the favicon and social preview separately. Keep all content reachable with motion disabled and artwork blocked.

Each project can define a scene object with a folder slug and a six-digit hex accent including the # sign. In public/art/projects/<folder>/ supply sky.webp, middle.webp and front.webp with aligned 576 × 324 frames and transparent upper layers, plus a transparent sign.svg mask. Follow the example in content/projects/reservations.json. Omit scene to use a text panel. The paper preview after Projects uses the same resume setting as the navigation links and displays the matching PNG so the browser’s PDF viewer never intercepts scrolling.

## Deployment

Verify permission to distribute both embedded applications before publishing a build. The RSVP repository licence prohibits redistribution. After owner authorization, import the repository into Vercel using the Next.js preset, Node 24 and the default output settings. Use a protected preview to verify navigation, media rights, contact links, printable résumé and canonical URLs. Promote only with explicit approval. The intended canonical origin is https://sidak.dev in app/layout.tsx, app/page.tsx, app/sitemap.ts and app/robots.ts. No deployment or DNS changes are part of local setup.

## Scope and research

The public Spritefolio listing informed the environmental navigation. Rauno Freiberg, Emil Kowalski, Takuya Matsuyama, Bruno Simon and Brittany Chiang informed the interaction and reading hierarchy. Reference access was through public pages and listings, without an exhaustive hands-on interaction review. The asset search covered the six suggested itch.io listings, OpenGameArt, CraftPix, Lospec, GameDev Market, public repositories and The Spriters Resource for reference. The 2017 street archive supplied independently licensed source layers. Other packs lacked a matching visual style, clear provenance or suitable freely available layers.

The portfolio uses one nighttime street and eight illustrated project skylines. Featured projects use interactive previews above the searchable archive. Dedicated interior artwork, a personal sprite, alternate times of day and individual project screenshots are absent. No model predictions are simulated. The eight supplied projects use owner-provided descriptions. RsvpSysNext matches the Next.js booking stack. ReservationSys has a different frontend. Other public projects were left out pending stronger evidence of completeness. External deployments may change independently.

## Section transitions

The homepage shares background layers across adjacent sections. In app/transitions.css, adjust --reach to change how far the next scene extends behind the previous content. The foreground reflection follows the same transform as the storefronts. Keep the clipping distance in sync with the observer margin in app/scene.tsx. The Experience skyline moves with native scroll timelines where supported. Pausing motion or enabling reduced motion keeps the artwork static. If replacing the UNI-Sign layers, also review the crop behind Skills. A straight divider separates Experience from Featured projects.

## Interactive branch

Change the street weather between drizzle, downpour and clear. Weather effects are visual only. The featured projects rotate every 6.5 seconds in view. Hover or focus a slide to hold it. Picking a project, swiping, using the arrows or interacting with a preview stops rotation until Play. Search applies to the separate archive below.

An optional `showcase` object in each featured project JSON file takes a short `label` for the picker, a sentence or two of `copy` about an engineering decision and an optional `interaction`. See `content/projects/emnist.json`. Without this object, the showcase uses the title, summary and available scene. The two small interactions in `app/showcase-demos.tsx` are `drawing` (28 × 28 input only, no classifier inference) and `status-bar` (browser color preview). The Reservations and Heart of India sandbox keys instead render the original app previews described below. Add future interactions to the schema in `content/data.ts` and the component registry in `app/showcase-demos.tsx`.

The archive uses app/archive-layout.ts to pack the filtered projects into twelve-column bands of two or three items. A single match spans the full row. The layout changes to one column below 701px. A shared IntersectionObserver in app/use-panel-center.ts activates project and experience hover effects at the viewport center. Paired tiles split the row into consecutive scroll zones, left then right. Moving the pointer over a row takes priority until scrolling resumes. Paused and reduced motion modes suppress the automated effect. See qa/review.md for the critique and audit.

### Technical skills

The About section opens with two looping skill tracks at /#skills. Both rows move continuously in opposite directions at 36 pixels per second. Scrolling down speeds them up and scrolling up slows them down. They ease back to cruising speed when scrolling stops. Drag horizontally, use the previous and next buttons, or use the arrow keys while a control has focus. Use the pause control to hold the current position. Hover, keyboard focus and manual stepping leave autoplay enabled. View all switches to a static categorized list. The global motion preference takes precedence.

Edit the arrays in content/profile.ts for both the website and print résumé. Add a matching entry to the icon map in app/technology.tsx. Use an existing Lucide glyph for concepts or a licensed, transparent SVG under public/skills for a technology mark. Record any new icon source in ASSETS.md and public/credits.txt.

## Interactive project windows

### Original app previews

Reservations opens first in Featured projects. Its 12 tables are laid out in three or four columns based on initial frame width. Pick a table on the canvas or use Select table. In Edit layout, move furniture by dragging it or select a table, tab to the movement control and use arrow keys. Heart of India opens directly on the menu. Customize a dish, place a local order with the sample checkout details, then switch between Kitchen and Track. The frame stays mounted across project switches and expansion. Reset or reload to clear it.

`npm run dev` and `npm run build` invoke `scripts/previews/build.mjs`. The first run reads pinned revisions from sibling Git checkouts `../RsvpSysNext` and `../heart_india`, or fetches the pinned GitHub commits if the repositories are absent. Set `RSVP_SOURCE` or `HEART_SOURCE` to point at other checkouts. Working tree changes are ignored. Git archives of the selected files are cached in `node_modules/.cache/portfolio-previews`. To change revisions, edit the pins, review the component adapters and run `npm run previews`, then rebuild and run `npm test -- tests/previews.spec.ts`.

The esbuild adapters compile selected frontend components into ignored `public/previews/` bundles. The RSVP canvas dashboard uses the original editor, drawing tools and table reservation controls. Heart of India opens on the original homepage. Its header, footer, logo, About page, menu, cart, checkout, order tracking, policy pages and kitchen dashboard run locally. The public page adapters use the pinned menu and original fallback content for unconfirmed hours and policy drafts. The kitchen is available from the footer and after checkout. Live website opens the external restaurant site. The iframe has an opaque origin. CSP blocks network connections and form destinations. Local adapters replace navigation, storage, quote and order APIs, database writes and account access. The app previews have no live data, sign-in, payment processing or push notifications. Use sample data only.

The generated bundles are intended for local review. Check the rights notes in ASSETS.md before any public distribution. Generated files in public are served by Next.js even though Git ignores them.

### Project windows

Visit /#demo/reservations, /#demo/emnist or /#demo/heart-of-india. The same fragments work on /projects and individual project pages. The `sandbox` field in a project JSON file enables Try demo (Explore site for Heart of India) on archive and detail pages. Reservations and Heart of India open the original frontend by default with a separate simulator for the portfolio-specific flows. Switching modes starts a fresh session. Register new keys in content/data.ts and map each key to a lazy import in app/demos/window.tsx. Each window is a native dialog. Closing or resetting discards its local state. No service credentials are required.

- The booking simulator for Neon Bistro uses fictional bookings in the Toronto calendar day. A 90-minute reservation blocks overlapping intervals on the same table. The example editor uses a 10-unit grid and keeps booked tables and capacity valid across layout edits. The production project has configurable floor elements, a MongoDB dashboard and link-based booking. The sandbox has its own in-memory engine.
- The order simulator for Heart of India reads app/demos/restaurant/menu.json. This snapshot contains the catalogue fields from the original menu. To update, copy items and each category’s id and name from the source and review the required groups before release. Each current group is single-select. The operator can change availability, preparation state and payment flags. The demo uses default non-inclusive HST rounded per order line. Only simulated data belongs here.
- The embedded drawing pad in the showcase is an input preview. Open Try demo for real local inference. The classifier downloads the model, test examples and WebAssembly on demand. next.config.mjs copies the runtime from the installed onnxruntime-web version into ignored public/ort. Serve those files from the same origin. The uncompressed WASM is about 14 MiB, so enable HTTP compression and cache it when hosting. No handwriting is sent to a server.

### Reproduce or replace the classifier

The checked-in ONNX file is ready to run. It was trained for this portfolio using Sidak08/convolutional_multilayer_perceptron at 1ddb90b. No matching saved ConvMLP was present. The local training wrapper imports that repository's model, uses its AdamW settings, cross entropy, batch size 128, 10 epochs and seed 42, with tensor batches and Apple MPS acceleration where available. The training run selected epoch 9, and the original evaluation command checked that checkpoint. Because the source selects on the test split, its score should not be reported as an independent performance estimate. The example inputs are selected for demonstration, including an ambiguous seven. They are not an evaluation set.

For reproduction, use Python 3.11, an unmodified checkout of the original repository and the torchvision EMNIST dataset under DATA/EMNIST/raw. The evaluation command imports torchvision with download=True, so use an existing complete local dataset or a writable dataset directory.

    python3 -m venv .venv
    . .venv/bin/activate
    pip install torch==2.16.0 torchvision==0.29.2 numpy==2.4.6 onnx==1.24.0 onnxruntime==1.32.0
    sh scripts/emnist.sh /path/to/convolutional_multilayer_perceptron /path/to/DATA

Supply a third argument with a compatible original best_model.pt to skip training. It must contain model_state_dict, model_config and epoch for the default 62-class model. Keep checkpoints outside public. The wrapper evaluates, exports and compares all 12 exported tensors against PyTorch on 64 test images. Rebuild and run `npm test -- demos.spec.ts` after replacing the assets. Review the example fixtures if a replacement model classifies a sample differently.

The native input is 1 × 1 × 28 × 28 float32, light strokes on black, in [0, 1]. The browser centers hand-drawn strokes by their bounding box, fits the longer side to 24 pixels, and transposes the grayscale array into EMNIST's orientation. Dataset samples bypass cropping and scaling. The preview transposes back to upright. Digits mode computes a conditional softmax over logits 0–9. All characters uses all 62 in digit, uppercase and lowercase order. The layer view exposes both convolution blocks, normalization, activation, pooling, flattening, the hidden layer and raw logits. Each spatial map has its own intensity scale.
