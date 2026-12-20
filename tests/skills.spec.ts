import { expect, test, type Page } from "@playwright/test";
import { skills } from "../content/profile";

const tracks = (page: Page) => page.locator("#skills [data-track]");
const position = (page: Page) =>
  tracks(page)
    .first()
    .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);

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
  const list = page.locator("#skills");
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
  await page.waitForTimeout(400);
  const x = await position(page);
  await page.evaluate(() => window.scrollBy({ top: 110, behavior: "instant" }));
  await expect
    .poll(async () => Math.abs((await position(page)) - x))
    .toBeGreaterThan(20);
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
