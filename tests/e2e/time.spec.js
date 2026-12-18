import { test, expect, openApp, openTab } from "./fixtures.js";

// 工具的根節點：按鈕的父元素
const tool = (panel, button) =>
  panel.getByRole("button", { name: button, exact: true }).locator("xpath=..");

let panel;
test.beforeEach(async ({ page }) => {
  await openApp(page);
  panel = await openTab(page, "時間");
  // 開發服務器首次按需編譯本頁較慢
  await expect(panel.locator("h2").first()).toBeVisible({ timeout: 30_000 });
});

const compute = async (root, button) => {
  await root.getByRole("button", { name: button, exact: true }).click();
  return root.locator(".ans");
};

test("日分 ⇒ 辰刻", async () => {
  const root = tool(panel, "decimal2clock");
  await root.getByLabel("日分 0.").fill("25");
  const ans = await compute(root, "decimal2clock");
  await expect(ans).toContainText("06:00:00.00");
  await expect(ans).toContainText("卯正初刻");
});

test("加時 ⇒ 約餘", async () => {
  const ans = await compute(tool(panel, "clock2decimal"), "clock2decimal");
  await expect(ans).toHaveText(/0\.040000 — 0\.041667/);
});

test("加時格式不對時就地顯示說明", async () => {
  const root = tool(panel, "clock2decimal");
  await root.getByLabel("加時").fill("abc");
  await compute(root, "clock2decimal");
  await expect(root.getByRole("alert")).toContainText("請按如下格式輸入");
});

test("夜籌更點", async () => {
  const ans = await compute(tool(panel, "NightClock"), "NightClock");
  await expect(ans).toContainText("甲夜一籌");
  await expect(ans).toContainText("初更二點");
});

test("非夜中時刻就地提示", async () => {
  const root = tool(panel, "NightClock");
  await root.getByLabel("所求時刻 0.").fill("5");
  await compute(root, "NightClock");
  await expect(root.getByRole("alert")).toHaveText("請輸入夜中時刻。");
  await expect(root.locator(".ans")).toHaveCount(0);
});

test("小數 ⇒ 弱半彊", async () => {
  const ans = await compute(tool(panel, "decimal2stage"), "decimal2stage");
  await expect(ans).toContainText("2 度太彊");
});

test("儒略日 ⇒ 日期、恆星時、太陽時", async () => {
  const ans = await compute(tool(panel, "JD2date"), "JD2date");
  await expect(ans).toContainText("公元 1917 年 4 月 3 日");
  await expect(ans).toContainText("真恆星時 03:41:54.14 = 55°28′32″");
});

test("日期 ⇒ 儒略日", async () => {
  const root = tool(panel, "date2JD");
  await expect(root.getByLabel("月", { exact: true })).toHaveValue("1");
  await expect(root.getByLabel("日", { exact: true })).toHaveValue("1");
  await expect(root.getByLabel("時", { exact: true })).toHaveValue("0");
  await expect(root.getByLabel("分", { exact: true })).toHaveValue("0");
  await expect(root.getByLabel("秒", { exact: true })).toHaveValue("0");
  await expect(root.getByLabel("毫秒", { exact: true })).toHaveValue("000");
  await root.getByLabel("年", { exact: true }).fill("2000");
  await root.getByLabel("時", { exact: true }).selectOption("12");
  const ans = await compute(root, "date2JD");
  await expect(ans).toHaveText("儒略日 2451545");
});

test("1582 年 10 月 5–14 日加 10 天", async () => {
  const root = tool(panel, "date2JD");
  await root.getByLabel("年", { exact: true }).fill("1582");
  await root.getByLabel("月", { exact: true }).selectOption("10");
  await root.getByLabel("日", { exact: true }).selectOption("5");
  await root.getByLabel("時", { exact: true }).selectOption("12");
  const ans = await compute(root, "date2JD");
  await expect(ans).toContainText("儒略日 2299161");
  await expect(ans).toContainText("已加 10 天");
});

test("日期选项按闰年更新，毫秒不能超过 999", async () => {
  const root = tool(panel, "date2JD");
  const day = root.getByLabel("日", { exact: true });
  await root.getByLabel("年", { exact: true }).fill("1900");
  await root.getByLabel("月", { exact: true }).selectOption("2");
  await expect(day.locator('option[value="29"]')).toHaveCount(0);

  await root.getByLabel("年", { exact: true }).fill("2000");
  await expect(day.locator('option[value="29"]')).toHaveCount(1);
  await day.selectOption("29");
  await compute(root, "date2JD");

  await root.getByLabel("毫秒", { exact: true }).fill("1000");
  await compute(root, "date2JD");
  await expect(root.getByRole("alert")).toContainText("999");
});

test("公元年 ⇒ 年干支", async () => {
  const root = tool(panel, "year2SC");
  await root.getByLabel("公元年").fill("2021");
  const ans = await compute(root, "year2SC");
  await expect(ans).toContainText("2021 年歲次辛丑重光赤奮若");
});

test("年干支 ⇒ 公元年；無效干支就地提示", async () => {
  const root = tool(panel, "SC2year");
  const ans = await compute(root, "SC2year");
  await expect(ans).toContainText("2021");
  await root.getByLabel("年干支").fill("甲丑");
  await compute(root, "SC2year");
  await expect(root.getByRole("alert")).toHaveText(
    "請輸入有效的干支，如「辛丑」"
  );
  await expect(root.locator(".ans")).toHaveCount(0);
});

test("空輸入就地提示，不彈窗", async ({ problems }) => {
  const cases = [
    ["decimal2clock", null, "請輸入日分。"],
    ["clock2decimal", "加時", "請輸入加時。"],
    ["NightClock", "昏明刻", "請輸入昏明刻。"],
    ["decimal2stage", "小數", "請輸入小數。"],
    ["JD2date", "UT1+0儒略日", "請輸入UT1+0儒略日。"],
    ["date2JD", null, "請輸入年。"],
    ["year2SC", null, "請輸入公元年。"],
    ["SC2year", "年干支", "請輸入年干支。"]
  ];
  for (const [button, label, message] of cases) {
    const root = tool(panel, button);
    if (label) await root.getByLabel(label, { exact: true }).fill("");
    await compute(root, button);
    await expect(root.getByRole("alert")).toHaveText(message);
    await expect(root.locator(".ans")).toHaveCount(0);
  }
  expect(problems.dialogs).toEqual([]);
});

test("起卦並顯示次數", async () => {
  for (const button of [
    "點之前虔誠。解卦靠自己",
    "以兩卦定變爻",
    "隨便看看。數字卦"
  ]) {
    const root = tool(panel, button);
    await compute(root, button);
    await expect(root.locator(".ans")).toContainText("第 1 次起卦");
    await compute(root, button);
    await expect(root.locator(".ans")).toContainText("第 2 次起卦");
    await expect(root.locator(".ans tbody tr").first()).toBeVisible();
  }
});

test("切換到英文後標題與標籤改變", async ({ page }) => {
  await expect(
    panel.getByRole("heading", { name: "時間", exact: true })
  ).toBeVisible();
  await page
    .getByRole("group", { name: "Language / 語言" })
    .getByRole("button", { name: "EN" })
    .click();
  await expect(
    panel.getByRole("heading", { name: "Time", exact: true })
  ).toBeVisible();
  await expect(
    panel.getByRole("heading", { name: "Divination", exact: true })
  ).toBeVisible();
  await expect(
    panel.getByRole("heading", {
      name: "Julian Day ⇌ date, sidereal time, solar time"
    })
  ).toBeVisible();
  await expect(panel.getByLabel("Geographic longitude")).toBeVisible();
  await expect(panel.getByLabel("Year (CE)")).toBeVisible();
  const root = panel.getByLabel("Year (CE)").locator("xpath=ancestor::div[1]");
  await root.getByRole("button", { name: "Convert" }).click();
  await expect(root.getByRole("alert")).toHaveText("Year (CE) is required.");
  await expect(panel.getByText("日分 0.")).toHaveCount(0);
  await page
    .getByRole("group", { name: "Language / 語言" })
    .getByRole("button", { name: "中", exact: true })
    .click();
});
