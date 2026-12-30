// 金标准测试运行器。
// 平时：用引擎计算每个用例，与 __fixtures__/<group>.json.gz 中的快照逐位比较。
// GOLDEN_UPDATE=1 时：改为记录快照（经由 `npm run golden:update`，不要手动设置）。
import { afterAll, describe, expect, it } from "vitest";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { gunzipSync, gzipSync } from "node:zlib";
import { caseId, groups } from "./cases.js";
import { seededRandom } from "./random.js";
import { encode, firstDiff } from "./serialize.js";

const UPDATE = process.env.GOLDEN_UPDATE === "1";
// 见 scripts/golden-update.js：旧实现不得写入快照。
if (UPDATE && process.env.VITE_ENGINE === "legacy") {
  throw new Error("VITE_ENGINE=legacy 时不能重新生成金标准快照");
}

const fixtureUrl = (group) =>
  new URL(`./__fixtures__/${group}.json.gz`, import.meta.url);

const loadFixture = (group) => {
  const url = fixtureUrl(group);
  return existsSync(url)
    ? JSON.parse(gunzipSync(readFileSync(url)).toString("utf8"))
    : {};
};

const evaluate = (api, c) => {
  const fn = api[c.fn];
  if (typeof fn !== "function") throw new Error(`引擎没有导出函数 ${c.fn}`);
  const originalRandom = Math.random;
  if (c.seed !== undefined) Math.random = seededRandom(c.seed);
  try {
    return encode(fn(...structuredClone(c.args)));
  } catch (error) {
    // 抛错也是行为的一部分，记入快照
    return { $golden: "error", name: error?.name, message: error?.message };
  } finally {
    Math.random = originalRandom;
  }
};

const preview = (value) => {
  const text = JSON.stringify(value);
  return text.length > 300 ? `${text.slice(0, 300)}…` : text;
};

/**
 * 为一个用例组生成 vitest 测试。
 * @param {string} group cases.js 中 groups 的键
 * @param {Record<string, unknown>} api 引擎导出的函数表
 * @param {(expected: object, id: string) => void} [prepareExpected] 为旧引擎指定已知修正前的期望值
 */
export function runGolden(group, api, prepareExpected) {
  const cases = [...new Map(groups[group].map((c) => [caseId(c), c])).values()];
  const expected = UPDATE ? {} : loadFixture(group);
  const recorded = {};

  describe(`golden: ${group}`, () => {
    for (const c of cases) {
      const id = caseId(c);
      it(id, () => {
        const actual = evaluate(api, c);
        if (UPDATE) {
          recorded[id] = actual;
          return;
        }
        expect(
          id in expected,
          `缺少快照，运行 npm run golden:update -- ${group}`
        ).toBe(true);
        prepareExpected?.(expected[id], id);
        if (JSON.stringify(actual) !== JSON.stringify(expected[id])) {
          const d = firstDiff(expected[id], actual);
          expect.fail(
            `与快照不一致 @ ${d?.path}\n  快照: ${preview(d?.expected)}\n  实际: ${preview(d?.actual)}`
          );
        }
      });
    }

    if (UPDATE) {
      afterAll(() =>
        writeFileSync(fixtureUrl(group), gzipSync(JSON.stringify(recorded)))
      );
    } else {
      it("快照中没有已删除用例的残留", () => {
        const ids = new Set(cases.map(caseId));
        expect(Object.keys(expected).filter((id) => !ids.has(id))).toEqual([]);
      });
    }
  });
}
