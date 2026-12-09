import { test, expect, openApp, openTab } from "./fixtures.js";

// 每个工具的根元素是计算按钮的父元素；按钮文字可能重复（两个「日月之行」），故按序号区分
const tool = (panel, name, nth = 0) =>
  panel.getByRole("button", { name, exact: true }).nth(nth).locator("xpath=..");
const result = (root) => root.locator(":scope > .ans");

async function choose(root, option) {
  await root.locator(".dropdown-button").click();
  await root.locator(".dropdown-list li", { hasText: option }).first().click();
}

let panel;
test.beforeEach(async ({ page }) => {
  await openApp(page);
  panel = await openTab(page, "天文");
  // 天文页懒加载，开发服务器首次编译较慢
  await expect(panel.getByRole("heading", { name: "朓朒" })).toBeVisible({
    timeout: 30000
  });
});

// [按钮文字, 序号, 结果中应出现的文字]，均用默认输入
const DEFAULT_CASES = [
  ["日月之行", 0, "乾象"],
  ["日月之行", 1, "卡西尼"],
  ["Eclp&Equa", 0, "冬至 → 春分，赤度 > 黃度"],
  ["Convert", 0, "極黃經與黃經之差"],
  ["longi2lati", 0, "後漢四分"],
  ["矢2弧弦", 0, "66.858059"],
  ["弦2弧矢", 0, "68.500770"],
  ["弧2矢弦", 0, "10.000000"],
  ["月行九道", 0, "皇極"],
  ["cycle2node", 0, "27 780592/3678183"],
  ["node2cycle", 0, "5.86881720430218839619230984240248"],
  ["regression", 0, "交點退行速度"],
  ["計算", 0, "朔望月 29.530587225 日"]
];

test("各工具按默认输入计算出已知结果", async ({ problems }) => {
  for (const [name, nth, expected] of DEFAULT_CASES) {
    const root = tool(panel, name, nth);
    await root.getByRole("button", { name, exact: true }).click();
    await expect(result(root), `${name}#${nth}`).toContainText(expected);
  }
  expect(problems.dialogs).toEqual([]);
});

test("需选曆法的宿鈐工具", async () => {
  const mans = tool(panel, "黃赤宿鈐");
  await choose(mans, "大衍");
  await mans.getByRole("button", { name: "黃赤宿鈐" }).click();
  await expect(result(mans)).toContainText("冬至日躔極黃 斗1.347");

  const modern = tool(panel, "現代宿鈐");
  await choose(modern, "石氏");
  await modern.getByRole("button", { name: "現代宿鈐" }).click();
  await expect(result(modern)).toContainText("冬至日躔赤道");

  const white = tool(panel, "九道宿鈐");
  await choose(white, "授時");
  await white.getByRole("button", { name: "九道宿鈐" }).click();
  await expect(result(white)).toContainText("月離九道");
});

test("初始为空的输入：填写后计算", async () => {
  const hushi = tool(panel, "郭守敬");
  await hushi.getByLabel("度數").fill("30");
  await hushi.getByRole("button", { name: "郭守敬" }).click();
  await expect(result(hushi)).toContainText("27.797624");

  const solar = tool(panel, "統天授時");
  await solar.getByLabel("公元年").fill("1281");
  await solar.getByRole("button", { name: "統天授時" }).click();
  await expect(result(solar)).toContainText("365.2422339704");

  const sun = tool(panel, "日月累璧");
  await sun.getByLabel("入轉").fill("10");
  await sun.getByLabel("小餘0.").fill("5");
  await sun.getByLabel("距冬至日").fill("100");
  await sun.getByRole("button", { name: "日月累璧" }).click();
  await expect(result(sun)).toContainText("31.347");

  const moon = tool(panel, "暗虛奄月");
  await moon.getByLabel("入轉").fill("10");
  await moon.getByLabel("小餘0.").fill("5");
  await moon.getByLabel("距冬至日").fill("100");
  await moon.getByRole("button", { name: "暗虛奄月" }).click();
  await expect(result(moon)).toContainText("正光");
});

test("空输入与非法输入就地提示，不弹窗、不显示结果", async ({ problems }) => {
  const hushi = tool(panel, "郭守敬");
  await hushi.getByRole("button", { name: "郭守敬" }).click();
  await expect(hushi.getByRole("alert")).toHaveText("請輸入度數。");
  await expect(result(hushi)).toHaveCount(0);

  const sun = tool(panel, "日月累璧");
  await sun.getByRole("button", { name: "日月累璧" }).click();
  await expect(sun.getByRole("alert")).toHaveText("請輸入入轉。");
  await sun.getByLabel("入轉").fill("10");
  await sun.getByLabel("小餘0.").fill("0.5");
  await sun.getByLabel("距冬至日").fill("100");
  await sun.getByRole("button", { name: "日月累璧" }).click();
  await expect(sun.getByRole("alert")).toHaveText(
    "小餘只填小數點後的數字，如 0.25 填 25。"
  );

  const mans = tool(panel, "黃赤宿鈐");
  await mans.getByRole("button", { name: "黃赤宿鈐" }).click();
  await expect(mans.getByRole("alert")).toHaveText("請選擇曆法。");

  const modern = tool(panel, "現代宿鈐");
  await modern.getByRole("button", { name: "現代宿鈐" }).click();
  await expect(modern.getByRole("alert")).toHaveText("請選擇宿度體系。");

  const acrv = tool(panel, "日月之行", 0);
  await acrv.getByLabel("入轉日").fill("abc");
  await acrv.getByRole("button", { name: "日月之行" }).click();
  await expect(acrv.getByRole("alert")).toHaveText("入轉日須爲數字。");

  expect(problems.dialogs).toEqual([]);
});

test("计算出错时清除旧结果并就地显示错误", async ({ problems }) => {
  const eqEc = tool(panel, "Eclp&Equa");
  await eqEc.getByRole("button", { name: "Eclp&Equa" }).click();
  await expect(result(eqEc)).toBeVisible();
  await eqEc.getByLabel("距冬至度數").fill("400");
  await eqEc.getByRole("button", { name: "Eclp&Equa" }).click();
  await expect(eqEc.getByRole("alert")).toContainText("請輸入一週天度內的度數");
  await expect(result(eqEc)).toHaveCount(0);
  expect(problems.dialogs).toEqual([]);
});

test("切换到英文后标题、标签、按钮变为英文", async ({ page }) => {
  await page
    .getByRole("group", { name: "Language / 語言" })
    .getByRole("button", { name: "EN" })
    .click();
  await expect(
    panel.getByRole("heading", { name: "Solar motion" })
  ).toBeVisible();
  await expect(
    panel.getByRole("heading", { name: "Arc–sagitta method" })
  ).toBeVisible();
  await expect(panel.getByRole("heading", { name: "日躔" })).toHaveCount(0);
  await expect(panel.getByLabel("Obliquity").first()).toBeVisible();

  const hushi = panel
    .getByRole("heading", { name: "Arc–sagitta method" })
    .locator("xpath=..");
  await hushi.getByRole("button", { name: "Compute" }).click();
  await expect(hushi.getByRole("alert")).toHaveText("Degrees is required.");
  await hushi.getByLabel("Degrees").fill("30");
  await hushi.getByRole("button", { name: "Compute" }).click();
  await expect(hushi.locator(":scope > .ans")).toContainText("Equ. ⇒ ecl.");

  await page.getByRole("button", { name: "中", exact: true }).click();
  await expect(panel.getByRole("heading", { name: "日躔" })).toBeVisible();
});
