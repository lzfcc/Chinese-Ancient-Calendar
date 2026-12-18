// 慢网优化：评论区延迟载入、开始填写朔閏表时预先载入计算代码。
import { test, expect, openApp } from "./fixtures.js";

/** 记录页面与 worker 发出的请求（外部请求虽被屏蔽，仍会记录） */
const recordRequests = (page) => {
  const urls = [];
  page.on("request", (request) => urls.push(request.url()));
  return urls;
};

test.describe("评论区", () => {
  // 视口较矮：评论区（距页顶约 1070 px）在可见范围与预载距离（200 px）之外
  test.use({ viewport: { width: 1280, height: 600 } });

  test("页面打开时不载入评论脚本，滚到评论区附近才载入", async ({ page }) => {
    const urls = recordRequests(page);
    // 慢网下 load 可能早于 React 首屏提交，评论锚点曾短暂落在视口内。
    const session = await page.context().newCDPSession(page);
    await session.send("Network.enable");
    await session.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 300,
      downloadThroughput: 200000,
      uploadThroughput: 93750
    });
    await page.route(/\/assets\/(newm|intro)-[^/]+\.js$/, async (route) => {
      await page.waitForTimeout(800);
      await route.continue();
    });
    await openApp(page);
    await expect(page.getByLabel("起始年")).toBeVisible();
    await expect(page.locator(".home-intro")).toBeVisible();
    const hyvor = () => urls.filter((url) => url.includes("talk.hyvor.com"));
    expect.soft(hyvor()).toEqual([]);
    expect(urls.filter((url) => /\/assets\/(newm|intro)-/.test(url))).toEqual(
      []
    );
    await page.locator("#hyvor-talk-view").scrollIntoViewIfNeeded();
    await expect.poll(() => hyvor().length).toBe(1);
  });
});

const calendarChunk = (urls) =>
  urls.some((url) =>
    /\/assets\/calendar-[^/]+\.js$/.test(new URL(url).pathname)
  );

test("开始填写朔閏表时才预先载入古曆计算代码，不载入现代曆表数据", async ({
  page
}) => {
  const urls = recordRequests(page);
  await openApp(page);
  await page.locator("#panel-newm .help-toggle").click();
  await page.waitForTimeout(1000);
  expect(calendarChunk(urls)).toBe(false);
  await page.getByLabel("起始年").focus();
  await expect.poll(() => calendarChunk(urls), { timeout: 15000 }).toBe(true);
  const modern = urls.filter((url) =>
    /\/assets\/modern-[^/]+\.js$/.test(new URL(url).pathname)
  );
  expect(modern).toEqual([]);
});

test("省流量模式下不预先载入", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "connection", {
      value: { saveData: true },
      configurable: true
    });
  });
  const urls = recordRequests(page);
  await openApp(page);
  await page.getByLabel("起始年").focus();
  await page.waitForTimeout(2000);
  expect(calendarChunk(urls)).toBe(false);
});
