import { expect, test, type Page } from "@playwright/test";
import { skills } from "../content/profile";

const tracks = (page: Page) => page.locator("#skills [data-track]");
const position = (page: Page) =>
  tracks(page)
    .first()
    .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);

test("both skill lanes fill the viewport throughout a loop", async ({
  page,
}) => {
  await page.goto("/#skills");
  await expect(tracks(page)).toHaveCount(2);
  for (const width of [320, 390, 768, 1440, 1920, 3440]) {
    await page.setViewportSize({ width, height: 850 });
    await page.getByRole("button", { name: "Previous skills" }).click();
    const rows = await tracks(page).evaluateAll((tracks) =>
      tracks.map((track) => {
        const viewport = track.parentElement!.getBoundingClientRect();
        const run = track.querySelector("ul")!.getBoundingClientRect();
        return { left: viewport.left, width: viewport.width, cycle: run.width };
      }),
    );
    for (const row of rows) {
      expect(row.left).toBe(0);
      expect(row.width).toBe(width);
      expect(row.cycle).toBeGreaterThanOrEqual(width);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
});

test("skills are open, keyboard steps loop, and every skill has an icon", async ({
  page,
}) => {
  await page.goto("/#skills");
  await expect(page.locator("body")).toHaveClass("paused");
  await expect(tracks(page)).toHaveCount(2);
  const button = page.getByRole("button", { name: "Next skills" });
  await button.focus();
  const x = await position(page);
  const count = await tracks(page)
    .first()
    .locator("ul")
    .first()
    .locator("li")
    .count();
  await button.press("ArrowRight");
  expect(await position(page)).not.toBe(x);
  for (let i = 1; i < count; i++) await button.press("ArrowRight");
  expect(await position(page)).toBeCloseTo(x, 1);
  await button.press("ArrowLeft");
  expect(await position(page)).not.toBe(x);
  await page.getByRole("button", { name: "View all" }).click();
  const list = page.getByRole("region", { name: "Technical skills and tools" });
  await expect(
    list.getByRole("heading", { name: /technical skills/i }),
  ).toHaveCount(0);
  await expect(list.locator("li")).toHaveCount(
    Object.values(skills).flat().length,
  );
  await expect(list.locator("li :is(img,svg)")).toHaveCount(
    Object.values(skills).flat().length,
  );
  await expect(list.getByText("Model Context Protocol (MCP)")).toBeVisible();
  for (const width of [320, 390, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 850 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  await list.getByRole("button", { name: "Carousel" }).click();
  await expect(tracks(page)).toHaveCount(2);
  await page.goto("/resume");
  await expect(page.locator("main")).toContainText(
    "Java, JavaScript, TypeScript",
  );
});

test("motion follows scroll, pauses and respects changing system preferences", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#skills");
  await expect(tracks(page).first()).toBeInViewport();
  const start = await position(page);
  await expect.poll(() => position(page)).not.toBe(start);
  const container = page.locator("#skill-view");
  await container.hover();
  // Keep the pointer over the tracks and a manual control focused throughout.
  const next = page.getByRole("button", { name: "Next skills" });
  await next.press("ArrowRight");
  await expect(page.getByLabel("Pause skills carousel")).toBeVisible();
  const speeds = await page.evaluate(async () => {
    const rows = [
      ...document.querySelectorAll<HTMLElement>("#skills [data-track]"),
    ];
    const sample = () =>
      rows.map((row) => new DOMMatrix(getComputedStyle(row).transform).m41);
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    async function measure(delta: number) {
      window.scrollBy({ top: delta, behavior: "instant" });
      await wait(140);
      const before = sample(),
        start = performance.now();
      await wait(240);
      const seconds = (performance.now() - start) / 1000;
      // Crossing into the identical copy resets the transform by one list width.
      return sample().map((x, i) => {
        const cycle = rows[i]
          .querySelector("ul")!
          .getBoundingClientRect().width;
        const deltaX = x - before[i];
        return (deltaX - Math.round(deltaX / cycle) * cycle) / seconds;
      });
    }
    await wait(1100);
    const idle = await measure(0);
    const fast = await measure(110);
    const slow = await measure(-110);
    await wait(1150);
    return [idle, fast, slow, await measure(0)];
  });
  for (const [upper, lower] of speeds) {
    expect(upper).toBeLessThan(0);
    expect(lower).toBeGreaterThan(0);
    expect(Math.abs(lower + upper)).toBeLessThan(1);
  }
  const [idle, fast, slow, settled] = speeds.map((pair) => pair[1]);
  expect(fast).toBeGreaterThan(idle * 1.2);
  expect(slow).toBeLessThan(idle * 0.9);
  expect(settled).toBeGreaterThan(slow);
  await page.mouse.move(1, 1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("body")).toHaveClass("paused");
  const still = await position(page);
  await page.waitForTimeout(180);
  expect(await position(page)).toBe(still);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(() => position(page)).not.toBe(still);
  await page.getByRole("button", { name: "Pause skills carousel" }).click();
  await expect(
    page.getByRole("button", { name: "Resume skills carousel" }),
  ).toBeVisible();
  const stopped = await position(page);
  await page.waitForTimeout(180);
  expect(await position(page)).toBe(stopped);
});

test("section colors distinguish destinations and match the active menu", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("body")).toHaveClass("paused");
  const colors = new Set<string>();
  for (const id of [
    "home",
    "about",
    "skills",
    "experience",
    "projects",
    "resume",
    "contact",
  ]) {
    await page
      .locator("#" + id)
      .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    const title = page.locator(
      id === "home"
        ? ".primary"
        : id === "skills"
          ? '#skills [aria-controls="skill-view"]'
          : "#" + id + " h2",
    );
    const color = await title.evaluate((el) =>
      el.classList.contains("primary")
        ? getComputedStyle(el).backgroundColor
        : getComputedStyle(el).color,
    );
    colors.add(color);
    if (id !== "skills") {
      const link = page.locator('nav a[href="/#' + id + '"]');
      await expect(link).toHaveAttribute("aria-current", "location");
      await expect(link).toHaveCSS("color", color);
    }
  }
  expect(colors.size).toBe(7);
});
