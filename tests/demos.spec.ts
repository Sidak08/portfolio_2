import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {
  available,
  original,
  seed,
  conflict,
  insert,
  fits,
} from "../app/demos/reservation/engine";
import { dishes, quote, addLine } from "../app/demos/restaurant/engine";
const app = (p: Page) => p.locator(".demoWindow");
const button = (p: Page, name: string) =>
  app(p).getByRole("button", { name, exact: true });
async function open(p: Page, id: string) {
  await p.goto("/#demo/" + id);
  if (id !== "emnist") {
    await expect(app(p).locator("iframe")).toBeVisible();
    await button(
      p,
      id === "reservations" ? "Booking simulator" : "Order simulator",
    ).click();
  }
  await expect(app(p).locator(".demoApp")).toBeVisible();
}
test.beforeEach(({ page }) => {
  page.on("pageerror", (e) => {
    throw e;
  });
});
test("catalogue snapshot and placement rules", () => {
  expect(dishes).toHaveLength(80);
  const combo = dishes.find((d) => d.name === "Veg Curry Combo")!;
  expect(addLine([], combo, "", 1)).toEqual([]);
  const lines = addLine([], combo, "daal-tadka", 2);
  expect(quote(lines)).toEqual({ subtotal: 3198, tax: 416, total: 3614 });
  const bookings = seed("tomorrow");
  expect(
    conflict(bookings, { ...bookings[0], id: -1, time: bookings[0].time + 60 }),
  ).toBe(true);
  expect(
    available(original, bookings, 6, "today", 1140).map((t) => t.id),
  ).toEqual([3, 9]);
  expect(fits({ ...original[0], x: original[1].x }, original)).toBe(false);
  expect(fits(insert(original, true)!, original)).toBe(true);
});
test("floor drag, edit history, double bookings and the guest view", async ({
  page: p,
}) => {
  await open(p, "reservations");
  const w = app(p);
  const table = w.locator(".furniture").nth(1);
  await button(p, "Edit floor").click();
  const box = (await table.boundingBox())!;
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await p.mouse.down();
  await p.mouse.move(box.x + box.width / 2 + 36, box.y + box.height / 2, {
    steps: 5,
  });
  await p.mouse.up();
  const moved = await table.getAttribute("transform");
  expect(moved).not.toBe("translate(240 80)");
  await button(p, "Undo").click();
  await expect(table).toHaveAttribute("transform", "translate(240 80)");
  await button(p, "Redo").click();
  await expect(table).toHaveAttribute("transform", moved!);
  await table.press("ArrowRight");
  await expect(table).not.toHaveAttribute("transform", moved!);
  await button(p, "Round").click();
  await expect(w.locator(".furniture")).toHaveCount(13);
  await button(p, "Delete table").click();
  await button(p, "Reset layout").click();
  await button(p, "Manage").click();
  await w.getByLabel("Guest name").fill("Lee");
  await w.getByLabel("Evening time").press("ArrowRight");
  await w.getByLabel("Evening time").press("ArrowLeft");
  await expect(w.getByLabel("Guest name")).toHaveValue("Lee");
  await expect(
    w.getByLabel("Party size").locator('[value="6"]'),
  ).toBeDisabled();
  await w.getByLabel("Booking time").selectOption("1200");
  await expect(w.getByRole("alert")).toContainText("overlaps");
  await expect(button(p, "Create reservation")).toBeDisabled();
  await w.getByLabel("Booking time").selectOption("1140");
  await button(p, "Create reservation").click();
  await expect(w.locator(".reservationInfo")).toContainText("Lee");
  await button(p, "Edit").click();
  await w.getByLabel("Guest name").fill("Lee Chen");
  await w.locator(".furniture").nth(2).click();
  await expect(button(p, "Save changes")).toBeDisabled();
  await w.getByLabel("Date", { exact: true }).fill("2034-07-26");
  await expect(w.getByLabel("Guest name")).toHaveValue("Lee Chen");
  await button(p, "Save changes").click();
  await expect(w.locator(".bookingList")).toHaveText(/Lee Chen.*T3/);
  await expect(w.locator(".reservationInfo")).toContainText("Lee Chen");
  await button(p, "Mark seated").click();
  await button(p, "Complete reservation").click();
  await expect(w.locator(".bookingList")).not.toContainText("Lee Chen");
  await button(p, "Book a table").click();
  await w.getByLabel("Party size").selectOption("4");
  await w.getByLabel("Guest name").fill("Rin");
  await button(p, "Confirm booking").click();
  await expect(w.locator(".confirmation")).toContainText("Rin");
  await button(p, "View in Manage").click();
  await expect(w.locator(".bookingList")).toContainText("Rin");
  const selected = w.locator(".furniture[aria-pressed=true]");
  await expect(selected).toHaveAttribute("aria-label", /reserved/);
  await button(p, "Cancel reservation").click();
  await expect(selected).toHaveAttribute("aria-label", /open/);
  await expect(w.locator(".bookingList")).not.toContainText("Rin");
  await button(p, "Undo cancellation").click();
  await expect(w.locator(".bookingList")).toContainText("Rin");
});
test("local ONNX outputs for EMNIST samples, pen strokes and intermediate maps", async ({
  page: p,
}) => {
  const onnx = p.waitForResponse("**/models/emnist.onnx");
  await open(p, "emnist");
  expect((await onnx).ok()).toBeTruthy();
  const w = app(p),
    guess = w.locator(".prediction b");
  await expect(guess).toHaveText("7", { timeout: 15000 });
  await expect(w.locator(".probabilities>div")).toHaveCount(5);
  await button(p, "All characters").click();
  for (const s of "0378AgZ") {
    await button(p, "Load sample " + s).click();
    await expect(guess).toHaveText(s);
  }
  await button(p, "Digits").click();
  await button(p, "Clear").click();
  await expect(guess).toHaveCount(0);
  const area = w.locator(".inkpad canvas");
  const box = (await area.boundingBox())!;
  await p.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.14);
  await p.mouse.down();
  await p.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.85, {
    steps: 12,
  });
  await p.mouse.up();
  await expect(guess).toHaveText(/\d/);
  await w.getByText("Explore the neural network").click();
  await button(p, "Conv 1").click();
  await expect(w.locator(".mapStrip canvas")).toHaveCount(32);
  await button(p, "Pool 2").click();
  await expect(w.locator(".mapStrip canvas")).toHaveCount(64);
  await expect(w.locator(".mapStrip canvas").first()).toHaveAttribute(
    "width",
    "7",
  );
  await button(p, "Output").click();
  await expect(w.locator(".mapStrip button")).toHaveCount(62);
  await button(p, "Undo").click();
  await expect(guess).toHaveCount(0);
});
test("pickup order, priced options, restaurant fulfillment and two-way stock", async ({
  page: p,
}) => {
  await open(p, "heart-of-india");
  const w = app(p),
    q = w.getByLabel("Search menu");
  await q.fill("Veg Curry Combo");
  const add = button(p, "Add Veg Curry Combo");
  await expect(add).toBeDisabled();
  await w
    .getByLabel("Choose your curry for Veg Curry Combo", { exact: true })
    .selectOption("daal-tadka");
  await add.click();
  await q.fill("Garlic Naan");
  await button(p, "Add Garlic Naan").click();
  await expect(w.locator(".totals")).toContainText("$22.58");
  await button(p, "Pickup checkout").click();
  await w.getByLabel("Pickup name").fill("Demo");
  await w.getByText("Place demo order", { exact: false }).click();
  await expect(w.locator(".receipt")).toContainText("Daal Tadka");
  await button(p, "Restaurant").click();
  await expect(w.locator(".receipt")).toContainText("$22.58");
  await button(p, "Start preparing").click();
  await button(p, "Mark paid at store").click();
  await button(p, "Customer").click();
  await expect(w.locator(".orderProgress h3")).toHaveText("Preparing");
  await expect(w.locator(".orderProgress")).toContainText("Paid at store");
  await button(p, "Restaurant").click();
  await button(p, "Mark ready for pickup").click();
  await button(p, "Complete order").click();
  await button(p, "Menu availability").click();
  await w.getByLabel("Find menu item").fill("Garlic Naan");
  await button(p, "Available · Garlic Naan").click();
  await button(p, "Customer").click();
  await expect(w.locator(".orderProgress h3")).toHaveText("Completed");
  await button(p, "Menu").click();
  await q.fill("Garlic Naan");
  await expect(w.locator(".dish")).toContainText("Unavailable");
  await expect(button(p, "Add Garlic Naan")).toHaveCount(0);
});
test("project window history, focus, reset, expansion and lazy loading", async ({
  page: p,
}) => {
  const requested: string[] = [];
  p.on("request", (r) => {
    if (/\.onnx|\.wasm/.test(r.url())) requested.push(r.url());
  });
  await p.goto("/#projects");
  await expect(p.locator("#lab, [href$='#lab']")).toHaveCount(0);
  await expect(p.locator("#projects + #resume")).toHaveCount(1);
  await expect(p.locator(".archiveGrid .launchDemo")).toHaveCount(3);
  const link = p.locator('.archiveGrid a[href="#demo/reservations"]');
  await link.scrollIntoViewIfNeeded();
  const y = await p.evaluate(() => scrollY);
  await link.click();
  await expect(button(p, "Close demo")).toBeFocused();
  await button(p, "Expand demo").click();
  await button(p, "Restore window").click();
  await button(p, "Booking simulator").click();
  await button(p, "Edit floor").click();
  await button(p, "Reset demo").click();
  await expect(button(p, "Manage")).toHaveAttribute("aria-pressed", "true");
  await button(p, "Reset demo").focus();
  await p.keyboard.press("Shift+Tab");
  await expect(app(p).locator("summary").last()).toBeFocused();
  await p.keyboard.press("Escape");
  await expect(app(p)).toHaveCount(0);
  await expect(link).toBeFocused();
  expect(Math.abs((await p.evaluate(() => scrollY)) - y)).toBeLessThan(2);
  await p.goForward();
  await expect(app(p)).toBeVisible();
  await p.goBack();
  await expect(app(p)).toHaveCount(0);
  expect(requested).toEqual([]);
});
test("phone layout and local demo accessibility", async ({
  page: p,
  browserName,
}) => {
  await p.setViewportSize({ width: 375, height: 812 });
  for (const id of ["reservations", "heart-of-india", "emnist"]) {
    await open(p, id);
    const w = app(p);
    if (id === "emnist")
      await expect(w.locator(".prediction b")).toHaveText("7", {
        timeout: 15000,
      });
    if (id === "heart-of-india") {
      await w.getByLabel("Menu category").selectOption("curries");
      await w.getByLabel("Search menu").fill("Saag (");
      await w.getByLabel(/Choose protein/).selectOption("goat");
      await w.getByRole("button", { name: /Add Saag/ }).click();
      await expect(w.locator(".mobileBag")).toBeInViewport();
      await w.locator(".mobileBag").click();
      await expect(w.locator(".receipt")).toContainText("Goat");
    }
    if (browserName === "chromium") {
      const violations = (
        await new AxeBuilder({ page: p }).include(".demoWindow").analyze()
      ).violations;
      expect(violations.map((v) => [v.id, v.nodes[0].target])).toEqual([]);
    }
    expect(
      await w
        .locator(".demoBody")
        .evaluate((n) => n.scrollWidth <= n.clientWidth),
    ).toBe(true);
    await button(p, "Close demo").click();
    await expect(w).toHaveCount(0);
  }
});
test("featured entry, unavailable model recovery and keyboard close", async ({
  page: p,
}) => {
  await p.route("**/models/emnist.onnx", (r) => r.abort(), { times: 1 });
  await p.goto("/#projects");
  await p.getByLabel("Show EMNIST").click();
  const preview = p.locator(".bill .slide:not([inert]) .projectBrowser");
  await expect(preview.getByText("Couldn’t run the model.")).toBeVisible();
  await preview.getByRole("button", { name: "Retry" }).click();
  await expect(preview.locator(".prediction b")).toHaveText("7", {
    timeout: 15000,
  });
  const link = preview.getByLabel("Expand preview");
  await link.click();
  await p.keyboard.press("Control+k");
  await expect(p.locator("dialog:modal")).toHaveCount(1);
  await p.keyboard.press("Escape");
  await expect(link).toBeFocused();
  await p.goto("/projects/heart-of-india");
  await p.locator(".masthead .launchDemo").click();
  await app(p)
    .frameLocator("iframe")
    .locator(".hero-actions")
    .getByText("View Menu")
    .click();
  await expect(
    app(p)
      .frameLocator("iframe")
      .getByPlaceholder(/Butter Chicken/),
  ).toBeVisible();
  await button(p, "Order simulator").click();
  await expect(app(p).locator(".kitchen")).toBeVisible();
  await p.goBack();
  await expect(app(p)).toHaveCount(0);
});
