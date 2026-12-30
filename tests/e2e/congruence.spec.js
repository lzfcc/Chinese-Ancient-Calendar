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
  name === "sunzi" || name === "fracLcm"
    ? tool(name)
        .getByRole("button", {
          name: name === "sunzi" ? "孫子" : "try",
          exact: true
        })
        .click()
    : tool(name).locator("button:not(.help-toggle)").first().click();
const answer = (name) => tool(name).locator(".ans");
const keepSunziRows = async (count) => {
  const sunzi = tool("sunzi");
  for (let row = 8; row > count; row--) {
    await sunzi.getByRole("button", { name: `移除第 ${row} 組` }).click();
  }
};
const openSunziBatch = async () => {
  const sunzi = tool("sunzi");
  await sunzi.getByRole("button", { name: "批量貼上" }).click();
  return sunzi;
};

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
    const formula = tool("indeterm1").getByRole("group", {
      name: "a · x + b · y = c"
    });
    await expect(formula).toHaveText("· x+· y=");
    for (const [label, value] of [
      ["係數 a", "3"],
      ["係數 b", "4"],
      ["常數 c", "5"]
    ]) {
      await expect(formula.getByLabel(label)).toHaveValue(value);
    }
    await tool("indeterm1").getByLabel("係數 a").fill("7");
    await tool("indeterm1").getByLabel("係數 b").fill("11");
    await tool("indeterm1").getByLabel("常數 c").fill("100");
    await compute("indeterm1");
    await expect(answer("indeterm1")).toContainText("x = 8 + 11n");
    await expect(answer("indeterm1")).toContainText("y = 4 - 7n");
    await expect(answer("indeterm1")).toContainText(
      "如 n = 0 時 x = 8，y = 4：7 × 8 + 11 × 4 = 100。"
    );
  });

  test("大衍總數術（結構化同餘式）", async () => {
    const sunzi = tool("sunzi");
    await keepSunziRows(3);
    await sunzi.getByLabel("第 1 組餘數").fill("2");
    await sunzi.getByLabel("第 1 組元數").fill("3");
    await sunzi.getByLabel("第 2 組餘數").fill("3");
    await sunzi.getByLabel("第 2 組元數").fill("5");
    await sunzi.getByLabel("第 3 組餘數").fill("2");
    await sunzi.getByLabel("第 3 組元數").fill("7");
    await compute("sunzi");
    await expect(answer("sunzi")).toContainText("x = 23 + 105n");
  });

  test("孫子工具按同餘式顯示並保留預設八組", async () => {
    const sunzi = tool("sunzi");
    await expect(sunzi.getByLabel("第 1 組餘數")).toHaveValue("60");
    await expect(sunzi.getByLabel("第 1 組元數")).toHaveValue("130");
    await expect(sunzi.getByLabel("第 8 組餘數")).toHaveValue("10");
    await expect(sunzi.getByLabel("第 8 組元數")).toHaveValue("20");
  });

  test("孫子方程組可增刪，且至少保留一組", async () => {
    const sunzi = tool("sunzi");
    await keepSunziRows(2);
    await expect(sunzi.getByLabel("第 1 組餘數")).toHaveValue("60");
    await expect(sunzi.getByLabel("第 2 組元數")).toHaveValue("120");

    await sunzi.getByRole("button", { name: "新增同餘式" }).click();
    await expect(sunzi.getByLabel("第 3 組餘數")).toHaveValue("");
    const remove = sunzi.getByRole("button", { name: "移除第 3 組" });
    await expect(remove.locator("svg")).toBeVisible();
    await expect(remove).not.toContainText("−");
    await remove.click();
    await sunzi.getByRole("button", { name: "移除第 2 組" }).click();
    await expect(
      sunzi.getByRole("button", { name: "移除第 1 組" })
    ).toBeDisabled();
  });

  test("孫子新增方程組後聚焦新行，刪除後聚焦相鄰行", async () => {
    const sunzi = tool("sunzi");
    await keepSunziRows(2);
    await sunzi.getByRole("button", { name: "新增同餘式" }).click();
    const thirdRemainder = sunzi.getByLabel("第 3 組餘數");
    await expect(thirdRemainder).toBeFocused();

    await sunzi.getByRole("button", { name: "移除第 3 組" }).click();
    await expect(sunzi.getByLabel("第 2 組餘數")).toBeFocused();
  });

  test("孫子計算接受負餘數並指出非正元數", async () => {
    const sunzi = tool("sunzi");
    await keepSunziRows(2);
    await sunzi.getByLabel("第 1 組餘數").fill("-1");
    await sunzi.getByLabel("第 1 組元數").fill("3");
    await sunzi.getByLabel("第 2 組餘數").fill("3");
    await sunzi.getByLabel("第 2 組元數").fill("5");
    await compute("sunzi");
    await expect(answer("sunzi")).toContainText("x = 8 + 15n");

    await sunzi.getByLabel("第 1 組元數").fill("0");
    await compute("sunzi");
    await expect(sunzi.getByRole("alert")).toContainText("第 1 組元數");

    await sunzi.getByLabel("第 1 組元數").fill("-3");
    await compute("sunzi");
    await expect(sunzi.getByRole("alert")).toContainText("第 1 組元數");
  });

  test("孫子定理接受有解的共因數元數", async () => {
    const sunzi = tool("sunzi");
    await keepSunziRows(2);
    await sunzi.getByLabel("第 1 組餘數").fill("2");
    await sunzi.getByLabel("第 1 組元數").fill("6");
    await sunzi.getByLabel("第 2 組餘數").fill("8");
    await sunzi.getByLabel("第 2 組元數").fill("9");
    await compute("sunzi");
    await expect(answer("sunzi")).toContainText("x = 8 + 18n");
  });

  test("孫子定理指出無解的共因數元數", async () => {
    const sunzi = tool("sunzi");
    await keepSunziRows(2);
    await sunzi.getByLabel("第 1 組餘數").fill("1");
    await sunzi.getByLabel("第 1 組元數").fill("6");
    await sunzi.getByLabel("第 2 組餘數").fill("2");
    await sunzi.getByLabel("第 2 組元數").fill("9");
    await compute("sunzi");
    await expect(sunzi.getByRole("alert")).toContainText("無解");
  });

  test("孫子方程組要求每組填寫餘數與元數", async () => {
    const sunzi = tool("sunzi");
    await keepSunziRows(2);
    await sunzi.getByLabel("第 2 組餘數").fill("");
    await compute("sunzi");
    await expect(sunzi.getByRole("alert")).toHaveText("請輸入第 2 組餘數。");
  });

  test("孫子批量貼上可匯入舊格式同餘式", async () => {
    const sunzi = tool("sunzi");
    const batchButton = sunzi.getByRole("button", { name: "批量貼上" });
    await expect(batchButton).toHaveAttribute("aria-expanded", "false");
    await expect(sunzi.getByLabel("批量輸入同餘式")).toHaveCount(0);
    await batchButton.click();
    await sunzi.getByLabel("批量輸入同餘式").fill("2,3;3,5;2,7");
    await sunzi.getByRole("button", { name: "匯入同餘式" }).click();
    await expect(sunzi.getByLabel("第 1 組餘數")).toHaveValue("2");
    await expect(sunzi.getByLabel("第 3 組元數")).toHaveValue("7");
    await expect(sunzi.getByLabel("第 4 組餘數")).toHaveCount(0);
    await compute("sunzi");
    await expect(answer("sunzi")).toContainText("x = 23 + 105n");
  });

  test("孫子批量貼上保留全形分隔符相容", async () => {
    const sunzi = await openSunziBatch();
    await sunzi.getByLabel("批量輸入同餘式").fill("2，3；3，5；2，7");
    await sunzi.getByRole("button", { name: "匯入同餘式" }).click();
    await compute("sunzi");
    await expect(answer("sunzi")).toContainText("x = 23 + 105n");
  });

  test("孫子批量貼上保留舊式空白分隔", async () => {
    const sunzi = await openSunziBatch();
    await sunzi.getByLabel("批量輸入同餘式").fill("2,3\t3,5");
    await sunzi.getByRole("button", { name: "匯入同餘式" }).click();
    await compute("sunzi");
    await expect(answer("sunzi")).toContainText("x = 8 + 15n");
  });

  test("孫子批量貼上可匯入試算表兩欄", async () => {
    const sunzi = await openSunziBatch();
    await sunzi.getByLabel("批量輸入同餘式").fill("2\t3\n3\t5");
    await sunzi.getByRole("button", { name: "匯入同餘式" }).click();
    await expect(sunzi.getByLabel("第 1 組元數")).toHaveValue("3");
    await expect(sunzi.getByLabel("第 2 組餘數")).toHaveValue("3");
    await expect(sunzi.getByLabel("第 3 組餘數")).toHaveCount(0);
    await compute("sunzi");
    await expect(answer("sunzi")).toContainText("x = 8 + 15n");
  });

  test("孫子批量貼上遇到空白行時保留原方程組", async () => {
    const sunzi = tool("sunzi");
    await sunzi.getByLabel("第 1 組餘數").fill("17");
    await openSunziBatch();
    await sunzi.getByLabel("批量輸入同餘式").fill("2\t3\n\n3\t5");
    await sunzi.getByRole("button", { name: "匯入同餘式" }).click();
    await expect(sunzi.getByRole("alert")).toContainText("第 2 行");
    await expect(sunzi.getByLabel("第 1 組餘數")).toHaveValue("17");
    await expect(sunzi.getByLabel("第 8 組餘數")).toHaveValue("10");

    await sunzi.getByLabel("批量輸入同餘式").fill("2,3;4");
    await sunzi.getByRole("button", { name: "匯入同餘式" }).click();
    await expect(sunzi.getByRole("alert")).toContainText("第 1 行");
    await expect(sunzi.getByLabel("第 1 組餘數")).toHaveValue("17");
    await expect(sunzi.getByLabel("第 8 組餘數")).toHaveValue("10");
  });

  test("孫子批量貼上超過上限時不截斷或替換", async () => {
    const sunzi = tool("sunzi");
    const input = Array.from(
      { length: 51 },
      (_, index) => `${index},${index + 1}`
    ).join(";");
    await openSunziBatch();
    await sunzi.getByLabel("批量輸入同餘式").fill(input);
    await sunzi.getByRole("button", { name: "匯入同餘式" }).click();
    await expect(sunzi.getByRole("alert")).toContainText("50");
    await expect(sunzi.getByLabel("第 1 組餘數")).toHaveValue("60");
    await expect(sunzi.getByLabel("第 8 組餘數")).toHaveValue("10");
  });

  test("孫子方程組有 50 組上限", async () => {
    const sunzi = tool("sunzi");
    for (let row = 8; row < 50; row++) {
      await sunzi.getByRole("button", { name: "新增同餘式" }).click();
    }
    await expect(sunzi.getByLabel("第 50 組餘數")).toBeVisible();
    await expect(
      sunzi.getByRole("button", { name: "新增同餘式" })
    ).toBeDisabled();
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
    // MathJax 由本站提供：外部请求全被屏蔽（fixtures.js），公式仍能排版
    await expect(tool("contFrac").locator("mjx-container")).toBeVisible();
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
    await expect(tool("fracLcm").locator(".fraction-bar")).toHaveCount(5);
    await compute("fracLcm");
    await expect(answer("fracLcm")).toContainText(
      "lcm(13/145,114/7,14/57,9/13,8/10) = 62244"
    );
  });

  test("右上角移除按鈕高亮對應分數，點擊只移除該組", async () => {
    const fractions = tool("fracLcm");
    const remove = fractions.getByRole("button", { name: "移除第 2 組分數" });
    const row = fractions.locator(".fraction-row").nth(1);
    const numerator = fractions.getByLabel("第 2 組分子");
    const field = await numerator.boundingBox();
    const button = await remove.boundingBox();
    expect(button.x).toBeGreaterThanOrEqual(field.x + field.width);
    expect(button.y).toBeLessThan(field.y + field.height / 2);
    const background = () =>
      row.evaluate((el) => getComputedStyle(el).backgroundColor);
    const idle = await background();
    await remove.hover();
    expect(await background()).not.toBe(idle);
    await remove.click();
    await expect(fractions.getByRole("textbox")).toHaveCount(8);
    await expect(fractions.getByLabel("第 1 組分子")).toHaveValue("13");
    await expect(numerator).toHaveValue("14");
    await expect(numerator).toBeFocused();
    await expect(fractions.getByLabel("第 2 組分母")).toHaveValue("57");
  });

  test("只剩一組分數時置中，不顯示移除按鈕或多餘的整數零", async () => {
    const fractions = tool("fracLcm");
    const remove = fractions.getByRole("button", { name: /移除第 .* 組分數/ });
    for (let count = 5; count > 1; count--) await remove.last().click();
    await expect(remove).toHaveCount(0);
    const list = await fractions.locator(".fraction-list").boundingBox();
    const row = await fractions.locator(".fraction-row").boundingBox();
    expect(row.x + row.width / 2).toBeCloseTo(list.x + list.width / 2, 0);
    await fractions.getByLabel("第 1 組分子").fill("3");
    await fractions.getByLabel("第 1 組分母").fill("4");
    await compute("fracLcm");
    await expect(answer("fracLcm")).toContainText("lcm(3/4) = 3 / 4");
  });

  test("新增分數行後聚焦新行", async () => {
    const fractions = tool("fracLcm");
    await fractions.getByRole("button", { name: "新增分數" }).click();
    await expect(fractions.getByLabel("第 6 組分子")).toBeFocused();
  });

  test("分數逐組編輯，批量匯入保留精度且不套用不完整資料", async () => {
    const fractions = tool("fracLcm");
    const first = fractions.getByLabel("第 1 組分子");
    const paste = fractions.getByLabel("批量輸入分數");
    const apply = fractions.getByRole("button", { name: "匯入分數" });
    await fractions.getByRole("button", { name: "批量貼上" }).click();
    for (const text of [
      "1,2;3",
      "1,,2",
      "1\t2\t3\n4",
      "1\t\t2",
      "1\t2\n\n3\t4",
      "7,0",
      "1,2;\n".repeat(51)
    ]) {
      await paste.fill(text);
      await apply.click();
      await expect(fractions.getByRole("alert")).toBeVisible();
      await expect(first).toHaveValue("13");
      await expect(fractions.getByRole("textbox")).toHaveCount(11);
    }
    await paste.fill("1,2;".repeat(50));
    await apply.click();
    const add = fractions.getByRole("button", { name: "新增分數" });
    await expect(add).toBeDisabled();
    await expect(fractions.getByLabel("第 50 組分母")).toHaveValue("2");
    await fractions.getByRole("button", { name: "批量貼上" }).click();
    await paste.fill("9007199254740993\t-1\n3\t1");
    await apply.click();
    await expect(paste).toHaveCount(0);
    await expect(first).toHaveValue("9007199254740993");
    await expect(fractions.getByLabel("第 1 組分母")).toHaveValue("-1");
    await compute("fracLcm");
    await expect(answer("fracLcm")).toContainText(" = 9007199254740993");
    await add.click();
    await expect(fractions.getByLabel("第 3 組分子")).toHaveValue("");
    await fractions.getByRole("button", { name: "移除第 3 組分數" }).click();
    await fractions.getByLabel("第 1 組分母").fill("0");
    await compute("fracLcm");
    await expect(fractions.getByRole("alert")).toHaveText("分母不能爲 0。");
    await expect(answer("fracLcm")).toHaveCount(0);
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
      const input =
        name === "sunzi"
          ? tool(name).getByLabel("第 1 組餘數")
          : name === "fracLcm"
            ? tool(name).getByLabel("第 1 組分子")
            : tool(name).getByRole("textbox");
      await input.fill("");
      await compute(name);
      await expect(tool(name).getByRole("alert")).toContainText("請輸入");
    }
    expect(problems.dialogs).toEqual([]);
  });

  test("非法输入与计算出错", async ({ problems }) => {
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
    await tool("sunzi").getByLabel("第 1 組餘數").fill("1.07");
    await compute("sunzi");
    await expect(tool("sunzi").getByRole("alert")).toHaveText(
      "第 1 組餘數須爲整數。"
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
