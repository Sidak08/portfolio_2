import { projects } from "../content/data";
import { test, expect } from "@playwright/test";

test.use({ reducedMotion: "no-preference" });

test("first visit types the command, prints the log and opens the street", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/");
  const intro = page.locator("#terminal-intro");
  await expect(intro).toBeVisible();
  await expect(intro.getByRole("button", { name: /Skip intro/ })).toBeVisible();
  await expect(intro.locator("code")).toHaveText([
    "ssh sidak.dev",
    "ls -1 projects",
    "npm start",
  ]);
  await expect(intro.locator("code").first()).toHaveCSS(
    "font-family",
    /IBM Plex Mono/,
  );
  await expect(
    intro.getByText(projects[0].slug, { exact: true }),
  ).toBeVisible();
  await expect(intro.getByText("> next start")).toBeVisible();
  await expect(intro).toBeHidden();
  await expect(page.locator(".primary")).toBeInViewport();
  expect(errors).toEqual([]);
});

test("refresh replays the intro while links and history bypass it", async ({
  page,
}) => {
  const intro = page.locator("#terminal-intro");
  await page.goto("/");
  await intro.getByRole("button").click();
  await page.reload();
  await expect(intro).toBeVisible();
  await intro.getByRole("button").click();
  await page.goto("/#home");
  await expect(intro).toBeHidden();
  await page.reload();
  await expect(intro).toBeVisible();
  await intro.getByRole("button").click();
  await page.goto("/projects");
  await page.goBack();
  await expect(intro).toBeHidden();
  await page.goto("/?return");
  await expect(intro).toBeHidden();
});

test("skip, keyboard return, wheel and motion change", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const intro = page.locator("#terminal-intro");
  await intro.getByRole("button", { name: /Skip intro/ }).click();
  await expect(intro).toBeHidden();
  await expect(page.getByRole("button", { name: "Replay intro" })).toHaveCount(
    0,
  );
  await page.reload();
  await expect(intro).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".skip")).toBeFocused();
  await expect(page.locator("h1")).toBeInViewport();
  await page.reload();
  await expect(intro).toBeVisible();
  await page.mouse.wheel(0, 650);
  await expect(intro).toBeHidden({ timeout: 1500 });
  await expect(page.locator("h1")).toBeInViewport();
  await page.reload();
  await expect(intro).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(intro).toBeHidden({ timeout: 1500 });

  await page.getByLabel("Menu").click();
  await page.locator("nav").getByText("About").click();
  await expect(page).toHaveURL(/#about$/);
});

test("bypasses deep links and disabled motion", async ({ page }) => {
  const intro = page.locator("#terminal-intro");
  await page.goto("/#projects");
  await expect(intro).toBeHidden();
  await expect(page.locator("#projects h2")).toBeInViewport();
  await page.reload();
  await expect(intro).toBeHidden();
  await page.evaluate(() => (localStorage.motion = "off"));
  await page.goto("/?return");
  await expect(intro).toBeHidden();
  await page.reload();
  await expect(intro).toBeHidden();
  await page.evaluate(() => localStorage.removeItem("motion"));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(intro).toBeHidden();
  await expect(page.locator(".primary")).toBeInViewport();
});

test("without JavaScript the street is immediately usable", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    await page.goto("/");
    await expect(page.locator("#terminal-intro")).toBeHidden();
    await page.locator(".primary").click();
    await expect(page).toHaveURL(/#projects$/);
  } finally {
    await page.close();
  }
});
