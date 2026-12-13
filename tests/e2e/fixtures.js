// e2e 公共 fixture：屏蔽外部请求（评论区、统计），收集页面异常与 alert 弹窗。
// 每个测试结束时断言没有未捕获异常；改写后的页面不应再使用 alert。
import { test as base, expect } from "@playwright/test";

export const test = base.extend({
  problems: async ({ page }, use) => {
    const problems = { errors: [], dialogs: [] };
    await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) =>
      route.abort()
    );
    page.on("pageerror", (error) => problems.errors.push(error.message));
    page.on("dialog", async (dialog) => {
      problems.dialogs.push(dialog.message());
      await dialog.dismiss();
    });
    await use(problems);
    expect(problems.errors, "未捕获的页面异常").toEqual([]);
  }
});

export { expect };

/** 打开首页并等待 React 渲染完成 */
export async function openApp(page) {
  await page.goto("/", { waitUntil: "load" });
  await expect(page.getByRole("tab").first()).toBeVisible();
}

/** 按名称打开 tab，返回对应的 tabpanel */
export async function openTab(page, name) {
  const tab = page.getByRole("tab", { name });
  await tab.click();
  await expect(tab).toHaveAttribute("aria-selected", "true");
  const panelId = await tab.getAttribute("aria-controls");
  return page.locator(`#${panelId}`);
}
