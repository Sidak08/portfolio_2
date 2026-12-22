# Project window verification

Production screenshots use Chromium at 375 × 812, 390 × 844, 768 × 1024, 1440 × 900 and 1920 × 1080. Filenames give the viewport width. Desktop images are reduced for review. Checked the rendered windows in Firefox and WebKit at phone and desktop widths too. All demos run without WebGL.

| Project | Phone | Tablet | Desktop | Additional state |
| --- | --- | --- | --- | --- |
| Neon Bistro | [390](reservations-390.jpg) | [768](reservations-768.jpg) | [1440](reservations-1440.jpg) | [Edit floor](edit390.jpg) |
| EMNIST | [390](emnist-390.jpg) | [768](emnist-768.jpg) | [1440](emnist-1440.jpg) | [Activations](network1440.jpg) |
| Heart of India | [390](heart-of-india-390.jpg) | [768](heart-of-india-768.jpg) | [1440](heart-of-india-1440.jpg) | [Kitchen ticket](orders1440.jpg) |

[Projects into Résumé](seam1440.jpg)

## Review and changes

The first visual review found crowded phone categories, hard-to-read empty receipt text, booking drafts lost when comparing times and an unclear drawing affordance. Phones now use a native menu selector, the receipt uses dark ink, date and table changes retain the draft, and instructions sit directly above the drawing surface.

The technical review found an invalid status role, inconsistent availability labels, hidden focus behind the bag, an invalid drop clearing its own warning and a missing alternative to dragging. The fixes use a live heading, matching accessible labels, reserved bag space, persistent validation, and tap and keyboard movement. The booking engine rejects overlaps and over-capacity edits. Both order and booking cancellations can be undone.

Browser testing found Chromium restoring the section anchor after closing an archive demo. Focus and scroll are now restored after fragment handling. Manual checks included expanded layers, a custom combo receipt, order progress, stock changes, floor editing, a booking confirmation and the page transition. Chromium axe checks of the active dialog at 390 and 1440 covered these secondary states without violations. The screenshot and Playwright checks are browser emulation, not physical device or assistive technology certification.

Run the full suite with npm test after a production build. tests/demos.spec.ts covers the three application paths plus retry after a failed model request, keyboard navigation, browser history and deferred model loading. The example digits and characters are real samples selected from the test split. The suite checks browser outputs for those samples, not accuracy on arbitrary handwriting.
