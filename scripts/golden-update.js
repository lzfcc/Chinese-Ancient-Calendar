// 重新生成金标准快照：node scripts/golden-update.js [group ...]
// 只在"有意接受输出变化"时使用（如合入作者的算法修复、新增用例），并在提交说明中写明原因。
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const groups = process.argv.slice(2);
// 快照记录默认引擎（新实现）的输出。旧实现的结果可能早于已入快照的修正（如 R56），用它生成会悄悄撤销修正。
if (process.env.VITE_ENGINE === "legacy") {
  console.error("VITE_ENGINE=legacy 时不能重新生成金标准快照。");
  process.exit(1);
}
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
