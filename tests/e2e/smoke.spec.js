import { test, expect, openApp, openTab } from "./fixtures.js";

const TABS = [
  "朔閏表",
  "曆書",
  "現代曆表",
  "天文",
  "同餘",
  "招差",
  "時間",
  "琴律"
];

test("每个 tab 都能载入且无页面异常", async ({ page }) => {
  await openApp(page);
  for (const name of TABS) {
    const panel = await openTab(page, name);
    await expect(panel).toBeVisible();
    await expect(panel.locator("button").first()).toBeVisible();
    await expect(panel).not.toContainText("此頁面載入失敗");
  }
});

test("tab 支持键盘方向键切换", async ({ page }) => {
  await openApp(page);
  await page.getByRole("tab", { name: "朔閏表" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "曆書" })).toBeFocused();
  await expect(page.getByRole("tab", { name: "曆書" })).toHaveAttribute(
    "aria-selected",
    "true"
  );
  await page.keyboard.press("End");
  await expect(page.getByRole("tab", { name: "琴律" })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "朔閏表" })).toBeFocused();
});
