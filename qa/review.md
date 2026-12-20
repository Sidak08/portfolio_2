# Interactive portfolio review

The paired JPEGs in this directory show the original on the left and the final version on the right. The before and after folders include four viewport widths, 390, 768, 1440 and 1920. Full-page images start with a route number. In order from 0 through 11 these are home, archive, résumé, 404, AI Que Cards, Boom-Box.ai, EMNIST, Heart of India, iOS Status Bar, Reservations, Scrapyard and UNI-Sign. The motion captures show a transition in progress. The after folder also includes reverse transitions.

## Five passes

1. Centered both sections on a shared grid, adjusted typography, softened controls and moved project search above the carousel. Baseline typing caused a 392px jump.
2. Separated dates and locations at small widths. Restored a two-column tablet layout, adjusted heading spacing and sorted the directory alphabetically. Captures now scroll to lazy images without modifying hydration attributes.
3. Removed cross-fading text overlap while retaining the city layer transitions. Reviewed forward and reverse animation frames.
4. Compared the production build with the development layout. New bounds tests found a roughly 3px horizontal shift as the featured number changed.
5. Reserved counter space. Verified centered rows and headings, stable controls and search position across four widths in three engines. Independently checked detail navigation state and synthesized touch.

## Critique, audit and polish

Impeccable independent heuristic review moved from 30/36 to 34/36. The source detector and independent rendered checks found no remaining major issue. The main technical audit findings involved control movement, long text measure, inherited animation transitions and responsive metadata spacing. Reviewed the full archive and all eight detail routes. The visual hierarchy favors a single centered section heading and left-aligned descriptions. Retained the six original destinations and the scene controls after Taste flagged the number of hero labels and section count. These controls are the interactive navigation the brief requests.

28 Playwright checks passed. Two Chromium-only axe checks were skipped on other engines. No unexpected browser console errors or horizontal overflow in the final Chromium capture sweep. Lighthouse is a local simulated mobile run. Physical devices, screen-reader speech and field performance remain unverified. The skyline is licensed environmental artwork. No unverified inference outputs or customer examples were added.

## Skills carousel follow-up

Reviewed the default and grouped views and scroll response at 320, 390, 768, 1440 and 1920 CSS pixels. The skills/ folder contains the captures. Keyboard focus and manual stepping stop automatic movement. A live media query handles system motion changes when there is no explicit override. The full view spells out MCP. All 30 external SVGs have transparent corners. Generic concepts use Lucide. Chromium touch emulation confirmed horizontal dragging and vertical page scrolling over the carousel. The follow-up suite passed 34 checks with two expected skips.

## Continuous motion and section colors

The latest comparison sheets are in qa/palette, named by viewport width. Each sheet shows Home, About, Skills, Experience, Projects, AI Lab, Contact and the grouped skill list. The outer six destinations share their heading or primary action color with their active links. Skills has its own violet accent within About.

The independent critique scored 30/32 applicable heuristic points. The detector noted violet as a common choice. It stays because it belongs to the pixel street palette and provides strong contrast on the dark surface. The centered directories and left-aligned reading sections retain the established layout. Review covered mobile and desktop, hover, arrow stepping, forward and backward scroll, reduced motion, pause and resume. The new speed check measures movement across the repeated track seam. Production Playwright results were 37 passes and the two expected non-Chromium axe skips.
