import { test, expect, openApp, openTab } from "./fixtures.js";

// 按按钮文字找到工具（按钮的父元素），同名按钮用 nth 区分
const tool = (panel, button, nth = 0) =>
  panel
    .getByRole("button", { name: button, exact: true })
    .nth(nth)
    .locator("xpath=..");
const compute = (box, button) =>
  box.getByRole("button", { name: button, exact: true }).click();

let panel;
test.beforeEach(async ({ page }) => {
  await openApp(page);
  panel = await openTab(page, "琴律");
  await expect(panel.getByRole("heading", { name: "基礎" })).toBeVisible();
});

test("基礎换算", async () => {
  const cent = tool(panel, "frq2cent");
  await cent.getByLabel("頻率", { exact: true }).fill("4/3");
  await cent.getByLabel("分母").fill("1");
  await compute(cent, "frq2cent");
  await expect(cent.locator(".ans")).toContainText("音分 498.0449991346125");

  const frequency = tool(panel, "cent2frq");
  await frequency.getByLabel("音分").fill("700");
  await compute(frequency, "cent2frq");
  await expect(frequency.locator(".ans")).toHaveText(
    "頻率比 1.4983070768766815"
  );

  const fret = tool(panel, "fret2leng");
  await fret.getByLabel("徽位").fill("10.8");
  await compute(fret, "fret2leng");
  await expect(fret.locator(".ans")).toHaveText("79/100");
  // 十三徽外按十三徽與散音之間插值；13.111 按 13 1/9 計算（author-review R05）
  await fret.getByLabel("徽位").fill("13.5");
  await compute(fret, "fret2leng");
  await expect(fret.locator(".ans")).toHaveText("15/16");
  await fret.getByLabel("徽位").fill("13.111");
  await compute(fret, "fret2leng");
  await expect(fret.locator(".ans")).toHaveText("8/9");

  const leng = tool(panel, "leng2fret");
  await leng.getByLabel("弦長").fill("11/20");
  await compute(leng, "leng2fret");
  await expect(leng.locator(".ans")).toHaveText("7.5 徽");
  // 弦長須大於 0、小於 1（author-review R05）
  for (const value of ["0", "1"]) {
    await leng.getByLabel("弦長").fill(value);
    await compute(leng, "leng2fret");
    await expect(leng.getByRole("alert")).toHaveText(
      "弦長須爲大於 0、小於 1 的小數或分數。"
    );
  }
});

test("生律各表以默认值计算", async () => {
  const cases = [
    ["三分損益", "121 1/2"],
    ["京房", "60南事"],
    ["幽蘭", "81/80"],
    ["何承天", "265519 198631/2097152"],
    ["1/4", "1.4953487812212205"],
    ["1/3", "1.338865900164339"],
    ["朱載堉", "1.059463094359295264561825"],
    ["嚶嚶嚶", "1.037155044446191986138725"]
  ];
  for (const [button, expected] of cases) {
    const box = tool(panel, button);
    await compute(box, button);
    await expect(box.locator(".ans")).toContainText(expected);
    await expect(box.locator(".ans thead th").first()).toBeAttached();
  }
});

test("品弦法、徽位音、律內音、減字譜", async () => {
  const tuning = tool(panel, "算");
  await compute(tuning, "算");
  await expect(tuning.locator(".ans h3")).toHaveText("宮調 5 6 1 2 3");
  await expect(tuning.locator(".ans")).toContainText("256.86873684058776");

  const fretPitch = tool(panel, "算算算", 0);
  await compute(fretPitch, "算算算");
  await expect(fretPitch.locator(".ans h3")).toHaveText([
    "按音",
    "泛音",
    "七限純律"
  ]);

  const between = tool(panel, "算算算", 1);
  await compute(between, "算算算");
  await expect(between.locator(".ans")).toContainText("13.594");

  const p2p = tool(panel, "哇");
  await compute(p2p, "哇");
  await expect(p2p.locator(".ans p")).toHaveText(/\S/);
});

test("空输入与不支持的组合就地提示，不弹窗", async ({ problems }) => {
  const cent = tool(panel, "frq2cent");
  await compute(cent, "frq2cent");
  await expect(cent.getByRole("alert")).toHaveText("請輸入頻率。");
  await cent.getByLabel("頻率").fill("0");
  await compute(cent, "frq2cent");
  await expect(cent.getByRole("alert")).toHaveText(
    "頻率須爲正數（整數、小數或分數）。"
  );

  const frequency = tool(panel, "cent2frq");
  await compute(frequency, "cent2frq");
  await expect(frequency.getByRole("alert")).toHaveText("請輸入音分。");

  const fret = tool(panel, "fret2leng");
  await compute(fret, "fret2leng");
  await expect(fret.getByRole("alert")).toHaveText("請輸入徽位。");
  await expect(fret.locator(".ans")).toHaveCount(0);
  await fret.getByLabel("徽位").fill("20");
  await compute(fret, "fret2leng");
  await expect(fret.getByRole("alert")).toContainText("沒有這個徽位");

  const leng = tool(panel, "leng2fret");
  await compute(leng, "leng2fret");
  await expect(leng.getByRole("alert")).toHaveText("請輸入弦長。");

  const pythagorean = tool(panel, "三分損益");
  await pythagorean.getByLabel("黃鐘").fill("-81");
  await compute(pythagorean, "三分損益");
  await expect(pythagorean.getByRole("alert")).toContainText("黃鐘須爲正數");

  const tuning = tool(panel, "算");
  await tuning.getByLabel("基準頻率").fill("0");
  await compute(tuning, "算");
  await expect(tuning.getByRole("alert")).toContainText("基準頻率須爲正數");
  await tuning.getByLabel("基準頻率").fill("432");
  await tuning.getByLabel("宮弦").fill("9");
  await compute(tuning, "算");
  await expect(tuning.getByRole("alert")).toHaveText("宮弦須在 1 至 7 之間。");

  const p2p = tool(panel, "哇");
  await p2p.getByLabel("減字譜").fill("");
  await compute(p2p, "哇");
  await expect(p2p.getByRole("alert")).toHaveText("請輸入減字譜。");
  // 散音後不能緊接 zh、shang、xia（author-review R07）
  await p2p.getByLabel("減字譜").fill("9,4;s,2;1;zh");
  await compute(p2p, "哇");
  await expect(p2p.getByRole("alert")).toHaveText(
    "第 4 音：散音之後不能緊接 zh、shang、xia，須接在按音之後。"
  );

  expect(problems.dialogs).toEqual([]);
});

test("律制只列出所選弦法有資料的選項", async () => {
  const fretPitch = tool(panel, "算算算", 0);
  const [modeMenu, tempMenu] = [0, 1].map((i) =>
    fretPitch.locator(".select-menu").nth(i)
  );
  await expect(tempMenu.locator(".dropdown-button")).toHaveText("準法");
  await tempMenu.locator(".dropdown-button").click();
  // 新法密率尚未實現，不列出（author-review R10）
  await expect(tempMenu.locator(".dropdown-list li")).toHaveText([
    "徽法一",
    "徽法二",
    "徽法三",
    "徽法四",
    "準法"
  ]);
  await tempMenu.locator(".dropdown-button").click();
  // 徽法日傳平調只有徽法一的資料，改選後律制自動換成徽法一（author-review R09）
  await modeMenu.locator(".dropdown-button").click();
  await modeMenu
    .locator(".dropdown-list li", { hasText: "徽法日傳平調" })
    .click();
  await expect(tempMenu.locator(".dropdown-button")).toHaveText("徽法一");
  await tempMenu.locator(".dropdown-button").click();
  await expect(tempMenu.locator(".dropdown-list li")).toHaveText(["徽法一"]);
  await tempMenu.locator(".dropdown-button").click();
  await compute(fretPitch, "算算算");
  await expect(fretPitch.locator(".ans h3")).toHaveText([
    "按音",
    "泛音",
    "七限純律"
  ]);
});

test("省略寫法的小數與科學計數（suspected-bugs #25）", async () => {
  const leng = tool(panel, "leng2fret");
  await leng.getByLabel("弦長").fill(".5");
  await compute(leng, "leng2fret");
  await expect(leng.locator(".ans")).toHaveText("7 徽");

  const equal = tool(panel, "朱載堉");
  for (const [value, expected] of [
    [".5", "0.529731547179647632280913"],
    ["1.", "1.059463094359295264561825"],
    ["1e2", "105.946309435929526456182529"]
  ]) {
    await equal.getByLabel("黃鐘").fill(value);
    await compute(equal, "朱載堉");
    await expect(equal.locator(".ans")).toContainText(expected);
  }

  // fraction.js 不認科學計數，這類工具仍就地提示
  const pythagorean = tool(panel, "三分損益");
  await pythagorean.getByLabel("黃鐘").fill("1e2");
  await compute(pythagorean, "三分損益");
  await expect(pythagorean.getByRole("alert")).toContainText("黃鐘須爲正數");
});

test("先計算再切換語言，表頭隨之更新（suspected-bugs #26）", async ({
  page
}) => {
  const box = tool(panel, "朱載堉");
  await compute(box, "朱載堉");
  // 切換語言後按鈕文字也變，按不變的計算結果找到這張表
  const result = panel.locator(".ans", {
    hasText: "1.059463094359295264561825"
  });
  await expect(result.locator("thead")).toContainText("黃鐘C");
  const toggle = page.getByRole("group", { name: "Language / 語言" });
  await toggle.getByRole("button", { name: "EN" }).click();
  await expect(result.locator("thead")).toContainText("Huangzhong C");
  await toggle.getByRole("button", { name: "中", exact: true }).click();
  await expect(result.locator("thead")).toContainText("黃鐘C");
});

test("切换到英文后标题与标签改为英文", async ({ page }) => {
  await page
    .getByRole("group", { name: "Language / 語言" })
    .getByRole("button", { name: "EN" })
    .click();
  await expect(panel.getByRole("heading", { name: "Basics" })).toBeVisible();
  await expect(
    panel.getByRole("heading", { name: "Hui position ⇌ string length" })
  ).toBeVisible();
  await expect(panel.getByLabel("Hui position")).toBeVisible();
  await expect(panel.getByRole("button", { name: "Convert" })).toHaveCount(4);

  const box = tool(panel, "Compute", 0);
  await compute(box, "Compute");
  await expect(box.locator(".ans thead")).toContainText("Huangzhong C");
  await box.getByLabel("Huangzhong").fill("");
  await compute(box, "Compute");
  await expect(box.getByRole("alert")).toHaveText("Huangzhong is required.");
  await box.getByLabel("Huangzhong").fill("0");
  await compute(box, "Compute");
  await expect(box.getByRole("alert")).toHaveText(
    "Huangzhong must be a positive number (integer, decimal or fraction)."
  );
  await page.getByRole("button", { name: "中", exact: true }).click();
});
