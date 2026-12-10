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

test("每个 tab 的说明按钮都能展开、收起，说明不为空", async ({ page }) => {
  await openApp(page);
  for (const name of TABS) {
    const panel = await openTab(page, name);
    const toggles = panel.locator("button.help-toggle");
    // tab 懒加载，等第一个说明按钮出现再计数
    await expect(toggles.first(), `${name} 没有说明按钮`).toBeVisible({
      timeout: 30000
    });
    const count = await toggles.count();
    expect(count, `${name} 没有说明按钮`).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const toggle = toggles.nth(i);
      const help = page.locator(
        `[id="${await toggle.getAttribute("aria-controls")}"]`
      );
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(help).toBeHidden();
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      await expect(help).toBeVisible();
      expect((await help.innerText()).trim().length).toBeGreaterThan(20);
      await toggle.click();
      await expect(help).toBeHidden();
    }
  }
});

test("说明按钮可用键盘操作，切换语言后说明随之改变", async ({ page }) => {
  await openApp(page);
  const panel = await openTab(page, "招差");
  const toggle = panel
    .getByRole("heading", { name: /隙積術/ })
    .getByRole("button", { name: "說明" });
  // 可读名称统一为「說明」，所属工具由 aria-describedby 关联的标题说明
  await expect(toggle).toHaveAccessibleDescription(/隙積術/);
  await toggle.focus();
  await page.keyboard.press("Enter");
  const helpId = await toggle.getAttribute("aria-controls");
  const help = page.locator(`[id="${helpId}"]`);
  await expect(help).toContainText("沈括");

  await page
    .getByRole("group", { name: "Language / 語言" })
    .getByRole("button", { name: "EN" })
    .click();
  await expect(help).toBeVisible();
  await expect(help).toContainText("Shen Kuo");
  // 切换语言后按钮名称随之改变，改用 aria-controls 定位同一个按钮
  const sameToggle = panel.locator(`[aria-controls="${helpId}"]`);
  await expect(sameToggle).toHaveAccessibleName("About this tool");
  await expect(sameToggle).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("button", { name: "中", exact: true }).click();
});
