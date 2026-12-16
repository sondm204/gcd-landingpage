import { expect, test } from "@playwright/test";

const route = "/ed-khong-co-don";
const storageKey = "jci_ed_checklist_v1";

test("framework has six accessible steps and a complete print view", async ({ page }, testInfo) => {
  await page.goto(route);
  await expect(page).toHaveTitle(/ED Không Cô Đơn/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ED Không Cô Đơn");
  await expect(page.locator("header")).toHaveCount(1);
  const tabs = page.getByRole("tablist", { name: "6 bước JCI Action Framework 2.0" }).getByRole("tab");
  await expect(tabs).toHaveCount(6);
  for (let i = 0; i < 6; i++) {
    await tabs.nth(i).click();
    await expect(tabs.nth(i)).toHaveAttribute("aria-selected", "true");
    const panel = page.locator('[id^="step-panel-"]:visible');
    await expect(panel).toHaveCount(1);
    await expect(panel).toContainText(`Bước ${i + 1} / 6`);
    await expect(panel).toContainText("Kết quả cần có");
  }
  await tabs.nth(5).press("Home");
  await expect(tabs.nth(0)).toBeFocused();
  await tabs.nth(0).press("ArrowRight");
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator('[id^="step-panel-"]:visible')).toHaveCount(6);
  await expect(page.locator('[id^="eco-panel-"]:visible')).toHaveCount(2);
  await expect(page.locator("header")).toBeHidden();
  await page.pdf({ path: testInfo.outputPath("ed-academy.pdf"), format: "A4", printBackground: true, margin: { top: "15mm", bottom: "15mm", left: "14mm", right: "14mm" } });
});

test("checklist persists, resets, and tolerates malformed or stale saved values", async ({ page }) => {
  await page.addInitScript(key => localStorage.setItem(key, JSON.stringify({ invalid: true })), storageKey);
  await page.goto(route);
  const checks = page.getByRole("checkbox");
  await expect(checks).toHaveCount(8);
  await expect(checks.first()).toBeEnabled();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "0");
  await checks.nth(0).check();
  await checks.nth(2).check();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "2");
  // A new navigation must read the existing saved state, without the seed script.
  // Remove init scripts by using a second page in the same storage context.
  const restored = await page.context().newPage();
  await restored.goto(route);
  await expect(restored.getByRole("checkbox").nth(0)).toBeChecked();
  await expect(restored.getByRole("checkbox").nth(2)).toBeChecked();
  await restored.getByRole("button", { name: "Bỏ chọn tất cả" }).click();
  await expect(restored.getByRole("progressbar")).toHaveAttribute("value", "0");
  await restored.evaluate(key => localStorage.setItem(key, JSON.stringify(Array(20).fill(true))), storageKey);
  await restored.reload();
  await expect(restored.getByRole("progressbar")).toHaveAttribute("value", "8");
  await expect(restored.getByText("100%", { exact: true })).toBeVisible();
});

test("mobile menu, ecosystem tabs and responsive layouts", async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  for (const width of [1440, 768, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`academy-${width}.png`), fullPage: true });
  }
  const toggle = page.getByRole("button", { name: "Mở menu" });
  await toggle.click();
  await expect(page.getByRole("navigation", { name: "Nội dung đào tạo ED" })).toBeVisible();
  await page.getByRole("button", { name: "Đóng menu" }).press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await page.getByRole("link", { name: "Excom & 5 Ban", exact: true }).click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("tab", { name: "5 Vị trí Excom", exact: true }).click();
  await expect(page.locator("#eco-panel-1")).toBeVisible();
  await expect(page.locator("#eco-panel-0")).toBeHidden();
  await page.getByRole("tab", { name: "5 Ban chức năng", exact: true }).click();
  await expect(page.locator("#eco-panel-0")).toBeVisible();
  expect(errors).toEqual([]);
});

test("localized route and social preview use academy metadata", async ({ page, request }) => {
  await page.goto(`/en${route}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ED Không Cô Đơn");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/en\/ed-khong-co-don$/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /ED Không Cô Đơn/);
  const image = await request.get(`${route}/opengraph-image`);
  expect(image.ok()).toBe(true);
  expect(image.headers()["content-type"]).toContain("image/png");
});
