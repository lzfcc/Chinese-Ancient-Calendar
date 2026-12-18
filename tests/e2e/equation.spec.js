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
  await expect(sn1.locator(".ans")).toContainText("= 68");

  await expect((await compute(panel, "解", 0)).locator(".ans")).toHaveText(
    "1 + 3 + 6 + 10 = 20"
  );
  await expect((await compute(panel, "解", 1)).locator(".ans")).toHaveText(
    "1^2 + 2^2 + 3^2 + 4^2 = 30"
  );
  await expect(
    (await compute(panel, "朱世傑", 0)).locator(".ans")
  ).toContainText("f (2.12345678) ≈ 311087.47014016116234568122");
  await expect(
    (await compute(panel, "朱世傑", 1)).locator(".ans")
  ).toContainText(
    "f (1.12345678) ≈ 289943 + 21144.47014016116234568122 ≈ 311087.47014016116234568122"
  );
  await expect(
    (await compute(panel, "Lagrange")).locator(".ans")
  ).toContainText("f (11.36116) ≈ 330.8882583447642922287");
  await expect(
    (await compute(panel, "不是線性插值")).locator(".ans")
  ).toHaveText(["18.33764258555133079848", "7.96584166366784356328"]);
  await expect((await compute(panel, "解", 2)).locator(".ans")).toHaveText(
    "1.366025403784439"
  );
  await expect(panel.getByRole("alert")).toHaveCount(0);
  expect(problems.dialogs).toEqual([]);
});

test("方程以两个端点求根，曲线随输入更新并标出根", async ({ page }) => {
  const equa = tool(panel, "解", 2);
  const lower = equa.getByLabel("區間下限");
  const upper = equa.getByLabel("區間上限");
  await expect(lower).toHaveValue("0");
  await expect(upper).toHaveValue("2");

  const graph = equa.getByRole("img", {
    name: "多項式曲線，含零線與區間端點"
  });
  await expect(graph).toBeVisible();
  await expect(graph.locator(".equation-endpoint-label")).toHaveText([
    "0",
    "2"
  ]);
  await expect(graph.locator(".equation-y-axis")).toBeVisible();
  await expect(graph.locator(".equation-x-tick")).toContainText([/1/]);
  await expect(graph.locator(".equation-y-tick")).toContainText([/-/]);
  const initialCurve = await graph
    .locator(".equation-curve-path")
    .getAttribute("d");
  await lower.fill("1");
  await upper.fill("2");
  await expect(graph.locator(".equation-y-axis")).toHaveCount(0);
  await expect(graph.locator(".equation-endpoint-label")).toHaveText([
    "1",
    "2"
  ]);
  const updatedCurve = await graph
    .locator(".equation-curve-path")
    .getAttribute("d");
  expect(updatedCurve).not.toBe(initialCurve);

  await compute(panel, "解", 2);
  await expect(equa.locator(".ans")).toHaveText("1.366025403784439");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await equa.getByRole("button", { name: "複製零點數值" }).click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe("1.366025403784439");
  await expect(graph.locator(".equation-root-marker")).toHaveCount(1);
  await upper.fill("3");
  await expect(equa.locator(".ans")).toHaveCount(0);
  await expect(graph.locator(".equation-root-marker")).toHaveCount(0);

  await lower.fill("-2");
  await upper.fill("2");
  await compute(panel, "解", 2);
  await expect(equa.locator(".ans")).toHaveText("-1.000000000000000");
  await expect(graph.locator(".equation-root-marker")).toHaveCount(1);
});

test("窄屏零點標籤不遮住縱軸刻度，複製受限時仍可選取數值", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const equa = await compute(panel, "解", 2);
  const value = equa.locator(".equation-value");
  await expect(value).toBeVisible();
  const tick = await equa.locator(".equation-y-tick").first().boundingBox();
  const box = await value.boundingBox();
  expect(box.x).toBeGreaterThan(tick.x + tick.width);
  expect(box.x + box.width).toBeLessThanOrEqual(375);
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined })
  );
  await value.getByRole("button").click();
  await expect(value).toContainText("請選取數值手動複製");
  await expect(value.locator(".ans")).toHaveText("1.366025403784439");
});

test("區間下限大於上限時提示錯誤，不交換端點或顯示曲線", async () => {
  const equa = await compute(panel, "解", 2);
  const lower = equa.getByLabel("區間下限");
  const upper = equa.getByLabel("區間上限");
  const graph = equa.getByRole("img", { name: /多項式曲線/ });
  await upper.fill("4");
  await lower.fill("5");
  await expect(graph).toHaveCount(0);
  await expect(equa.getByRole("alert")).toHaveText("下限 5 大於上限 4。");
  await compute(panel, "解", 2);
  await expect(equa.getByRole("alert")).toHaveText("下限 5 大於上限 4。");
  await expect(lower).toHaveValue("5");
  await expect(upper).toHaveValue("4");
  await expect(equa.locator(".ans")).toHaveCount(0);
  await lower.fill("3");
  await expect(equa.getByRole("alert")).toHaveCount(0);
  await expect(graph).toBeVisible();
});

test("無根時就地提示，區間曲線仍可見", async () => {
  const equa = tool(panel, "解", 2);
  await equa.getByLabel("區間下限").fill("3");
  await equa.getByLabel("區間上限").fill("4");
  await compute(panel, "解", 2);
  await expect(equa.getByRole("alert")).toHaveText("指定區間內找不到根。");
  await expect(
    equa.getByRole("img", { name: "多項式曲線，含零線與區間端點" })
  ).toBeVisible();
  await expect(equa.locator(".equation-root-marker")).toHaveCount(0);
});

test("單點區間保留局部曲線，只繪製一個端點", async () => {
  const equa = tool(panel, "解", 2);
  const lower = equa.getByLabel("區間下限");
  const upper = equa.getByLabel("區間上限");
  const graph = equa.getByRole("img", {
    name: "多項式曲線，含零線與區間端點"
  });

  await lower.fill("-1");
  await upper.fill("-1");
  await compute(panel, "解", 2);
  await expect(equa.locator(".ans")).toHaveText("-1.000000000000000");
  await expect(graph.locator(".equation-endpoint")).toHaveCount(1);
  await expect(graph.locator(".equation-root-marker")).toHaveCount(1);

  await lower.fill("-0.5");
  await upper.fill("-0.5");
  await compute(panel, "解", 2);
  await expect(equa.getByRole("alert")).toHaveText("指定區間內找不到根。");
  await expect(graph.locator(".equation-curve-path")).toBeVisible();
  await expect(graph.locator(".equation-endpoint")).toHaveCount(1);
});

test("窄屏測晷圖顯示坐標、三點與極值，輸入改變時隱藏舊圖", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const measure = tool(panel, "不是線性插值");
  await compute(panel, "不是線性插值");
  const graph = measure.getByRole("img", {
    name: "三組測影點與擬合曲線（橫軸日數、縱軸影長）"
  });
  await expect(graph).toBeVisible();
  await expect(graph.locator(".measurement-observation")).toHaveCount(3);
  await expect(graph.locator(".measurement-curve-path")).toBeVisible();
  await expect(graph.locator(".equation-x-tick").first()).toBeVisible();
  await expect(graph.locator(".equation-y-tick").first()).toBeVisible();
  await expect(graph.getByText("日數", { exact: true })).toBeVisible();
  await expect(graph.getByText("影長", { exact: true })).toBeVisible();
  await expect(measure.locator(".equation-value")).toHaveText([
    /日數 ≈ 18\.33764258555133079848/,
    /影長 ≈ 7\.96584166366784356328/
  ]);
  await expect(measure.getByRole("button", { name: "複製日數" })).toBeVisible();
  await expect(measure.getByRole("button", { name: "複製影長" })).toBeVisible();
  await expect(graph.locator(".equation-leader")).toHaveCount(2);

  await measure.getByLabel("日數 1", { exact: true }).fill("15");
  await expect(graph).toHaveCount(0);
  await compute(panel, "不是線性插值");
  await expect(graph).toBeVisible();
});

test("三角垛和四角垛可拖动旋转且图层数量正确", async ({ page }) => {
  const sn3 = tool(panel, "解", 0);
  const sn4 = tool(panel, "解", 1);
  const triangular = panel.getByRole("img", { name: "三角垛層疊示意圖" });
  const square = panel.getByRole("img", { name: "四角垛層疊示意圖" });

  const triangularFigure = triangular.locator("xpath=..");
  const squareFigure = square.locator("xpath=..");
  const triangularCanvas = triangular;
  await expect(triangularCanvas).toBeVisible();
  await expect(square).toBeVisible();
  await expect(triangularFigure.locator("figcaption")).toContainText(
    "10, 6, 3, 1"
  );
  await expect(squareFigure.locator("figcaption")).toContainText("16, 9, 4, 1");

  const initialView = await triangularCanvas.screenshot();
  const box = await triangularCanvas.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    box.x + box.width / 2 + 55,
    box.y + box.height / 2 + 25,
    {
      steps: 5
    }
  );
  await page.mouse.up();
  expect(
    Buffer.compare(await triangularCanvas.screenshot(), initialView)
  ).not.toBe(0);

  const rotatedView = await triangularCanvas.screenshot();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, -250);
  expect(Buffer.compare(await triangularCanvas.screenshot(), rotatedView)).toBe(
    0
  );
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(
    box.x + box.width / 2 + 45,
    box.y + box.height / 2 + 15
  );
  await page.mouse.up({ button: "right" });
  expect(Buffer.compare(await triangularCanvas.screenshot(), rotatedView)).toBe(
    0
  );

  await compute(panel, "解", 0);
  await expect(sn3.locator(".ans")).toContainText("20");

  await sn3.getByLabel("p", { exact: true }).fill("0");
  await expect(triangular.locator(".pile-item")).toHaveCount(4);
  await sn3.getByLabel("p", { exact: true }).fill("1");
  await expect(triangular.locator(".pile-item")).toHaveCount(10);
  await sn3.getByLabel("p", { exact: true }).fill("3");
  await expect(triangular).toHaveCount(0);
  await sn3.getByLabel("p", { exact: true }).fill("2");
  await sn3.getByLabel("n", { exact: true }).fill("9");
  await expect(triangular).toHaveCount(0);
  await sn3.getByLabel("n", { exact: true }).fill("4.5");
  await expect(triangular).toHaveCount(0);
  await compute(panel, "解", 0);
  await expect(sn3.locator(".ans")).toBeVisible();

  await compute(panel, "解", 1);
  await expect(sn4.locator(".ans")).toContainText("30");
  await sn4.getByLabel("n", { exact: true }).fill("9");
  await expect(square).toHaveCount(0);
  await sn4.getByLabel("n", { exact: true }).fill("4");
  for (const order of ["3", "4", "5"]) {
    await sn4.getByLabel("p", { exact: true }).fill(order);
    await expect(square).toHaveCount(0);
  }

  await sn3.getByLabel("p", { exact: true }).fill("2");
  await sn3.getByLabel("n", { exact: true }).fill("4");
  await sn4.getByLabel("p", { exact: true }).fill("2");
  const selectedTab = page.getByRole("tab", { name: "招差" });
  const otherTab = page.getByRole("tab").filter({ hasNotText: "招差" }).first();
  await otherTab.click();
  await selectedTab.click();
  const reopenedPanel = await openTab(page, "招差");
  await expect(
    reopenedPanel.locator(".pile-series-preview canvas")
  ).toHaveCount(2);
});

test("WebGL 不可用時顯示提示，垛積仍可計算", async ({ page }) => {
  await page.addInitScript(() => {
    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type === "webgl2") return null;
      return originalGetContext.call(this, type, ...args);
    };
  });
  await page.reload({ waitUntil: "load" });
  panel = await openTab(page, "招差");

  const unavailableMessages = panel.getByRole("status");
  await expect(unavailableMessages).toHaveCount(3);
  for (let index = 0; index < 3; index += 1) {
    await expect(unavailableMessages.nth(index)).toHaveText(
      "此瀏覽器無法顯示可旋轉的三維垛圖。"
    );
  }
  await compute(panel, "解", 0);
  await expect(tool(panel, "解", 0).locator(".ans")).toContainText("20");
});

test("芻童垛示意圖隨小型整數輸入更新，大垛仍可計算", async () => {
  const sn1 = tool(panel, "沈括");
  const diagram = panel.getByRole("img", { name: "芻童垛示意圖" });
  await expect(diagram).toBeVisible();
  await expect(diagram).toHaveJSProperty("tagName", "CANVAS");
  await expect(sn1.getByLabel("頂層寬 (a)", { exact: true })).toHaveValue("2");
  await expect(sn1.getByLabel("頂層長 (b)", { exact: true })).toHaveValue("3");
  await expect(sn1.getByLabel("層數 (n)", { exact: true })).toHaveValue("3");
  await expect(diagram).toHaveAccessibleDescription(/2 × 3.*3 層/);
  await compute(panel, "沈括");
  await expect(sn1.locator(".ans .pile-calculation")).toHaveText(
    "S(a, b, n) = nab + n(n − 1)(a + b)/2 + n(n − 1)(2n − 1)/6"
  );
  await expect(sn1.locator(".ans")).toContainText("S(2, 3, 3) = 38");
  await sn1.getByLabel("頂層寬").fill("3");
  await sn1.getByLabel("頂層長").fill("4");
  await sn1.getByLabel("層數").fill("2");
  await expect(diagram).toHaveAccessibleDescription(/3 × 4.*2 層/);
  await compute(panel, "沈括");
  await expect(sn1.locator(".ans")).toContainText("S(3, 4, 2) = 32");

  await sn1.getByLabel("頂層寬").fill("100");
  await expect(diagram).toHaveCount(0);
  await compute(panel, "沈括");
  await expect(sn1.locator(".ans")).toContainText("S(100, 4, 2) = 905");
});

test("整數垛使用整數印，小數垛用公式而不畫方塊", async () => {
  const rectangular = tool(panel, "沈括");
  const triangular = tool(panel, "解", 0);
  for (const box of [rectangular, triangular]) {
    await expect(
      box.getByRole("button", { name: "精確整數說明" })
    ).toBeVisible();
  }
  await rectangular.getByLabel("頂層寬").fill("5.4");
  await rectangular.getByLabel("頂層長").fill("8.6");
  await rectangular.getByLabel("層數").fill("10.3");
  await triangular.getByLabel("n", { exact: true }).fill("2.5");
  await compute(panel, "沈括");
  await compute(panel, "解", 0);
  for (const box of [rectangular, triangular]) {
    await expect(
      box.getByRole("button", { name: "分數運算說明" })
    ).toBeVisible();
    await expect(box.locator(".pile-3d-canvas")).toHaveCount(0);
  }
  const rectangularAnswer = rectangular.locator(".ans");
  await expect(rectangularAnswer.locator(".pile-calculation")).toHaveText(
    "S(a, b, n) = nab + n(n − 1)(a + b)/2 + n(n − 1)(2n − 1)/6"
  );
  await expect(rectangularAnswer).toContainText("S(5.4, 8.6, 10.3) = 1461.776");
  await expect(triangular.locator(".ans .pile-calculation")).toContainText(
    "2.5"
  );
  await expect(triangular.locator(".ans")).toContainText("= 6.5625");
  await expect(triangular.locator(".ans")).not.toContainText("1 + 3 + 6");
});

test("空输入就地提示，不弹窗", async ({ problems }) => {
  const sn1 = tool(panel, "沈括");
  for (const field of ["頂層寬", "頂層長", "層數"]) {
    await sn1.getByLabel(field).fill("");
  }
  await expect(sn1.getByRole("img", { name: "芻童垛示意圖" })).toHaveCount(0);
  await compute(panel, "沈括");
  await expect(sn1.getByRole("alert")).toHaveText("請輸入頂層寬 (a)。");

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
  await measure.getByLabel("日數 1", { exact: true }).fill("");
  await compute(panel, "不是線性插值");
  await expect(measure.getByRole("alert")).toHaveText("請輸入日數 1。");

  const equa = tool(panel, "解", 2);
  await equa.getByLabel("區間下限").fill("");
  await compute(panel, "解", 2);
  await expect(equa.getByRole("alert")).toHaveText("請輸入區間下限。");

  expect(problems.dialogs).toEqual([]);
});

test("非法输入就地提示，旧结果清除", async ({ problems }) => {
  const equa = tool(panel, "解", 2);
  await compute(panel, "解", 2);
  await expect(equa.locator(".ans")).toHaveText("1.366025403784439");
  await equa.getByLabel("x² 的係數").fill("");
  await compute(panel, "解", 2);
  await expect(equa.getByRole("alert")).toHaveText("請輸入x² 的係數。");
  await expect(equa.locator(".ans")).toHaveCount(0);

  const lagrange = tool(panel, "Lagrange");
  await lagrange.getByLabel("數列").fill("1,2;1,3");
  await compute(panel, "Lagrange");
  await expect(lagrange.getByRole("alert")).toHaveText("x = 1 重複。");
  await lagrange.getByLabel("數列").fill("1,;2,3");
  await compute(panel, "Lagrange");
  await expect(lagrange.getByRole("alert")).toHaveText(
    "請按「x,y;x,y;…」輸入，每個點兩個數"
  );

  const measure = tool(panel, "不是線性插值");
  await measure.getByLabel("影長 2", { exact: true }).fill("1,2,3");
  await compute(panel, "不是線性插值");
  await expect(measure.getByRole("alert")).toHaveText("影長 2須爲數字。");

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

test("調整方程次數時，原有係數留在對應的冪次", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const equa = tool(panel, "解", 2);
  const degree = equa.getByRole("combobox", { name: "最高次方" });
  await degree.selectOption("4");
  await expect(equa.getByLabel("x³ 的係數")).toHaveValue("-2");
  await expect(equa.getByLabel("x 的係數", { exact: true })).toHaveValue("3");
  await equa.getByLabel("x⁴ 的係數").fill("1");
  await equa.getByLabel("x³ 的係數").fill("0");
  await equa.getByLabel("x 的係數", { exact: true }).fill("0");
  await equa.getByLabel("常數項").fill("-16");
  await equa.getByLabel("區間上限").fill("2");
  await compute(panel, "解", 2);
  await expect(equa.locator(".ans")).toHaveText("2.000000000000000");
});

test("可批量貼上係數，錯誤資料不覆蓋公式", async () => {
  const equa = tool(panel, "解", 2);
  await equa.getByText("批量貼上係數", { exact: true }).click();
  const batch = equa.getByRole("textbox", { name: "系數列表" });
  const apply = equa.getByRole("button", { name: "套用係數" });
  await batch.fill("1,,−8");
  await apply.click();
  await expect(equa.getByRole("alert")).toContainText("空項");
  await expect(equa.getByLabel("x³ 的係數")).toHaveValue("-2");

  await batch.fill("2，0，-8");
  await apply.click();
  await expect(equa.getByLabel("x² 的係數")).toHaveValue("2");
  await expect(equa.getByLabel("x³ 的係數")).toHaveCount(0);
  await compute(panel, "解", 2);
  await expect(equa.locator(".ans")).toHaveText("2.000000000000000");
});

test("係數首尾留白時仍可畫出曲線並求得重根", async () => {
  const equa = tool(panel, "解", 2);
  await equa.getByRole("combobox", { name: "最高次方" }).selectOption("2");
  await equa.getByLabel("x² 的係數").fill(" 9 ");
  await equa.getByLabel("x 的係數", { exact: true }).fill(" -6 ");
  await equa.getByLabel("常數項").fill(" 1 ");
  await equa.getByLabel("區間上限").fill(" 1 ");
  await expect(
    equa.getByRole("img", { name: "多項式曲線，含零線與區間端點" })
  ).toBeVisible();
  await compute(panel, "解", 2);
  await expect(equa.locator(".ans")).toHaveText("0.333333333333333");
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
  for (const label of [
    "Top layer width (a)",
    "Top layer length (b)",
    "Number of layers (n)"
  ]) {
    await expect(panel.getByLabel(label, { exact: true })).toBeVisible();
  }
  await expect(panel.getByLabel("Coefficient of x³")).toBeVisible();
  await expect(panel.getByRole("button", { name: "沈括" })).toHaveCount(0);

  const equa = panel
    .getByRole("button", { name: "Solve" })
    .nth(2)
    .locator("xpath=..");
  await equa.getByLabel("Constant term").fill("");
  await equa.getByRole("button", { name: "Solve" }).click();
  await expect(equa.getByRole("alert")).toHaveText(
    "Constant term is required."
  );
  await page.getByRole("button", { name: "中", exact: true }).click();
  await expect(panel.getByRole("heading", { name: "垛積" })).toBeVisible();
});

test("精度小印可用觸點或鍵盤查看工具專屬說明", async () => {
  const badge = tool(panel, "解", 2).getByRole("button", {
    name: "高精度小數說明"
  });
  const explanation = panel.getByText("根以近似値顯示，保留 15 位小數。");
  await expect(explanation).toBeHidden();
  await badge.click();
  await expect(explanation).toBeVisible();
  await badge.press("Escape");
  await expect(explanation).toBeHidden();
  await badge.press("Enter");
  await expect(explanation).toBeVisible();
});

test("四角垛以整数精度小印标示精确结果", async ({ page }) => {
  const badge = tool(panel, "解", 1).getByRole("button", {
    name: "精確整數說明"
  });
  await expect(badge.locator("svg text")).toHaveText("123");

  const explanation = panel.getByText("結果爲精確整數。");
  await expect(explanation).toBeHidden();
  await badge.click();
  await expect(explanation).toBeVisible();
  await badge.click();
  await expect(explanation).toBeHidden();

  await page
    .getByRole("group", { name: "Language / 語言" })
    .getByRole("button", { name: "EN" })
    .click();
  const englishBadge = tool(panel, "Solve", 1).getByRole("button", {
    name: "Exact integer precision"
  });
  await expect(englishBadge.locator("svg text")).toHaveText("123");
  const englishExplanation = panel.getByText("The result is an exact integer.");
  await expect(englishExplanation).toBeHidden();
  await englishBadge.click();
  await expect(englishExplanation).toBeVisible();
});

test("指數極大的寫法就地拒絕，頁面不卡", async ({ problems }) => {
  const sn1 = tool(panel, "沈括");
  // 值爲 0，但建出精確分數要上億位；原來頁面卡住約 18 秒
  await sn1.getByLabel("頂層寬").fill("1e-300000000");
  const started = Date.now();
  await compute(panel, "沈括");
  await expect(sn1.getByRole("alert")).toHaveText(
    "頂層寬 (a)位數太多，最多 40 位。"
  );
  expect(Date.now() - started).toBeLessThan(3000);
  expect(problems.dialogs).toEqual([]);
});
