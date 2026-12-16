import { test, expect, openApp, openTab } from "./fixtures.js";

// 按钮的父元素即该工具的容器；同名按钮按页面顺序取第 nth 个
const tool = (panel, button, nth = 0) =>
  panel
    .getByRole("button", { name: button, exact: true })
    .nth(nth)
    .locator("xpath=..");

async function compute(panel, button, nth = 0) {
  const box = tool(panel, button, nth);
  await box.getByRole("button", { name: button, exact: true }).click();
  return box;
}

let panel;
test.beforeEach(async ({ page }) => {
  await openApp(page);
  panel = await openTab(page, "招差");
});

test("各工具用默认或示例输入算出已知结果", async ({ problems }) => {
  const sn1 = tool(panel, "沈括");
  await sn1.getByLabel("頂層寬").fill("2");
  await sn1.getByLabel("頂層長").fill("3");
  await sn1.getByLabel("層數").fill("4");
  await compute(panel, "沈括");
  await expect(sn1.locator(".ans")).toHaveText("sum = 68");

  await expect((await compute(panel, "解", 0)).locator(".ans")).toHaveText(
    "1 + 3 + 6 +10 + ... n(n+1)...(n+p-1)/p! = 20"
  );
  await expect((await compute(panel, "解", 1)).locator(".ans")).toHaveText(
    "1 + 4 + 9+...+ n^2 = 30"
  );
  await expect(
    (await compute(panel, "朱世傑", 0)).locator(".ans")
  ).toContainText("f (2.12345678) ≈ 311087.47014016116234568122");
  await expect(
    (await compute(panel, "朱世傑", 1)).locator(".ans")
  ).toContainText(
    "f (1.12345678) = 289943 + 21144.47014016116234568122 ≈ 311087.47014016116234568122"
  );
  await expect(
    (await compute(panel, "Lagrange")).locator(".ans")
  ).toContainText("f (11.36116) ≈ 330.8882583447642922287");
  await expect(
    (await compute(panel, "不是線性插值")).locator(".ans")
  ).toHaveText("f (≈ 18.33764258555133079848) ≈ 7.96584166366784356328");
  await expect((await compute(panel, "解", 2)).locator(".ans")).toHaveText(
    "1.366025403784439"
  );
  await expect(panel.getByRole("alert")).toHaveCount(0);
  expect(problems.dialogs).toEqual([]);
});

test("空输入就地提示，不弹窗", async ({ problems }) => {
  await compute(panel, "沈括");
  await expect(tool(panel, "沈括").getByRole("alert")).toHaveText(
    "請輸入頂層寬。"
  );

  const sn3 = tool(panel, "解", 0);
  await sn3.getByLabel("p", { exact: true }).fill("");
  await compute(panel, "解", 0);
  await expect(sn3.getByRole("alert")).toHaveText("請輸入p。");

  const interpolate1 = tool(panel, "朱世傑", 0);
  await interpolate1.getByLabel("數列").fill("");
  await compute(panel, "朱世傑", 0);
  await expect(interpolate1.getByRole("alert")).toHaveText("請輸入數列。");
  await expect(interpolate1.locator(".ans")).toHaveCount(0);

  const lagrange = tool(panel, "Lagrange");
  await lagrange.getByLabel("n", { exact: true }).fill("");
  await compute(panel, "Lagrange");
  await expect(lagrange.getByRole("alert")).toHaveText("請輸入n。");

  const measure = tool(panel, "不是線性插值");
  await measure.getByLabel("日數,影長").fill("");
  await compute(panel, "不是線性插值");
  await expect(measure.getByRole("alert")).toHaveText("請輸入日數,影長。");

  const equa = tool(panel, "解", 2);
  await equa.getByLabel("估根").fill("");
  await compute(panel, "解", 2);
  await expect(equa.getByRole("alert")).toHaveText("請輸入估根。");

  expect(problems.dialogs).toEqual([]);
});

test("非法输入就地提示，旧结果清除", async ({ problems }) => {
  const equa = tool(panel, "解", 2);
  await compute(panel, "解", 2);
  await expect(equa.locator(".ans")).toHaveText("1.366025403784439");
  await equa.getByLabel("系數").fill("-2,,3,1");
  await compute(panel, "解", 2);
  await expect(equa.getByRole("alert")).toHaveText(
    "系數中有空項，請檢查分隔符。"
  );
  await expect(equa.locator(".ans")).toHaveCount(0);

  const lagrange = tool(panel, "Lagrange");
  await lagrange.getByLabel("數列").fill("1,2;1,3");
  await compute(panel, "Lagrange");
  await expect(lagrange.getByRole("alert")).toHaveText("各點的 x 不能相同。");
  await lagrange.getByLabel("數列").fill("1,;2,3");
  await compute(panel, "Lagrange");
  await expect(lagrange.getByRole("alert")).toHaveText(
    "請按「x,y;x,y;…」輸入，每個點兩個數"
  );

  const measure = tool(panel, "不是線性插值");
  await measure.getByLabel("日數,影長").fill("1,2,3");
  await compute(panel, "不是線性插值");
  await expect(measure.getByRole("alert")).toHaveText(
    "「日數,影長」須爲 6 個數：d1,l1,d2,l2,d3,l3。"
  );

  const sn4 = tool(panel, "解", 1);
  await sn4.getByLabel("n", { exact: true }).fill("4.5");
  await compute(panel, "解", 1);
  await expect(sn4.getByRole("alert")).toHaveText("n須爲整數。");

  // 垛積的上限由作者定：n ≤ 1000、p ≤ 5（author-review R25）
  await sn4.getByLabel("n", { exact: true }).fill("1001");
  await compute(panel, "解", 1);
  await expect(sn4.getByRole("alert")).toHaveText("n須在 1 至 1000 之間。");
  const sn3 = tool(panel, "解", 0);
  await sn3.getByLabel("n", { exact: true }).fill("1001");
  await compute(panel, "解", 0);
  await expect(sn3.getByRole("alert")).toHaveText("n不能大於 1000。");
  await sn3.getByLabel("n", { exact: true }).fill("4");
  await sn3.getByLabel("p", { exact: true }).fill("6");
  await compute(panel, "解", 0);
  await expect(sn3.getByRole("alert")).toHaveText("p須在 0 至 5 之間。");

  expect(problems.dialogs).toEqual([]);
});

test("切换到英文后标题、标签与按钮改为英文", async ({ page }) => {
  await page
    .getByRole("group", { name: "Language / 語言" })
    .getByRole("button", { name: "EN" })
    .click();
  await expect(
    panel.getByRole("heading", { name: "Pile sums (duoji)" })
  ).toBeVisible();
  await expect(
    panel.getByRole("heading", { name: "Lagrange interpolation" })
  ).toBeVisible();
  await expect(
    panel.getByRole("heading", { name: "Bisection method" })
  ).toBeVisible();
  await expect(panel.getByLabel("Top layer width")).toBeVisible();
  await expect(panel.getByLabel("Coefficients")).toBeVisible();
  await expect(panel.getByRole("button", { name: "沈括" })).toHaveCount(0);

  const equa = panel
    .getByRole("button", { name: "Solve" })
    .nth(2)
    .locator("xpath=..");
  await equa.getByLabel("Coefficients").fill("");
  await equa.getByRole("button", { name: "Solve" }).click();
  await expect(equa.getByRole("alert")).toHaveText(
    "Enter at least one number in Coefficients."
  );
  await page.getByRole("button", { name: "中", exact: true }).click();
  await expect(panel.getByRole("heading", { name: "垛積" })).toBeVisible();
});

test("指數極大的寫法就地拒絕，頁面不卡", async ({ problems }) => {
  const sn1 = tool(panel, "沈括");
  // 值爲 0，但建出精確分數要上億位；原來頁面卡住約 18 秒
  await sn1.getByLabel("頂層寬").fill("1e-300000000");
  const started = Date.now();
  await compute(panel, "沈括");
  await expect(sn1.getByRole("alert")).toHaveText(
    "頂層寬位數太多，最多 40 位。"
  );
  expect(Date.now() - started).toBeLessThan(3000);
  expect(problems.dialogs).toEqual([]);
});
