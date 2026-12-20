# Interactive portfolio review

Each comparison shows the previous version on the left and the revision on the right. The last row shows the section after AI Lab. Contact now follows the résumé.

[390 px](390.jpg) · [768 px](768.jpg) · [1440 px](1440.jpg) · [1920 px](1920.jpg)

## Five passes

1. Removed the three floating hero links and moved the command launcher and animation preference to the footer. Matched the home controls to the warm storefront lights.
2. Checked eight project scenes, separate links, technology icons, spacing and responsive layout. Two independent reviewers identified the risk of a changing carousel link, a dense first job description and small résumé type.
3. Paused rotation during hover and keyboard reading, tightened the experience copy, enlarged the paper preview and visually separated search from featured projects. The searchable archive stays below the carousel so filtering leaves controls in place.
4. Inspected the carousel mid-transition. Removed the text overlap while retaining the skyline dissolve. Verified the same slide stayed under the pointer for longer than the rotation interval.
5. Tested fast navigation from motion preferences to the hero. Replaced competing visibility checks with one observer and repeated the regression test six times in Chromium.

## Checks

Inspected responsive screenshots of the home sections, archive, project details and printable résumé. The production build and TypeScript checks passed. Playwright reported 43 passes across Chromium, Firefox and WebKit. The two skipped runs are duplicates of the Chromium-only axe test. Additional axe runs on the homepage, reservations case study and printable résumé reported no violations. The Impeccable changed-file detector returned no findings.

Live links were checked for the intended landing pages. No orders, payments, account creation or camera tests were performed. The white résumé preview links to the printable HTML version until the owner supplies a PDF. The PDF embed has yet to be verified with that file.
