import { expect, test } from "@playwright/test";

test("scenery spans section boundaries without intercepting navigation", async ({
  page,
}) => {
  await page.goto("/#home");
  await page.evaluate(() => document.fonts.ready);
  for (const width of [390, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const result = await page.evaluate(() => {
      const crossing = ["skills", "experience", "resume", "contact"].map(
        (id) => {
          const el = document.getElementById(id)!;
          const art = getComputedStyle(
            el,
            id === "experience" ? "::after" : "::before",
          );
          const top = parseFloat(art.top);
          return {
            id,
            overlaps: top < 0 && top + parseFloat(art.height) > 0,
            decorative: art.pointerEvents === "none",
            reduced: art.animationName === "none",
          };
        },
      );
      const scene = document.querySelector(".scene")!;
      const projects = document.getElementById("projects")!;
      return {
        divider: getComputedStyle(projects).borderTopStyle,
        backdropTop: getComputedStyle(projects, "::before").top,
        skyline: getComputedStyle(projects, "::after").content,
        crossing,
        reflection: getComputedStyle(
          scene.querySelector("i:nth-child(3)")!,
          "::after",
        ).backgroundImage,
        width: document.documentElement.scrollWidth,
      };
    });
    expect(result.width).toBe(width);
    expect(result.divider).toBe("solid");
    expect(result.backdropTop).toBe("0px");
    expect(result.skyline).toBe("none");
    expect(result.reflection).toContain("foreground.png");
    for (const layer of result.crossing)
      expect(layer).toMatchObject({
        overlaps: true,
        decorative: true,
        reduced: true,
      });
  }
  await page.locator("#home .scroll").click();
  await expect(page.locator("#about h2")).toBeInViewport();
  await page.locator("#contact .links a[href='#home']").click();
  await expect(page.locator("#home h1")).toBeInViewport();
});
