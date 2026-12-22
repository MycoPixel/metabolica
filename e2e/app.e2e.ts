import { expect, test, type Page } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";

// The pathway files are read as plain JSON (not imported) so this works under Playwright's ESM loader.
const PATHWAYS: { id: string; active: boolean; steps?: unknown[] }[] = readdirSync("src/data")
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(`src/data/${f}`, "utf8")));

// Smoke tests of what a student actually does. They fail on any uncaught error or console error (blocked
// web fonts aside: the test machine may be offline), and on any structure that failed to draw.

const IGNORED = /fonts\.(googleapis|gstatic)|ERR_|Failed to load resource/;

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" && !IGNORED.test(m.text())) errors.push(`console: ${m.text()}`);
  });
  return errors;
}

async function open(page: Page, hash: string, lang: "en" | "es" = "en") {
  await page.addInitScript((l) => {
    try {
      if (!localStorage.getItem("metabolica-lang")) localStorage.setItem("metabolica-lang", l);
    } catch {
      /* storage blocked */
    }
  }, lang);
  await page.goto(`/#/${hash}`);
}

for (const pathway of PATHWAYS.filter((p) => p.active)) {
  test(`every step of "${pathway.id}" renders without errors or missing structures`, async ({ page }) => {
    const errors = watchErrors(page);
    const steps = (pathway.steps ?? []) as { id: number; specialContent?: string; substrates: unknown[]; products: unknown[] }[];
    await open(page, pathway.id);
    await expect(page.getByRole("progressbar").first()).toBeVisible(); // the explorer has mounted
    for (const step of steps) {
      // Each step is opened through its deep link, so the test does not depend on how fast the page mounts.
      await page.evaluate((h) => (location.hash = h), `#/${pathway.id}/${step.id}`);
      await expect(page.getByRole("progressbar").first()).toBeVisible();
      const where = `${pathway.id} step ${step.id}`;
      if (!step.specialContent) {
        // Every substrate and product has a structure on screen (drawn asynchronously, so poll for it).
        const expected = step.substrates.length + step.products.length;
        await expect
          .poll(() => page.locator("main canvas, main svg[role=img]").count(), { message: `${where}: structures on screen`, timeout: 4000 })
          .toBeGreaterThanOrEqual(expected);
      }
      await page.waitForTimeout(150);
      await expect(page.getByText("Structure unavailable"), where).toHaveCount(0);
    }
    expect(errors).toEqual([]);
  });
}

test("deep links open the right step and fall back safely", async ({ page }) => {
  await open(page, "glycolysis/5");
  await expect(page.getByText("Aldolase cleavage").first()).toBeVisible();
  await page.goto("/#/glycolysis/9999");
  await page.reload();
  await expect(page.locator("main")).toContainText("Glycolysis");
  await page.goto("/#/not-a-pathway");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("keyboard shortcuts move between steps, toggle quiz and carbon numbering", async ({ page }) => {
  await open(page, "gluconeogenesis/2");
  const hashBefore = await page.evaluate(() => location.hash);
  await page.keyboard.press("ArrowRight");
  expect(await page.evaluate(() => location.hash)).not.toBe(hashBefore);
  await page.keyboard.press("q");
  await expect(page.getByText("Guess the product")).toBeVisible();
  await page.keyboard.press("q");
  await page.keyboard.press("c");
  await expect(page.getByRole("button", { name: /carbon numbering/i })).toHaveAttribute("aria-pressed", "true");
});

test("switching language translates the interface", async ({ page }) => {
  await open(page, "");
  await page.getByRole("button", { name: "Switch to Spanish" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByText("Repaso espaciado").first()).toBeVisible();
});

test("a reaction step offers an EnlaceCraft link with a reaction payload", async ({ page }) => {
  await open(page, "glycolysis/3");
  const link = page.getByRole("link", { name: /Open in EnlaceCraft/ });
  await expect(link).toHaveAttribute("href", /#reaction=[A-Za-z0-9_-]+$/);
});

test("a spaced-review session can be completed and progress is kept", async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, "review");
  await page.getByRole("button", { name: "Start review" }).click();
  await expect(page.getByText(/Card 1 of/)).toBeVisible();
  for (let guard = 0; guard < 20; guard++) {
    const section = page.locator("section[aria-live]").first();
    const questions = section.locator("div.rounded-xl");
    for (let i = 0; i < (await questions.count()); i++) await questions.nth(i).locator("button").first().click();
    await page.getByRole("button", { name: /Next card|Finish/ }).click();
    if (await page.getByText("Session complete").count()) break;
  }
  await expect(page.getByText("Session complete")).toBeVisible();
  const saved = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("metabolica-progress-v1") ?? "{}")).length);
  expect(saved).toBeGreaterThan(0);
  await page.reload();
  await page.goto("/#/");
  await expect(page.getByText(/\d+ due/).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("the pathway map lists what a selected pathway receives and hands on", async ({ page }) => {
  await open(page, "map");
  await page.getByRole("button", { name: "TCA Cycle" }).click();
  await expect(page.getByText("Receives from")).toBeVisible();
  await expect(page.getByRole("button", { name: "Open pathway" })).toBeVisible();
});

test("the study sheet draws every structure before printing", async ({ page }) => {
  await open(page, "glycolysis/3");
  await page.evaluate(() => {
    const w = window as unknown as { __printed?: { figures: number; drawn: number } };
    window.print = () => {
      w.__printed = {
        figures: document.querySelectorAll(".study-sheet figure").length,
        drawn: document.querySelectorAll(".study-sheet svg[data-drawn]").length,
      };
    };
  });
  await page.getByRole("button", { name: "More options" }).click();
  await page.getByRole("button", { name: "Print study sheet" }).click();
  await page.waitForFunction(() => (window as unknown as { __printed?: unknown }).__printed !== undefined);
  const printed = await page.evaluate(() => (window as unknown as { __printed: { figures: number; drawn: number } }).__printed);
  expect(printed.figures).toBeGreaterThan(10);
  expect(printed.drawn).toBe(printed.figures);
});

test("the sources screen states its build and caveats", async ({ page }) => {
  await open(page, "sources");
  await expect(page.getByText(/Version \d+\.\d+\.\d+/)).toBeVisible();
  await expect(page.getByText("Free-energy values")).toBeVisible();
});

test("electron and proton flow shows the pumped protons of Complex I and is absent where there is no data", async ({ page }) => {
  await open(page, "etc/2");
  await page.getByRole("button", { name: "Electron and proton flow" }).click();
  const panel = page.getByTestId("flow-panel");
  await expect(panel).toBeVisible();
  await expect(panel).toContainText("4 H");
  await expect(panel).toContainText("NADH");
  await open(page, "glycolysis/3");
  await expect(page.getByRole("button", { name: "Electron and proton flow" })).toHaveCount(0);
});

test("wide screens draw the reaction on one line and the step list can be hidden", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await open(page, "glycolysis/5");
  const row = page.getByTestId("reaction-row");
  await expect(row).toHaveAttribute("data-layout", "line");
  const list = page.locator("#step-list");
  await expect(list).toBeVisible();
  await page.getByRole("button", { name: "Hide step list" }).click();
  await expect(list).toBeHidden();
  await page.reload();
  await expect(page.locator("#step-list")).toBeHidden();
  await page.getByRole("button", { name: "Show step list" }).click();
  await expect(page.locator("#step-list")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(page.getByTestId("reaction-row")).toHaveAttribute("data-layout", "wrap");
});

test("moving on from the bottom of a step brings the new reaction into view", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await open(page, "glycolysis/6");
  await expect(page.getByTestId("reaction-row")).toBeVisible();
  const next = page.getByRole("button", { name: "Next" });
  await expect(next).toBeInViewport(); // fixed at the bottom before any scrolling
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await next.click();
  await expect(page.getByRole("heading", { level: 2 })).toHaveText("Triose phosphate isomerase");
  await expect(page.getByTestId("reaction-row")).toBeInViewport();
});

test("the home screen offers to continue at the last step visited", async ({ page }) => {
  await open(page, "glycolysis/5");
  await expect(page.getByTestId("reaction-row")).toBeVisible();
  await page.goto("/#/");
  await page.getByRole("button", { name: /Continue where you left off/ }).click();
  await expect(page).toHaveURL(/#\/glycolysis\/5$/);
});

test("a molecule can be enlarged, and its keys stay in the dialog", async ({ page }) => {
  await open(page, "glycolysis/3");
  await page.getByRole("button", { name: /^Enlarge: / }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator("svg[data-drawn]")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(/#\/glycolysis\/3$/);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});

test.describe("touch screens", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 800 } });

  test("a horizontal swipe moves between steps", async ({ page }) => {
    await open(page, "glycolysis/5");
    await expect(page.getByTestId("reaction-row")).toBeVisible();
    const session = await page.context().newCDPSession(page);
    const swipe = async (from: number, to: number) => {
      await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: from, y: 450 }] });
      await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: to, y: 455 }] });
      await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    await swipe(320, 80);
    await expect(page).toHaveURL(/#\/glycolysis\/6$/);
    await swipe(80, 320);
    await expect(page).toHaveURL(/#\/glycolysis\/5$/);
  });
});

test("a study list filters home and review, and can be passed to another student", async ({ page, browser }) => {
  const errors = watchErrors(page);
  await open(page, "");
  await page.getByRole("button", { name: "New list" }).click();
  await page.getByLabel("List name").fill("Biochemistry I");
  await page.getByRole("checkbox", { name: "Glycolysis" }).check();
  await page.getByRole("checkbox", { name: "TCA Cycle" }).check();
  await page.getByRole("button", { name: "Save" }).click();

  const main = page.locator("main");
  await expect(main.getByText("Urea Cycle")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Lipids" })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("button", { name: /Biochemistry I/ })).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "Share" }).click();
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download file" }).click();
  const file = await (await downloading).path();
  const text = readFileSync(file, "utf8");
  await page.keyboard.press("Escape");

  await page.goto("/#/review");
  await expect(page.getByText("Reviewing only the list “Biochemistry I”.")).toBeVisible();

  // Another student, with nothing saved: once from the file, once from a link.
  for (const how of ["file", "link"] as const) {
    const context = await browser.newContext();
    const other = await context.newPage();
    if (how === "file") {
      await open(other, "");
      await other.getByRole("button", { name: "Import list" }).click();
      await other.getByLabel("Choose a list file").setInputFiles(file);
    } else {
      await open(other, `list/${Buffer.from(JSON.stringify(JSON.parse(text))).toString("base64url")}`);
    }
    await other.getByRole("button", { name: "Add list" }).click();
    await expect(other.getByRole("button", { name: /Biochemistry I/ })).toHaveAttribute("aria-pressed", "true");
    await expect(other.locator("main").getByText("Urea Cycle")).toHaveCount(0);
    await expect(other).toHaveURL(/\/(#\/)?$/);
    await context.close();
  }
  expect(errors).toEqual([]);
});

test("a damaged list link is refused", async ({ page }) => {
  await open(page, "list/not-a-list");
  await expect(page.getByRole("alert")).toContainText("not a Metabolica list");
});
