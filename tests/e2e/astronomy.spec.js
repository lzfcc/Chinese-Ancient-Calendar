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

test("均數對比游標用同一偏心率讀出均數與絕對角差，原表不變", async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 850 });
  const ellipse = tool(panel, "日月之行", 1);
  await ellipse.getByRole("button", { name: "日月之行" }).click();

  const chart = ellipse.getByRole("figure", { name: "幾何模型均數對比" });
  const slider = chart.getByRole("slider", { name: "引數游標" });
  const epicycle = chart.getByRole("row", { name: /本輪均輪/ });
  await expect(chart).toContainText("0.0179208");
  await expect(slider).toHaveAttribute("aria-valuenow", "30");
  await expect(chart.locator('input[type="range"]')).toHaveCount(0);
  await expect(chart.getByRole("row", { name: /克卜勒/ })).toContainText(
    "1.047025°"
  );
  await expect(chart.getByRole("row", { name: /借角求角/ })).toContainText(
    "1.046929°"
  );
  await expect(epicycle).toContainText("1.042858°");
  await expect(epicycle).toContainText(/17\.57″ \((46|314)°\)/);
  const graph = chart.locator("svg");
  await graph.scrollIntoViewIfNeeded();
  const bounds = await graph.boundingBox();
  const atAngle = (angle) => bounds.x + ((46 + angle) / 424) * bounds.width;
  const plotY = bounds.y + (70 / 156) * bounds.height;
  await page.mouse.move(atAngle(30), plotY);
  await page.mouse.down();
  await page.mouse.move(atAngle(46), plotY);
  await page.mouse.up();
  await expect(slider).toHaveAttribute("aria-valuenow", "46");
  await expect(
    epicycle.getByRole("cell", { name: "17.57″", exact: true })
  ).toBeVisible();
  await page.mouse.click(atAngle(180), plotY);
  await expect(slider).toHaveAttribute("aria-valuenow", "180");
  expect(await chart.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true
  );

  await slider.press("Home");
  await expect(slider).toHaveAttribute("aria-valuenow", "0");
  await expect(
    epicycle.getByRole("cell", { name: "0.00″", exact: true })
  ).toBeVisible();
  await slider.press("ArrowRight");
  await expect(slider).toHaveAttribute("aria-valuenow", "1");
  await expect(epicycle).toContainText("0.036494°");
  await expect(epicycle).toContainText("0.60″");
  await expect(ellipse.getByLabel("引數", { exact: true })).toHaveValue("30");
  await expect(
    result(ellipse).getByRole("row", { name: /卡西尼/ })
  ).toContainText("0.9862810048");
});

test("均數對比採用提交的偏心率，超出圖示範圍時仍顯示原表", async () => {
  const ellipse = tool(panel, "日月之行", 1);
  const compute = ellipse.getByRole("button", { name: "日月之行" });
  const eccentricity = ellipse.getByLabel("偏心率");
  await eccentricity.fill("0.0435");
  await compute.click();

  const chart = ellipse.getByRole("figure", { name: "幾何模型均數對比" });
  await expect(chart.getByRole("row", { name: /本輪均輪/ })).toContainText(
    "2.554879°"
  );
  await expect(chart.getByRole("row", { name: /克卜勒/ })).toContainText(
    "2.614360°"
  );

  await eccentricity.fill("0.101");
  await compute.click();
  await expect(chart).toHaveCount(0);
  await expect(ellipse).toContainText("圖示僅適用");
  await expect(
    result(ellipse).getByRole("row", { name: /卡西尼/ })
  ).toContainText("6.4792335637");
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
});

test("月亮天球切換坐標系不移動標記或重置視角", async ({ page }) => {
  const moon = tool(panel, "月行九道");
  await moon.getByRole("button", { name: "月行九道" }).click();

  const globe = result(moon).getByRole("figure", {
    name: "月亮三坐標天球"
  });
  await expect(globe).toBeVisible();
  const canvas = globe.locator("canvas");
  const markerPosition = await canvas.getAttribute("data-moon-position");
  const ecliptic = globe.getByRole("button", { name: "黃道系" });
  const equatorial = globe.getByRole("button", { name: "赤道系" });
  const white = globe.getByRole("button", { name: "白道系" });
  await expect(ecliptic).toHaveAttribute("aria-pressed", "true");

  await canvas.scrollIntoViewIfNeeded();
  const bounds = await canvas.boundingBox();
  const initialViewDirection = await canvas.getAttribute("data-view-direction");
  expect(initialViewDirection).not.toBeNull();
  const initialView = await canvas.screenshot();
  await page.mouse.move(
    bounds.x + bounds.width / 2,
    bounds.y + bounds.height / 2
  );
  await page.mouse.down();
  await page.mouse.move(
    bounds.x + bounds.width / 2 + 60,
    bounds.y + bounds.height / 2 + 25
  );
  await page.mouse.up();
  const rotatedView = await canvas.screenshot();
  const rotatedViewDirection = await canvas.getAttribute("data-view-direction");
  expect(Buffer.compare(initialView, rotatedView)).not.toBe(0);
  expect(rotatedViewDirection).not.toBe(initialViewDirection);

  const readout = globe.locator("[data-coordinate-readout]");
  const eclipticCoordinates = await readout.textContent();
  await equatorial.click();
  await expect(equatorial).toHaveAttribute("aria-pressed", "true");
  await expect(readout).not.toHaveText(eclipticCoordinates);
  expect(await canvas.getAttribute("data-moon-position")).toBe(markerPosition);

  await white.click();
  await expect(white).toHaveAttribute("aria-pressed", "true");
  expect(await canvas.getAttribute("data-moon-position")).toBe(markerPosition);
  await ecliptic.click();
  expect(await canvas.getAttribute("data-view-direction")).toBe(
    rotatedViewDirection
  );
  await expect(result(moon).getByRole("table")).toBeVisible();
});

test("月亮天球窄屏下可用鍵盤切換坐標系", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const moon = tool(panel, "月行九道");
  await moon.getByRole("button", { name: "月行九道" }).click();

  const globe = result(moon).getByRole("figure", {
    name: "月亮三坐標天球"
  });
  const calendar = globe.getByLabel("曆法");
  await expect(calendar).toHaveValue("授時");
  expect(await calendar.locator("option").allTextContents()).not.toContain(
    "乾象"
  );
  const bounds = await globe.boundingBox();
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);

  const white = globe.getByRole("button", { name: "白道系" });
  await white.focus();
  await white.press("Space");
  await expect(white).toHaveAttribute("aria-pressed", "true");
  await expect(globe.locator("[data-coordinate-readout]")).toContainText(
    "白道系"
  );
  const markerPosition = await globe
    .locator("canvas")
    .getAttribute("data-moon-position");
  await calendar.selectOption("大衍");
  await expect(calendar).toHaveValue("大衍");
  await expect(globe.locator("canvas")).not.toHaveAttribute(
    "data-moon-position",
    markerPosition
  );
  await expect(result(moon).getByRole("table")).toBeVisible();
});

test("月亮天球說明銀白月亮並標出交點坐標與南北天極", async () => {
  const moon = tool(panel, "月行九道");
  await moon.getByRole("button", { name: "月行九道" }).click();
  const globe = result(moon).getByRole("figure", {
    name: "月亮三坐標天球"
  });

  const legend = globe.locator(".moon-globe-legend");
  await expect(legend).toContainText("銀白色月亮：月亮位置");
  await expect(legend).toContainText("N / S：北、南天極");
  await expect(globe.locator("canvas")).toHaveAttribute(
    "aria-label",
    /北天極、南天極/
  );
  const intersections = globe.locator(".moon-globe-intersections");
  await expect(intersections.locator("li")).toHaveCount(4);
  const eclipticCoordinates = await intersections.innerText();
  await expect(intersections).toContainText("春分點");
  await expect(intersections).toContainText("白道升交點");

  await globe.getByRole("button", { name: "赤道系" }).click();
  await expect(intersections).not.toHaveText(eclipticCoordinates);
  await expect(result(moon).getByRole("table")).toBeVisible();
});

test("月亮天球球內球外切換保留月亮位置和觀看方向", async () => {
  const moon = tool(panel, "月行九道");
  await moon.getByRole("button", { name: "月行九道" }).click();
  const globe = result(moon).getByRole("figure", {
    name: "月亮三坐標天球"
  });
  const canvas = globe.locator("canvas");
  await canvas.scrollIntoViewIfNeeded();
  const moonPosition = await canvas.getAttribute("data-moon-position");
  const outsideDirection = await canvas.getAttribute("data-view-direction");
  const viewModes = globe.getByRole("group", { name: "觀察視角" });
  const outside = viewModes.getByRole("button", { name: "球外" });
  const inside = viewModes.getByRole("button", { name: "球內" });
  await expect(outside).toHaveAttribute("aria-pressed", "true");

  await inside.focus();
  await inside.press("Space");
  await expect(inside).toHaveAttribute("aria-pressed", "true");
  await expect(canvas).toHaveAttribute("data-view-mode", "inside");
  expect(await canvas.getAttribute("data-moon-position")).toBe(moonPosition);
  expect(await canvas.getAttribute("data-view-direction")).toBe(
    outsideDirection
  );

  await outside.click();
  await expect(outside).toHaveAttribute("aria-pressed", "true");
  await expect(canvas).toHaveAttribute("data-view-mode", "outside");
  expect(await canvas.getAttribute("data-view-direction")).toBe(
    outsideDirection
  );
  await expect(result(moon).getByRole("table")).toBeVisible();
});

test("月亮天球球內視角顯示示意經緯度", async () => {
  const moon = tool(panel, "月行九道");
  await moon.getByRole("button", { name: "月行九道" }).click();
  const globe = result(moon).getByRole("figure", {
    name: "月亮三坐標天球"
  });
  const canvas = globe.locator("canvas");
  await canvas.scrollIntoViewIfNeeded();
  await globe.getByRole("button", { name: "球內" }).click();

  await expect(globe.locator("[data-view-readout]")).toContainText("視線方向");
  await expect(globe.locator("[data-view-readout]")).toContainText("經度");
  await expect(globe.locator(".moon-globe-grid-label").first()).toBeVisible();
  await expect(globe.locator(".moon-globe-grid-label")).not.toHaveCount(0);
});

test("球外可抓住大衍月亮拖到球心", async ({ page }) => {
  const moon = tool(panel, "月行九道");
  await moon.getByRole("button", { name: "月行九道" }).click();
  const globe = result(moon).getByRole("figure", { name: "月亮三坐標天球" });
  await globe.getByLabel("曆法").selectOption("大衍");
  const canvas = globe.locator("canvas");
  await canvas.scrollIntoViewIfNeeded();
  const bounds = await canvas.boundingBox();
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + bounds.height / 2;
  const position = (await canvas.getAttribute("data-moon-position"))
    .split(",")
    .map(Number);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 75, { steps: 5 });
  await page.mouse.up();
  // After the first drag the Moon is 46 px right and 121 px above center.
  await page.mouse.move(x + 46, y - 121);
  await page.mouse.down();
  await page.mouse.move(x, y, { steps: 8 });
  await page.mouse.up();
  const direction = (await canvas.getAttribute("data-view-direction"))
    .split(",")
    .map(Number);
  expect(Math.hypot(...direction.map((v, i) => v - position[i]))).toBeLessThan(
    0.01
  );
});

test("球內靠近轉軸時可將右上方的大衍月亮拖到畫面中心", async ({ page }) => {
  const moon = tool(panel, "月行九道");
  await moon.getByRole("button", { name: "月行九道" }).click();
  const globe = result(moon).getByRole("figure", { name: "月亮三坐標天球" });
  await globe.getByLabel("曆法").selectOption("大衍");
  await globe.getByRole("button", { name: "赤道系" }).click();
  const canvas = globe.locator("canvas");
  await canvas.scrollIntoViewIfNeeded();
  const bounds = await canvas.boundingBox();
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 101, y + 102);
  await page.mouse.up();
  await globe.getByRole("button", { name: "球內" }).click();

  // At this orientation the Moon projects 60 px right and 80 px above center.
  const position = (await canvas.getAttribute("data-moon-position"))
    .split(",")
    .map(Number);
  await page.mouse.move(x + 60, y - 80);
  await page.mouse.down();
  await page.mouse.move(x, y, { steps: 8 });
  await page.mouse.up();
  const direction = (await canvas.getAttribute("data-view-direction"))
    .split(",")
    .map(Number);
  expect(Math.hypot(...direction.map((v, i) => v - position[i]))).toBeLessThan(
    0.01
  );
});

test("月亮天球球外視角隱藏背面的標記", async ({ page }) => {
  const moon = tool(panel, "月行九道");
  await moon.getByRole("button", { name: "月行九道" }).click();
  const globe = result(moon).getByRole("figure", {
    name: "月亮三坐標天球"
  });
  const canvas = globe.locator("canvas");
  await canvas.scrollIntoViewIfNeeded();
  const before = (await canvas.getAttribute("data-visible-markers")) ?? "";
  expect(before.split(",")).toContain("moon");
  const moonLabel = globe.locator('[data-marker-label="moon"]');
  await expect(moonLabel).toContainText(/月亮.*經度.*緯度/);
  const opacity = await moonLabel.evaluate((label) =>
    Number(label.style.opacity)
  );
  expect(opacity).toBeGreaterThan(0);
  expect(opacity).toBeLessThan(1);
  const initialCoordinate = await moonLabel.innerText();
  await globe.getByRole("button", { name: "赤道系" }).click();
  await expect(moonLabel).not.toHaveText(initialCoordinate);
  const bounds = await canvas.boundingBox();
  await page.mouse.move(
    bounds.x + bounds.width / 2,
    bounds.y + bounds.height / 2
  );
  await page.mouse.down();
  await page.mouse.move(
    bounds.x + bounds.width / 2 + 150,
    bounds.y + bounds.height / 2 - 60
  );
  await page.mouse.up();

  await expect
    .poll(async () => canvas.getAttribute("data-visible-markers"))
    .not.toContain("moon");
  await expect(moonLabel).toHaveCount(0);
  await expect(result(moon).getByRole("table")).toBeVisible();
});

test("WebGL 不可用時月亮坐標表仍可計算", async ({ page }) => {
  await page.addInitScript(() => {
    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type === "webgl2") return null;
      return originalGetContext.call(this, type, ...args);
    };
  });
  await page.reload({ waitUntil: "load" });
  panel = await openTab(page, "天文");
  await expect(panel.getByRole("heading", { name: "朓朒" })).toBeVisible({
    timeout: 30000
  });
  const moon = tool(panel, "月行九道");
  await moon.getByRole("button", { name: "月行九道" }).click();

  const globe = result(moon).getByRole("figure", {
    name: "月亮三坐標天球"
  });
  await expect(
    globe.getByText(
      "此瀏覽器無法顯示可旋轉的三坐標天球；下方表格仍列出各曆結果。",
      { exact: true }
    )
  ).toBeVisible();
  await expect(globe.locator("canvas")).toHaveCount(0);
  await expect(result(moon).getByRole("table")).toBeVisible();
});

test("日食和月食可直接按說明範例計算", async () => {
  const sun = tool(panel, "日月累璧");
  await sun.getByRole("button", { name: "日月累璧" }).click();
  await expect(result(sun)).toContainText("29.993");

  const moon = tool(panel, "暗虛奄月");
  await moon.getByRole("button", { name: "暗虛奄月" }).click();
  await expect(result(moon)).toContainText("35.828");
});

test("日食時間軸在夜半拆開跨日區間，不繪製無食的曆法", async () => {
  const sun = tool(panel, "日月累璧");
  await sun.getByLabel("入轉").fill("10");
  await sun.getByLabel("小餘0.").fill("5");
  await sun.getByLabel("距冬至日").fill("100");
  await sun.getByRole("button", { name: "日月累璧" }).click();

  const timeline = result(sun).getByRole("figure", { name: "交食時間軸" });
  const dayan = timeline.getByRole("img", {
    name: /大衍.*92\.185.*98\.198.*4\.211/
  });
  await expect(dayan).toBeVisible();
  await expect(timeline.getByRole("img", { name: /紀元/ })).toHaveCount(0);
  const segments = dayan.locator(".eclipse-period");
  await expect(segments).toHaveCount(2);
  const track = await dayan.boundingBox();
  const evening = await segments.nth(0).boundingBox();
  const morning = await segments.nth(1).boundingBox();
  expect(evening.x - track.x).toBeGreaterThan(track.width * 0.9);
  expect(morning.x).toBeCloseTo(track.x, 0);
  expect(morning.width).toBeLessThan(track.width * 0.05);
  await expect(result(sun).getByRole("table")).toHaveCount(2);

  await sun.getByLabel("經朔：入交").fill("7");
  await sun.getByRole("button", { name: "日月累璧" }).click();
  await expect(timeline.getByText("沒有可繪製的交食時段。")).toBeVisible();
  await expect(timeline.getByRole("slider")).toHaveCount(0);
});

test("窄屏月食時間軸可直接拖動游標，並保留鍵盤操作和原表", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const moon = tool(panel, "暗虛奄月");
  await moon.getByLabel("入轉").fill("10");
  await moon.getByLabel("小餘0.").fill("5");
  await moon.getByLabel("距冬至日").fill("100");
  await moon.getByRole("button", { name: "暗虛奄月" }).click();

  const timeline = result(moon).getByRole("figure", { name: "交食時間軸" });
  const shoushi = timeline.getByRole("img", {
    name: /授時.*27\.154.*35\.828.*44\.502/
  });
  await expect(shoushi).toBeVisible();
  await expect(timeline.getByRole("img", { name: /正光/ })).toHaveCount(0);
  await expect(result(moon).getByRole("table").first()).toContainText("正光");
  const slider = timeline.getByRole("slider", { name: "時間游標" });
  await slider.press("Home");
  await shoushi.scrollIntoViewIfNeeded();
  const track = await shoushi.boundingBox();
  await page.mouse.move(track.x + 1, track.y + track.height / 2);
  await page.mouse.down();
  await page.mouse.move(track.x + track.width / 2, track.y + track.height / 2, {
    steps: 5
  });
  await page.mouse.up();
  expect(Number(await slider.getAttribute("aria-valuenow"))).toBeCloseTo(
    50,
    -1
  );
  await timeline.locator(".eclipse-axis").click({
    position: { x: track.width / 4, y: 5 }
  });
  expect(Number(await slider.getAttribute("aria-valuenow"))).toBeCloseTo(
    25,
    -1
  );
  await slider.press("End");
  await expect(slider).toHaveAttribute("aria-valuenow", "100");
  await expect(slider).toHaveAttribute("aria-valuetext", "100 刻");
  const cursor = await slider.boundingBox();
  expect(cursor.x + cursor.width / 2).toBeCloseTo(track.x + track.width, 0);
  expect(track.x + track.width).toBeLessThan(390);
});

test("空输入与非法输入就地提示，不弹窗、不显示结果", async ({ problems }) => {
  const hushi = tool(panel, "郭守敬");
  await hushi.getByRole("button", { name: "郭守敬" }).click();
  await expect(hushi.getByRole("alert")).toHaveText("請輸入度數。");
  await expect(result(hushi)).toHaveCount(0);

  const sun = tool(panel, "日月累璧");
  await sun.getByLabel("入轉").clear();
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
