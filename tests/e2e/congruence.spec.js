import { test, expect, openApp, openTab } from "./fixtures.js";

// 各工具按出现顺序：section.modulo 下的直接子 div
const TOOL_INDEX = {
  qiuyi: 0,
  indeterm1: 1,
  sunzi: 2,
  indeterm: 3,
  denom: 4,
  contFrac: 5,
  contFrac1: 6,
  gcd: 7,
  fracLcm: 8,
  zhang: 9,
  origin2: 10,
  origin: 11,
  exhauDenom: 12,
  exhauOrigin: 13,
  exhauConst: 14
};

let panel;
const tool = (name) =>
  panel.locator("section.modulo > div").nth(TOOL_INDEX[name]);
// 跳过标题后的说明按钮
const compute = (name) =>
  tool(name).locator("button:not(.help-toggle)").first().click();
const answer = (name) => tool(name).locator(".ans");

test.beforeEach(async ({ page }) => {
  await openApp(page);
  panel = await openTab(page, "同餘");
  // 本页为懒加载，开发服务器首次加载较慢
  await expect(panel.locator("section.modulo")).toBeVisible({ timeout: 30000 });
});

test.describe("各工具计算示例", () => {
  test("大衍求一術", async () => {
    await tool("qiuyi").getByLabel("泛用用數 = 衍數").fill("67");
    await tool("qiuyi").getByLabel("定母").fill("120");
    await compute("qiuyi");
    await expect(answer("qiuyi")).toHaveText("67 × 43 = 2881 ≡ 1 (mod 120)");
  });

  test("一次同餘式", async () => {
    await tool("indeterm1").getByLabel("係數 a").fill("7");
    await tool("indeterm1").getByLabel("係數 b").fill("11");
    await tool("indeterm1").getByLabel("常數 c").fill("100");
    await compute("indeterm1");
    await expect(answer("indeterm1")).toContainText("x = 8 + 11n");
    await expect(answer("indeterm1")).toContainText("y = 4 - 7n");
  });

  test("大衍總數術（含全角分隔符）", async () => {
    await tool("sunzi").getByLabel("各組餘數、元數").fill("2,3；3,5；2,7");
    await compute("sunzi");
    await expect(answer("sunzi")).toContainText("x = 23 + 105n");
  });

  test("擬秦九韶調日法", async () => {
    await tool("indeterm").getByLabel("日法").fill("940");
    await compute("indeterm");
    await expect(answer("indeterm")).toContainText(
      "【日法】940 = 49×6 + 17×38"
    );
  });

  test("淸人調日法三種：表格有表头与两行", async () => {
    await compute("denom");
    const table = answer("denom").locator("table");
    await expect(table.locator("thead th")).toHaveText([
      "",
      "朔餘",
      "日法",
      "約餘"
    ]);
    await expect(table.locator("tbody tr").first()).toContainText(
      "李銳有日法求彊弱"
    );
  });

  test("連分數", async () => {
    await tool("contFrac").getByLabel("分子").fill("355");
    await tool("contFrac").getByLabel("分母").fill("113");
    await compute("contFrac");
    await expect(answer("contFrac")).toContainText("355/113 = [3,7,16]");
    await expect(answer("contFrac")).toContainText("(1) 22/7");
  });

  test("小數化連分數", async () => {
    await tool("contFrac1").getByLabel("小數").fill("3.14159265");
    await compute("contFrac1");
    await expect(answer("contFrac1")).toContainText(
      "3.14159265 = [3,7,15,1,288"
    );
  });

  test("最大公因數：大整数不失精度", async () => {
    await tool("gcd")
      .getByRole("textbox")
      .fill("12345678901234567890,9876543210");
    await compute("gcd");
    await expect(answer("gcd")).toContainText(
      "lcm(12345678901234567890,9876543210) = 1354807012498094801236261410"
    );
  });

  test("分數最小公倍數", async () => {
    await compute("fracLcm");
    await expect(answer("fracLcm")).toContainText(
      "lcm(13/145,114/7,14/57,9/13,8/10) = 62244"
    );
  });

  test("章蔀紀元法", async () => {
    const z = tool("zhang");
    await z.getByLabel("斗分").fill("1");
    await z.getByLabel("歲實分母").fill("4");
    await z.getByLabel("朔餘").fill("499");
    await z.getByLabel("日法").fill("940");
    await compute("zhang");
    await expect(answer("zhang")).toContainText("章法 19，章閏 7，章月 235");
  });

  test("古曆入元", async () => {
    await compute("origin2");
    await expect(answer("origin2")).toHaveText("入元 1115 年（算外）");
  });

  test("唐宋演紀", async () => {
    await compute("origin");
    await expect(answer("origin")).toContainText("演紀上元距今 7848180 年");
  });

  test("窮舉日法（小范围）及无结果提示", async () => {
    const d = tool("exhauDenom");
    await d.getByLabel("朔策小數部分下限").fill("0.5305");
    await d.getByLabel("朔策小數部分上限").fill("0.5306");
    await d.getByLabel("結尾").fill("100");
    await compute("exhauDenom");
    await expect(answer("exhauDenom")).toContainText("902/1700, 955/1800", {
      timeout: 15000
    });
    await d.getByLabel("朔策小數部分下限").fill("0.1");
    await d.getByLabel("朔策小數部分上限").fill("0.2");
    await compute("exhauDenom");
    await expect(answer("exhauDenom")).toHaveText("沒有符合條件的日法", {
      timeout: 15000
    });
  });

  test("窮舉演紀在 worker 中运行：页面不卡、得结果", async ({ page }) => {
    // 精确化后约一亿次试算不到一秒，来不及点取消；取消由 newm、ephemeris、modern 的测试覆盖
    await compute("exhauOrigin");
    // 主线程若被占用，下面的 evaluate 要等计算结束才返回
    const started = Date.now();
    await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 0)));
    expect(Date.now() - started).toBeLessThan(500);
    await expect(answer("exhauOrigin")).toHaveText(
      "該年積年 73147137, 歲實 365+1714/7060",
      { timeout: 30000 }
    );
    await expect(tool("exhauOrigin").getByRole("status")).toHaveCount(0);
  });
  test("窮舉參數", async () => {
    await compute("exhauConst");
    await expect(answer("exhauConst")).toContainText(
      "27+1498.0051/7060 ≈ 27.21218203 入日23.5807",
      { timeout: 30000 }
    );
  });
});

test.describe("输入校验就地提示，不弹窗", () => {
  test("空输入", async ({ problems }) => {
    const cases = [
      ["qiuyi", "泛用用數 = 衍數", "請輸入衍數。"],
      ["indeterm1", "係數 a", "請輸入係數 a。"],
      ["contFrac", "分母", "請輸入分母。"],
      ["zhang", "斗分", "請輸入斗分。"],
      ["exhauConst", "參照參數", "請輸入參照參數。"]
    ];
    for (const [name, label, message] of cases) {
      await tool(name).getByLabel(label, { exact: true }).fill("");
      await compute(name);
      await expect(tool(name).getByRole("alert")).toHaveText(message);
      await expect(answer(name)).toHaveCount(0);
    }
    // 小數初始为空
    await compute("contFrac1");
    await expect(tool("contFrac1").getByRole("alert")).toHaveText(
      "請輸入小數。"
    );
    for (const name of ["sunzi", "gcd", "fracLcm"]) {
      await tool(name).getByRole("textbox").fill("");
      await compute(name);
      await expect(tool(name).getByRole("alert")).toContainText("請輸入");
    }
    expect(problems.dialogs).toEqual([]);
  });

  test("非法输入与计算出错", async ({ problems }) => {
    await tool("fracLcm").getByRole("textbox").fill("1,2;3");
    await compute("fracLcm");
    await expect(tool("fracLcm").getByRole("alert")).toHaveText(
      "請成對輸入分子、分母"
    );

    await tool("exhauConst").getByLabel("參照參數", { exact: true }).fill("27");
    await compute("exhauConst");
    await expect(tool("exhauConst").getByRole("alert")).toHaveText(
      "參照參數須爲帶小數的數，如 27.21222。"
    );

    await tool("exhauDenom").getByLabel("結尾").fill("5");
    await compute("exhauDenom");
    await expect(tool("exhauDenom").getByRole("alert")).toHaveText(
      "結尾須爲 1、10、100 或 1000。"
    );

    // 计算函数抛出的错误：先有结果，出错后旧结果清除
    await compute("indeterm1");
    await expect(answer("indeterm1")).toBeVisible();
    await tool("indeterm1").getByLabel("係數 a").fill("6");
    await compute("indeterm1");
    await expect(tool("indeterm1").getByRole("alert")).toHaveText(
      "不滿足有解的條件，無解。"
    );
    await expect(answer("indeterm1")).toHaveCount(0);
    expect(problems.dialogs).toEqual([]);
  });

  test("位數過多在界面攔住，不送去計算", async ({ problems }) => {
    await tool("gcd")
      .getByRole("textbox")
      .fill("1".repeat(41) + ",2");
    await compute("gcd");
    await expect(tool("gcd").getByRole("alert")).toContainText(
      "位數太多，最多 40 位"
    );
    await tool("contFrac1")
      .getByLabel("小數")
      .fill("0." + "1".repeat(45));
    await compute("contFrac1");
    await expect(tool("contFrac1").getByRole("alert")).toContainText(
      "位數太多"
    );
    expect(problems.dialogs).toEqual([]);
  });

  test("作者決定拒絕的輸入（author-review R04、R28）", async ({ problems }) => {
    await tool("sunzi").getByLabel("各組餘數、元數").fill("1.07,3;2,5");
    await compute("sunzi");
    await expect(tool("sunzi").getByRole("alert")).toHaveText(
      "各組餘數、元數中的每一項都須爲整數。"
    );

    await tool("gcd").getByRole("textbox").fill("0,0");
    await compute("gcd");
    await expect(tool("gcd").getByRole("alert")).toHaveText("輸入不能全爲 0。");

    await tool("indeterm").getByLabel("日法").fill("0");
    await compute("indeterm");
    await expect(tool("indeterm").getByRole("alert")).toHaveText(
      "日法不能爲 0。"
    );
    expect(problems.dialogs).toEqual([]);
  });
});

test("切换到英文后标题与标签改为英文", async ({ page }) => {
  await page
    .getByRole("group", { name: "Language / 語言" })
    .getByRole("button", { name: "EN" })
    .click();
  await expect(
    panel.getByRole("heading", { name: "Day-divisor fitting (tiaorifa)" })
  ).toBeVisible();
  await expect(
    panel.getByRole("heading", { name: "Dayan qiuyi (modular inverse)" })
  ).toBeVisible();
  await expect(tool("contFrac").getByLabel("Numerator")).toBeVisible();
  await expect(
    tool("zhang").getByLabel("Year fraction (doufen)")
  ).toBeVisible();
  await expect(
    tool("exhauDenom").getByRole("button", { name: "Search" })
  ).toBeVisible();
  await tool("contFrac1").getByRole("button", { name: "Compute" }).click();
  await expect(tool("contFrac1").getByRole("alert")).toHaveText(
    "Decimal is required."
  );
  await expect(panel.getByText("大衍求一術")).toHaveCount(0);
  await page.getByRole("button", { name: "中", exact: true }).click();
  await expect(
    panel.getByRole("heading", { name: "調日法", exact: true })
  ).toBeVisible();
});
