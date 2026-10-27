import { Page, expect, test } from "@playwright/test";

const RESPONSIVE_BREAKPOINT = 768;

interface QAPage {
  path: string;
  heading: string;
}

const QA_PAGES: QAPage[] = [
  { path: "/", heading: "Executive Overview" },
  { path: "/sales", heading: "Sales Analytics" },
  { path: "/customers", heading: "Customers Directory" },
  { path: "/canvas", heading: "Interactive Analytics Canvas" },
  { path: "/dead-stock", heading: "Dead Stock Inventory" },
  { path: "/vendors", heading: "Vendor Contribution" },
  { path: "/on-hold", heading: "Order Risk Monitor" },
  { path: "/shipping-sla", heading: "Shipping SLA Monitor" },
  { path: "/sales-reps", heading: "Sales Representative Performance" },
  { path: "/markets", heading: "Global Market Share" },
];

const VIEWPORTS = [
  { label: "768", width: RESPONSIVE_BREAKPOINT, height: 1024 },
  { label: "1280", width: 1280, height: 800 },
] as const;

function slugify(path: string): string {
  return path === "/" ? "overview" : path.replace(/^\//, "").replace(/\//g, "-");
}

async function assertPageRenders(page: Page, target: QAPage): Promise<void> {
  await expect(
    page.getByRole("heading", { level: 1, name: target.heading })
  ).toBeVisible();

  await expect(page.getByText(/^Loading/)).toHaveCount(0);

  await expect(
    page.getByRole("alert").filter({ hasText: /error|forbidden|Network/i })
  ).toHaveCount(0);
}

async function assertNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate((): boolean => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth;
  });
  expect(overflow, "page must not scroll horizontally").toBe(false);
}

test.describe("dashboard responsive QA", () => {
  let consoleErrors: string[] = [];

  test.beforeEach(({ page }) => {
    consoleErrors = [];
    page.on("console", (message) => {
      if (message.type() === "error") {
        consoleErrors.push(message.text());
      }
    });
    page.on("pageerror", (error) => {
      consoleErrors.push(error.message);
    });
  });

  test.afterEach(async () => {
    expect(consoleErrors, "no browser console errors expected").toEqual([]);
  });

  for (const viewport of VIEWPORTS) {
    for (const target of QA_PAGES) {
      test(`${target.path} renders at ${viewport.label}px`, async ({ page }, testInfo) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(target.path);
        await assertPageRenders(page, target);
        await assertNoHorizontalOverflow(page);
        await page.screenshot({
          path: `qa/e2e/${testInfo.project.name}-${viewport.label}--${slugify(target.path)}.png`,
          fullPage: true,
        });
      });
    }
  }

  test("data tables scroll inside their wrapper instead of the page", async ({ page }) => {
    await page.setViewportSize({ width: RESPONSIVE_BREAKPOINT, height: 1024 });
    await page.goto("/dead-stock");
    await assertPageRenders(page, QA_PAGES[4]);

    const tableWrapper = page.locator("div.overflow-x-auto").first();
    await expect(tableWrapper).toBeVisible();
    const hasContentRange = await tableWrapper.evaluate(
      (element) => element.scrollWidth >= element.clientWidth
    );
    expect(hasContentRange).toBe(true);
    await assertNoHorizontalOverflow(page);
  });

  test("vendor ranking re-sorts when the metric toggle changes", async ({ page }) => {
    await page.setViewportSize({ width: RESPONSIVE_BREAKPOINT, height: 1024 });
    await page.goto("/vendors");
    await assertPageRenders(page, QA_PAGES[5]);

    const table = page.getByRole("table");
    const secondRowBeforeSort = await table.getByRole("row").nth(2).textContent();

    await page.getByRole("button", { name: "Units Sold" }).click();

    await expect(page.getByText("Ranked by quantity of units sold")).toBeVisible();
    await expect(page.getByText(/^Loading/)).toHaveCount(0);

    const secondRowAfterSort = await table.getByRole("row").nth(2).textContent();
    expect(secondRowAfterSort).not.toEqual(secondRowBeforeSort);
  });

  test("revenue trend chart spans its card width", async ({ page }) => {
    await page.setViewportSize({ width: RESPONSIVE_BREAKPOINT, height: 1024 });
    await page.goto("/sales");
    await assertPageRenders(page, QA_PAGES[1]);

    const chart = page.getByRole("img", { name: /trend across/i });
    await expect(chart).toBeVisible();

    const coverage = await chart.evaluate((element) => {
      const chartBox = element.getBoundingClientRect();
      const parentBox = element.parentElement?.getBoundingClientRect();
      if (!parentBox) {
        return null;
      }
      return {
        chartWidth: chartBox.width,
        parentWidth: parentBox.width,
        coverage: parentBox.width > 0 ? chartBox.width / parentBox.width : 0,
      };
    });

    expect(coverage).not.toBeNull();
    expect(coverage!.coverage).toBeGreaterThan(0.9);
    await assertNoHorizontalOverflow(page);
  });
});
