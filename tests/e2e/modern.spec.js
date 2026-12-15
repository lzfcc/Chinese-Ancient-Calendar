import { test, expect, openApp, openTab } from "./fixtures.js";

let panel;
const newm = () => panel.locator(":scope > section").nth(0);
const position = () => panel.locator(":scope > section.modulo");
const eph = () => panel.locator(":scope > section").nth(2);

test.beforeEach(async ({ page }) => {
  await openApp(page);
  panel = await openTab(page, "現代曆表");
  // 本页要载入 VSOP87/ELP2000 数据，开发服务器上首次载入较慢
  await expect(panel.locator("button").first()).toBeVisible({
    timeout: 30_000
  });
});

test.describe("DE440/1 朔閏表", () => {
  const button = () => newm().getByRole("button", { name: "密合天行" });

  test("计算 2024 年；只填起始年时按单年计算", async ({ problems }) => {
    await newm().getByLabel("起始年").fill("2024");
    await button().click();
    await expect(newm().locator(".single-cal")).toHaveCount(1, {
      timeout: 30_000
    });
    await expect(newm().getByLabel("終止年")).toHaveValue("2024");
    await expect(newm().locator(".single-cal tr.NewmScPrint th")).toHaveText(
      "定朔"
    );
    expect(problems.dialogs).toEqual([]);
  });

  test("起止年颠倒时自动交换", async () => {
    await newm().getByLabel("起始年").fill("1282");
    await newm().getByLabel("終止年").fill("1281");
    await button().click();
    await expect(newm().locator(".single-cal")).toHaveCount(2, {
      timeout: 30_000
    });
    await expect(newm().getByLabel("起始年")).toHaveValue("1281");
    await expect(newm().getByLabel("終止年")).toHaveValue("1282");
  });

  test("非法输入就地提示，不弹窗", async ({ problems }) => {
    await newm().getByLabel("起始年").fill("12.5");
    await button().click();
    await expect(newm().getByRole("alert")).toHaveText("起始年須爲整數。");
    await newm().getByLabel("起始年").fill("-2499");
    await button().click();
    await expect(newm().getByRole("alert")).toHaveText(
      "年份範圍爲 -2498（公元前 2499 年）至 2497"
    );
    await newm().getByLabel("起始年").fill("2000");
    await newm().getByLabel("地理經度").fill("abc");
    await button().click();
    await expect(newm().getByRole("alert")).toHaveText("地理經度須爲數字。");
    await expect(newm().locator(".main-render")).toHaveCount(0);
    expect(problems.dialogs).toEqual([]);
  });
});

test.describe("VSOP87 ELP2000 曆表", () => {
  const button = () => position().getByRole("button", { name: "七政黃赤經緯" });

  test("按默认值算出七政位置表", async () => {
    await button().click();
    const table = position().locator(".ans table");
    await expect(table.locator("thead th")).toHaveCount(9);
    await expect(table.locator("thead")).toContainText("視赤經");
    expect(await table.locator("tbody tr").count()).toBeGreaterThan(0);
  });

  test("儒略日为空时就地提示，并清除旧结果", async ({ problems }) => {
    await button().click();
    await expect(position().locator(".ans")).toBeVisible();
    await position().getByLabel("UT1+0儒略日").fill("");
    await button().click();
    await expect(position().getByRole("alert")).toHaveText("儒略日須爲數字。");
    await expect(position().locator(".ans")).toHaveCount(0);
    expect(problems.dialogs).toEqual([]);
  });
});

test.describe("VSOP87 ELP2000 年曆", () => {
  const button = () => eph().getByRole("button", { name: "七政黃赤經緯" });

  test("宿度體系下拉框显示默认值", async () => {
    await expect(eph().locator(".dropdown-button")).toContainText("石氏");
  });

  test("非法年份、纬度就地提示，不弹窗", async ({ problems }) => {
    await eph().getByLabel("年份").fill("abc");
    await button().click();
    await expect(eph().getByRole("alert")).toHaveText(
      "年份須爲整數，公元前用負數表示（0 爲公元前 1 年）。"
    );
    await eph().getByLabel("年份").fill("3000");
    await button().click();
    await expect(eph().getByRole("alert")).toHaveText(
      "年份範圍爲 -2000 至 2497。"
    );
    await eph().getByLabel("年份").fill("2024");
    await eph().getByLabel("緯度").fill("100");
    await button().click();
    await expect(eph().getByRole("alert")).toHaveText(
      "緯度須在 -90 至 90 之間。"
    );
    expect(problems.dialogs).toEqual([]);
  });

  test("计算期间显示计算中，可取消；之后可完成计算", async () => {
    await eph().getByLabel("年份").fill("2024");
    await button().click();
    await expect(eph().getByRole("status")).toContainText("計算中");
    await expect(button()).toBeDisabled();
    await eph().getByRole("button", { name: "取消" }).click();
    await expect(button()).toBeEnabled();
    await expect(eph().getByRole("status")).toHaveCount(0);
    await button().click();
    await expect(eph().locator(".day-render")).toBeVisible({
      timeout: 50_000
    });
    expect(
      await eph().locator(".day-render .single-cal").count()
    ).toBeGreaterThanOrEqual(12);
  });
});

test("切换到英文后本页标题与标签改变", async ({ page }) => {
  await page.getByRole("button", { name: "EN" }).click();
  await expect(
    newm().getByRole("heading", { name: "DE440/1 new moons & leap months" })
  ).toBeVisible();
  await expect(newm().getByLabel("Longitude")).toBeVisible();
  await expect(
    position().getByRole("heading", { name: "VSOP87 ELP2000 ephemeris" })
  ).toBeVisible();
  await expect(position().getByLabel("Julian Day (UT1+0)")).toBeVisible();
  await expect(
    eph().getByRole("heading", { name: "VSOP87 ELP2000 annual almanac" })
  ).toBeVisible();
  await expect(eph().getByLabel("Latitude")).toBeVisible();
  await position().getByRole("button", { name: "Compute" }).click();
  await expect(position().locator("thead")).toContainText("Apparent RA");
  await page.getByRole("button", { name: "中", exact: true }).click();
  await expect(
    newm().getByRole("heading", { name: "DE440/1 朔閏表" })
  ).toBeVisible();
});
