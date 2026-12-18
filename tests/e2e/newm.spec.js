import { test, expect, openApp } from "./fixtures.js";

const panel = (page) => page.locator("#panel-newm");
const computeButton = (page) =>
  panel(page).getByRole("button", { name: "天霝〻地霝〻" });
const startYear = (page) => panel(page).getByLabel("起始年");
const endYear = (page) => panel(page).getByLabel("終止年");

async function chooseCalendar(page, name) {
  await panel(page).locator(".dropdown-button").click();
  await panel(page)
    .locator(".dropdown-list li", { hasText: name })
    .first()
    .click();
  await page.mouse.click(5, 5);
}

test.beforeEach(async ({ page }) => {
  await openApp(page);
});

test("未选曆法时就地提示，不弹窗", async ({ page, problems }) => {
  await computeButton(page).click();
  await expect(panel(page).getByRole("alert")).toHaveText(
    "請選擇曆法，或勾選「自動選擇當年曆法」。"
  );
  expect(problems.dialogs).toEqual([]);
});

test("单年计算输出一张曆表", async ({ page }) => {
  await chooseCalendar(page, "授時");
  await startYear(page).fill("1281");
  await endYear(page).fill("1281");
  await computeButton(page).click();
  await expect(panel(page).locator(".single-cal")).toHaveCount(1);
  await expect(panel(page).locator(".single-cal h3")).toContainText(
    "公元 1281 年"
  );
});

test("滚到长表末尾后切换 tab，从新内容开头阅读并保留原结果", async ({
  page
}) => {
  await chooseCalendar(page, "授時");
  await startYear(page).fill("1281");
  await endYear(page).fill("1285");
  await computeButton(page).click();
  const tables = panel(page).locator(".single-cal");
  await expect(tables).toHaveCount(5);
  const scrollToLastYear = async () => {
    await tables
      .last()
      .evaluate((el) =>
        el.scrollIntoView({ block: "end", behavior: "instant" })
      );
    await expect(startYear(page)).not.toBeInViewport();
  };

  await scrollToLastYear();
  const next = page.getByRole("tab", { name: "曆書" });
  await next.click();
  const year = page.locator("#panel-ephemeris").getByLabel("年份");
  await expect(year).toBeInViewport();
  await next.press("ArrowLeft");
  await expect(startYear(page)).toBeInViewport();
  await expect(tables).toHaveCount(5);

  await scrollToLastYear();
  await page.keyboard.press("ArrowRight");
  await expect(year).toBeInViewport();
});

test("只填起始年时按单年计算", async ({ page }) => {
  await chooseCalendar(page, "重修大明");
  await startYear(page).fill("8");
  await computeButton(page).click();
  const table = panel(page).locator(".single-cal");
  await expect(table).toHaveCount(1);
  await expect(table).toContainText("重修大明");
  await expect(table.locator("h3")).toContainText("公元 8 年");
  await expect(endYear(page)).toHaveValue("8");
});

test("起止年颠倒时自动交换", async ({ page }) => {
  await chooseCalendar(page, "授時");
  await startYear(page).fill("1282");
  await endYear(page).fill("1281");
  await computeButton(page).click();
  await expect(panel(page).locator(".single-cal")).toHaveCount(2);
  await expect(startYear(page)).toHaveValue("1281");
  await expect(endYear(page)).toHaveValue("1282");
});

test("非整数年份就地提示", async ({ page }) => {
  await chooseCalendar(page, "授時");
  await startYear(page).fill("12.5");
  await computeButton(page).click();
  await expect(panel(page).getByRole("alert")).toHaveText("起始年須爲整數。");
  await expect(panel(page).locator(".single-cal")).toHaveCount(0);
});

test("自动选择曆法时检查年份范围", async ({ page }) => {
  await panel(page).getByLabel("自動選擇當年曆法").check();
  await startYear(page).fill("2000");
  await computeButton(page).click();
  await expect(panel(page).getByRole("alert")).toHaveText(
    "自動選擇曆法時，年份範圍爲 -721 至 1913。"
  );
});

test("早于曆法适用下限时就地提示", async ({ page }) => {
  await chooseCalendar(page, "統天");
  await startYear(page).fill("-1300");
  await computeButton(page).click();
  await expect(panel(page).getByRole("alert")).toHaveText(
    "統天只能算 -1200 年以後。"
  );
  await expect(panel(page).locator(".single-cal")).toHaveCount(0);
});

test("计算期间按钮禁用并显示计算中", async ({ page }) => {
  await chooseCalendar(page, "授時");
  await startYear(page).fill("1281");
  await endYear(page).fill("1340");
  await computeButton(page).click();
  await expect(panel(page).getByRole("status")).toContainText("計算中");
  await expect(computeButton(page)).toBeDisabled();
  await panel(page).getByRole("button", { name: "取消" }).click();
  await expect(computeButton(page)).toBeEnabled();
  await expect(panel(page).getByRole("status")).toHaveCount(0);
});

test("点击文字即可勾选「詳細信息」，并显示月份信息", async ({ page }) => {
  await chooseCalendar(page, "大衍");
  await startYear(page).fill("730");
  await computeButton(page).click();
  await expect(panel(page).locator(".single-cal")).toHaveCount(1);
  const rowsBefore = await panel(page).locator(".single-cal table").count();
  await panel(page).getByText("詳細信息").click();
  await expect(panel(page).getByLabel("詳細信息")).toBeChecked();
  await expect
    .poll(() => panel(page).locator(".single-cal table").count())
    .toBeGreaterThan(rowsBefore);
});

test("切换到英文后界面文字改变，并在刷新后保持", async ({ page }) => {
  await page.getByRole("button", { name: "EN" }).click();
  await expect(page.getByRole("tab", { name: "Time" })).toBeVisible();
  await expect(
    panel(page).getByRole("button", { name: "Compute" })
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator(".cover h1")).toHaveText("Licang 曆藏");
  await expect(page).toHaveTitle("Licang");
  await page.reload({ waitUntil: "load" });
  await expect(
    panel(page).getByRole("button", { name: "Compute" })
  ).toBeVisible();
  await page.getByRole("button", { name: "中", exact: true }).click();
  await expect(computeButton(page)).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hant");
  await expect(page.locator(".cover h1")).toHaveText("曆藏");
});

test("成功后再填不合法年份，旧表清除", async ({ page }) => {
  await chooseCalendar(page, "授時");
  await startYear(page).fill("1281");
  await computeButton(page).click();
  await expect(panel(page).locator(".single-cal")).toHaveCount(1);
  await startYear(page).fill("12.5");
  await computeButton(page).click();
  await expect(panel(page).getByRole("alert")).toHaveText("起始年須爲整數。");
  await expect(panel(page).locator(".single-cal")).toHaveCount(0);
});

test("按实际份数限制页面展示：自动选择 1000–1200 年共 306 份", async ({
  page
}) => {
  await panel(page).getByLabel("自動選擇當年曆法").check();
  await startYear(page).fill("1000");
  await endYear(page).fill("1200");
  await computeButton(page).click();
  await expect(panel(page).getByRole("alert")).toContainText("內容過多");
  await expect(panel(page).locator(".single-cal")).toHaveCount(0);
});

test("保存的 .md 文件中年份与正文分行，没有多余的逗号", async ({ page }) => {
  await chooseCalendar(page, "授時");
  await startYear(page).fill("1281");
  await endYear(page).fill("1282");
  await panel(page).getByLabel("保存爲.md文件").check();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    computeButton(page).click()
  ]);
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString("utf8");
  expect(text.startsWith("公元 1281 年 辛巳\n授時")).toBe(true);
  expect(text).toContain("\n\n公元 1282 年 壬午\n授時");
  expect(text).not.toContain("\n,");
});
