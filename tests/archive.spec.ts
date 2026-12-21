import { test, expect } from "@playwright/test";
import { archiveShapes } from "../app/archive-layout";

// Any total, including filtered results, should produce complete grid rows.
test("tile combinations fill every band for zero through 100 projects", () => {
  const spans = {
    portrait: 5,
    landscape: 7,
    panorama: 7,
    compact: 5,
    half: 6,
    full: 12,
  };
  for (let count = 0; count <= 100; count++) {
    const shapes = archiveShapes(count);
    expect(shapes).toHaveLength(count);
    let remaining = 12,
      next = 12;
    for (const shape of shapes) {
      remaining -= spans[shape];
      if (shape === "portrait") next -= 5;
      if (remaining < 0) throw Error("Overfilled grid for " + count);
      if (!remaining) {
        remaining = next;
        next = 12;
      }
    }
    expect([remaining, next]).toEqual([12, 12]);
  }
});

test("grid aligns after filtering and preserves search position", async ({
  page,
}) => {
  await page.goto("/projects");
  await page.evaluate(() => document.fonts.ready);
  const grid = page.locator(".archiveGrid");
  const search = page.locator("#search");
  for (const width of [320, 390, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [query, count] of [
      ["", 8],
      ["react", 5],
      ["ios status", 1],
      ["unmatched phrase", 0],
    ] as const) {
      await search.evaluate((el) =>
        el.scrollIntoView({ block: "start", behavior: "instant" }),
      );
      const initial = (await search.boundingBox())!.y;
      await search.fill(query);
      await expect(grid.locator(".project")).toHaveCount(count);
      expect(Math.abs((await search.boundingBox())!.y - initial)).toBeLessThan(
        2,
      );
      const stats = await grid.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const list = Array.from(el.children, (c) => c.getBoundingClientRect());
        const far = Math.max(...list.map((r) => r.bottom));
        const coverage = list.reduce(
          (area, r) =>
            area +
            (r.width + parseFloat(getComputedStyle(el).columnGap)) *
              (r.height + parseFloat(getComputedStyle(el).rowGap)),
          0,
        );
        const gap = parseFloat(getComputedStyle(el).rowGap);
        return {
          overflows:
            document.documentElement.scrollWidth > innerWidth ||
            [...el.children].some(
              (c) =>
                c.scrollWidth > c.clientWidth + 1 ||
                c.scrollHeight > c.clientHeight + 1,
            ),
          filled:
            !list.length ||
            Math.abs(coverage / (box.width + gap) - (far - box.top + gap)) < 1,
          columns: new Set(list.map((r) => Math.round(r.left))).size,
        };
      });
      expect(stats.overflows, query + " at " + width).toBe(false);
      expect(stats.filled).toBe(true);
      if (count > 1) expect(stats.columns > 1).toBe(width > 700);
    }
    await search.clear();
  }
});

test("centered tiles light up without pointer input and reset on exit", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/projects");
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await page.mouse.move(0, 0);
    const first = page.locator(".archiveGrid .project").first();
    const next = page.locator(".archiveGrid .project").nth(2);
    for (const tile of [first, next]) {
      await tile.evaluate((el) =>
        el.scrollIntoView({ behavior: "instant", block: "center" }),
      );
      await expect(tile).toHaveAttribute("data-centered", "");
      await expect
        .poll(() =>
          tile
            .locator(".vista img")
            .evaluateAll(
              (els) =>
                new Set(els.map((el) => getComputedStyle(el).transform)).size,
            ),
        )
        .toBe(3);
    }
    await expect(first).not.toHaveAttribute("data-centered", "");
    await expect(first.locator(".sign i")).toHaveCSS("transform", "none");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(next.locator(".vista img").first()).toHaveCSS(
      "transform",
      "none",
    );
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
});
