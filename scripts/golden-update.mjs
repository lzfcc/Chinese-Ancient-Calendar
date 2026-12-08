// 重新生成金标准快照：node scripts/golden-update.mjs [group ...]
// 只在"有意接受输出变化"时使用（如合入作者的算法修复、新增用例），并在提交说明中写明原因。
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const groups = process.argv.slice(2);
const vitest = fileURLToPath(
  new URL("../node_modules/vitest/vitest.mjs", import.meta.url)
);
const targets = groups.length
  ? groups.map((g) => `tests/golden/${g}.test.js`)
  : ["tests/golden"];

const { status } = spawnSync(process.execPath, [vitest, "run", ...targets], {
  stdio: "inherit",
  env: { ...process.env, GOLDEN_UPDATE: "1" }
});
process.exit(status ?? 1);
