# Sidak Singh · sidak.dev

A static Next.js App Router portfolio. The hero uses Luis Zuno’s three PNG layers with independent pointer and scroll transforms, a Canvas 2D rain overlay and Toronto local time. Tap the clock for a personal detail. Open the command palette with ⌘K, Ctrl+K or Commands in the mobile menu for motion settings and artwork credits. Motion preferences are stored locally.

## Terminal intro

A three-second intro plays on the first direct homepage visit in a tab and on both normal and hard refreshes of `/` or `/#home`. The monospace session animates an SSH command, lists the project slugs from the current build and types npm start. They never execute a command, authenticate a visitor or make a network connection. The street loads underneath and is immediately accessible with JavaScript disabled. Direct section links, history navigation, a saved pause preference and reduced motion bypass the intro.

Choose Skip intro, press Escape or scroll to dismiss it. Refresh the homepage to replay the intro. The text and first-visit check live in app/boot.tsx and timing lives in app/boot.module.css. Keep the safety timeout longer than the reveal when changing timing.

## Run locally

Use Node 24 and npm. No credentials, database or environment variables are needed.

    npm ci
    npm run dev

Open http://localhost:3000. Run a production build with the following commands.

    npm run build
    npm start -- -p 3202

Open http://localhost:3202. Stop any older production server before rebuilding. The automated tests reuse port 3202 or launch the production build there.

    npx playwright install chromium firefox webkit
    npm test

Tests cover the production routes, browser history, keyboard commands, mobile menu, filtering, missing artwork, motion controls, clipboard in Chromium, a 60-entry search fixture and a Chromium axe audit. Screenshots go to qa/. The local Lighthouse summary in qa/lighthouse.json is one simulated mobile run against localhost. Field INP and device-specific frame rates remain unmeasured.

## Add a project

Copy examples/project.json to content/projects/my-project.json. Replace the example content and remove optional keys you cannot verify. The filename is the unique lowercase, hyphenated URL slug. Supply title, summary and nonempty arrays for technologies and categories. Use existing category spellings where possible. Search also checks tags and section text.

Optional fields include role, status, tags, github, live, demo, scene, npm, sections, featured and screenshots. Use HTTPS for external links. A demo can also point to the interactive layer walkthrough at /#lab. Use a canonical npm package URL for the install command. The sections object maps each heading to its paragraph, in reading order. Each screenshot has src and alt fields. Place permitted images under public/projects/my-project/ and reference them as /projects/my-project/filename.webp. Record their rights in ASSETS.md.

A positive featured number sets display order. The first five appear in the full-width showcase. The résumé lists all featured projects. Omit featured for ordinary entries. Related links use shared categories. Rebuild to validate the content and refresh the archive, generated routes and sitemap. Restart the dev server if a new file does not appear.

## Maintain the profile

Edit content/profile.ts for jobs, education, achievements, skills and contact details. Job rows share the current date range in their mapping function. Change that mapping when positions have distinct dates. Home biography and lab explanations live in app/sections.tsx. Update social URLs in the home structured data and icon links if handles change. The résumé path lives in content/profile.ts. Keep the private original at the ignored /resume.pdf in the repo root. Only use a phone-free, reviewed copy in public/documents/resume.pdf. Regenerate the first-page preview with `pdftoppm -f 1 -l 1 -scale-to 1584 -singlefile -png public/documents/resume.pdf public/documents/resume`. For high-density displays also run `pdftoppm -f 1 -l 1 -scale-to-x 1960 -scale-to-y -1 -singlefile -png public/documents/resume.pdf public/documents/resume-large`. The HTML version at /resume remains printable.

## Replace scenery

Keep originals and licence evidence. Update ASSETS.md and public/credits.txt. Current layers in public/art are 192 pixels high with widths of 256, 256 and 352 in back-to-front order. Preserve transparency and tile alignment. Adjust background sizing, color filters, marker coordinates and mobile focal points in app/globals.css. Update transforms in app/scene.tsx, project artwork in app/panels.tsx, overlapping scenery in app/transitions.css and the preload in app/page.tsx. Review the favicon and social preview separately. Keep all content reachable with motion disabled and artwork blocked.

Each project can define a scene object with a folder slug and a six-digit hex accent including the # sign. In public/art/projects/<folder>/ supply sky.webp, middle.webp and front.webp with aligned 576 × 324 frames and transparent upper layers, plus a transparent sign.svg mask. Follow the example in content/projects/reservations.json. Omit scene to use a text panel. The paper preview under AI Lab uses the same resume setting as the navigation links and displays the matching PNG so the browser’s PDF viewer never intercepts scrolling.

## Deployment

After owner authorization, import the repository into Vercel using the Next.js preset, Node 24 and the default output settings. Use a protected preview to verify navigation, media rights, contact links, printable résumé and canonical URLs. Promote only with explicit approval. The intended canonical origin is https://sidak.dev in app/layout.tsx, app/page.tsx, app/sitemap.ts and app/robots.ts. No deployment or DNS changes are part of local setup.

## Scope and research

The public Spritefolio listing informed the environmental navigation. Rauno Freiberg, Emil Kowalski, Takuya Matsuyama, Bruno Simon and Brittany Chiang informed the interaction and reading hierarchy. Reference access was through public pages and listings, without an exhaustive hands-on interaction review. The asset search covered the six suggested itch.io listings, OpenGameArt, CraftPix, Lospec, GameDev Market, public repositories and The Spriters Resource for reference. The 2017 street archive supplied independently licensed source layers. Other packs lacked a matching visual style, clear provenance or suitable freely available layers.

The portfolio uses one nighttime street and eight illustrated project skylines. About and AI Lab are reading and technical sections. Featured projects use interactive previews above the searchable archive. Dedicated interior artwork, a personal sprite, alternate times of day and individual project screenshots are absent. No model predictions are simulated. The eight supplied projects use owner-provided descriptions. RsvpSysNext matches the Next.js booking stack. ReservationSys has a different frontend. Other public projects were left out pending stronger evidence of completeness. External deployments may change independently.

## Section transitions

The homepage shares background layers across adjacent sections. In app/transitions.css, adjust --reach to change how far the next scene extends behind the previous content. The foreground reflection follows the same transform as the storefronts. Keep the clipping distance in sync with the observer margin in app/scene.tsx. The skyline strips move with native scroll timelines where supported. Pausing motion or enabling reduced motion keeps the artwork static. If replacing the UNI-Sign, Boom-Box.ai or Scrapyard Brampton layers, also review their crops behind Skills, Projects and AI Lab.

## Interactive branch

Change the street weather between drizzle, downpour and clear. Weather effects are visual only. The featured projects rotate every 6.5 seconds in view. Hover or focus a slide to hold it. Picking a project, swiping, using the arrows or interacting with a preview stops rotation until Play. Search applies to the separate archive below.

An optional `showcase` object in each featured project JSON file takes a short `label` for the picker, a sentence or two of `copy` about an engineering decision and an optional `interaction`. See `content/projects/emnist.json`. Without this object, the showcase uses the title, summary and available scene. The four local interactions in `app/showcase-demos.tsx` are `drawing` (28 × 28 input only, no classifier inference), `checkout` (one sample order key reused on retries), `seating` (sample table capacities) and `status-bar` (browser color preview). None of them submit data or place orders. Add future interactions to the schema in `content/data.ts` and the component registry in `app/showcase-demos.tsx`.

The archive uses app/archive-layout.ts to pack the filtered projects into twelve-column bands of two or three items. A single match spans the full row. The layout changes to one column below 701px. A shared IntersectionObserver in app/use-panel-center.ts activates project and experience hover effects at the viewport center. Paired tiles split the row into consecutive scroll zones, left then right. Moving the pointer over a row takes priority until scrolling resumes. Paused and reduced motion modes suppress the automated effect. See qa/review.md for the critique and audit.

### Technical skills

The About section opens with two looping skill tracks at /#skills. Both rows move continuously in opposite directions at 36 pixels per second. Scrolling down speeds them up and scrolling up slows them down. They ease back to cruising speed when scrolling stops. Drag horizontally, use the previous and next buttons, or use the arrow keys while a control has focus. Use the pause control to hold the current position. Hover, keyboard focus and manual stepping leave autoplay enabled. View all switches to a static categorized list. The global motion preference takes precedence.

Edit the arrays in content/profile.ts for both the website and print résumé. Add a matching entry to the icon map in app/technology.tsx. Use an existing Lucide glyph for concepts or a licensed, transparent SVG under public/skills for a technology mark. Record any new icon source in ASSETS.md and public/credits.txt.
