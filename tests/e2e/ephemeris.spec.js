import { test, expect, openApp, openTab } from "./fixtures.js";

const computeButton = (panel) =>
  panel.getByRole("button", { name: "㤂〻如勑令" });
const yearInput = (panel) => panel.getByLabel("年份");

async function chooseCalendar(page, panel, name) {
  await panel.locator(".dropdown-button").click();
  await panel.locator(".dropdown-list li", { hasText: name }).first().click();
}

let panel;
test.beforeEach(async ({ page }) => {
  await openApp(page);
  panel = await openTab(page, "曆書");
});

test("授時曆 1281 年算出全年曆書", async ({ page, problems }) => {
  await chooseCalendar(page, panel, "授時");
  await yearInput(panel).fill("1281");
  await computeButton(panel).click();
  await expect(panel.locator(".day-render")).toBeVisible({ timeout: 30_000 });
  expect(
    await panel.locator(".day-render .single-cal").count()
  ).toBeGreaterThanOrEqual(12);
  await expect(panel.getByRole("alert")).toHaveCount(0);
  expect(problems.dialogs).toEqual([]);
});

test("未选曆法时就地提示，不弹窗", async ({ problems }) => {
  await yearInput(panel).fill("1281");
  await computeButton(panel).click();
  await expect(panel.getByRole("alert")).toHaveText("請選擇曆法。");
  expect(problems.dialogs).toEqual([]);
});

test("年份为空、非整数或超出范围时就地提示", async ({ page, problems }) => {
  await chooseCalendar(page, panel, "授時");
  await computeButton(panel).click();
  await expect(panel.getByRole("alert")).toHaveText("請輸入年份。");
  await yearInput(panel).fill("1281x");
  await computeButton(panel).click();
  await expect(panel.getByRole("alert")).toHaveText(
    "年份須爲整數，公元前用負數表示（0 爲公元前 1 年）。"
  );
  await yearInput(panel).fill("10000");
  await computeButton(panel).click();
  await expect(panel.getByRole("alert")).toHaveText(
    "年份範圍爲 -3807 至 9999。"
  );
  await expect(panel.locator(".day-render")).toHaveCount(0);
  expect(problems.dialogs).toEqual([]);
});

test("计算期间显示计算中，可取消", async ({ page }) => {
  await chooseCalendar(page, panel, "授時");
  await yearInput(panel).fill("1281");
  await computeButton(panel).click();
  await expect(panel.getByRole("status")).toContainText("計算中");
  await expect(computeButton(panel)).toBeDisabled();
  await panel.getByRole("button", { name: "取消" }).click();
  await expect(computeButton(panel)).toBeEnabled();
  await expect(panel.getByRole("status")).toHaveCount(0);
  await expect(panel.locator(".day-render")).toHaveCount(0);
});

test("计算后改选曆法，侧栏仍按已显示结果的曆法", async ({ page }) => {
  await chooseCalendar(page, panel, "授時");
  await yearInput(panel).fill("1281");
  await computeButton(panel).click();
  const side = panel.locator(".day-table tr").first().locator("td").first();
  await expect(side.locator("p")).toHaveCount(13, { timeout: 30_000 });
  await chooseCalendar(page, panel, "後漢四分");
  await expect(panel.locator(".dropdown-button")).toHaveText("後漢四分");
  // 後漢四分的侧栏只有 12 行；已显示的授時曆结果仍应是 13 行
  expect(await side.locator("p").count()).toBe(13);
  await expect(side).toContainText("神");
});

test("切换到英文后本页标签与说明改变", async ({ page }) => {
  await page.getByRole("button", { name: "EN" }).click();
  await expect(panel.getByRole("button", { name: "Compute" })).toBeVisible();
  await expect(panel.getByLabel("Year")).toBeVisible();
  await expect(panel.locator(".dropdown-button")).toHaveText(
    "Choose a calendar"
  );
  await expect(panel).toContainText(
    "Red: equatorial longitude and latitude in lodge degrees"
  );
  await panel.getByRole("button", { name: "Compute" }).click();
  await expect(panel.getByRole("alert")).toHaveText(
    "Please choose a calendar."
  );
  await page.getByRole("button", { name: "中", exact: true }).click();
  await expect(computeButton(panel)).toBeVisible();
});
