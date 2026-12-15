// 检查范围：已改写的文件必须真的被 `npm run lint` 检查到，旧代码仍被排除（suspected-bugs #24）。
import { describe, expect, it } from "vitest";
import { ESLint } from "eslint";

const eslint = new ESLint();

describe("lint 范围", () => {
  it.each([
    "src/workers/client.js",
    "src/workers/compute.js",
    "src/workers/compute.worker.js",
    "src/Frontend/ui/hooks.js"
  ])("%s 按新规则检查", async (file) => {
    expect(await eslint.isPathIgnored(file)).toBe(false);
    const [result] = await eslint.lintText("undeclaredName;\n", {
      filePath: file
    });
    expect(result.messages.map((m) => m.ruleId)).toContain("no-undef");
  });

  it.each(["src/workers/main.mjs", "src/Cal/time/jd2date.mjs"])(
    "%s 仍按旧代码处理，不被新规则检查",
    async (file) => {
      expect(await eslint.isPathIgnored(file)).toBe(true);
    }
  );
});
