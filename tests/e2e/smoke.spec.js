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

test("tab 的文案加载失败时显示「重新載入」，不一直停在「載入中」", async ({
  page
}) => {
  // 只让招差 tab 的文案文件失败（同名前缀的还有计算代码与界面代码，按内容区分）
  let textRequests = 0;
  await page.route(/\/assets\/equation-[^/]*\.js$/, async (route) => {
    const response = await route.fetch();
    if (!(await response.text()).includes("interpolate3Note")) {
      return route.fulfill({ response });
    }
    textRequests++;
    return route.abort();
  });
  await openApp(page);
  const panel = await openTab(page, "招差");
  await expect(panel.getByRole("alert")).toContainText("此頁面載入失敗");
  await expect(panel.getByRole("button", { name: "重新載入" })).toBeVisible();
  await page.waitForTimeout(500);
  expect(textRequests).toBeLessThanOrEqual(2);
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

test("语言切换在页面右上角，不在 tab 栏内", async ({ page }) => {
  await openApp(page);
  const toggle = page.getByRole("group", { name: "Language / 語言" });
  await expect(toggle).toBeVisible();
  await expect(page.getByRole("tablist").getByRole("button")).toHaveCount(0);
  const box = await toggle.boundingBox();
  expect(box.y).toBeLessThan(100);
});

test("首页简介链接到说明文档，文档有目录与锚点", async ({ page }) => {
  await openApp(page);
  await page
    .locator(".home-intro")
    .getByRole("link", { name: "已知問題" })
    .click();
  await expect(page).toHaveURL(/\/docs\.html#known-issues$/);
  await expect(page.locator("#known-issues")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "目錄" })).toBeVisible();
  await page.getByRole("link", { name: "← 返回編製器" }).click();
  await expect(page.getByRole("tab").first()).toBeVisible();
});
