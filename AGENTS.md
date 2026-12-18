# AGENTS.md

本仓库正在进行渐进式重构。开始任何工作前，先读：

1. `docs/refactor-plan.md`：整体计划与重构红线（不变量）
2. `docs/refactor-progress.md`：当前进度、已定决策、环境备忘、已发现的问题
3. 改 `src/Cal` 前：`docs/cal-refactor-guide.md`（计算代码的重构方向、风险分级与规则）

## 目录

| 目录                 | 内容                                                                     |
| -------------------- | ------------------------------------------------------------------------ |
| `src/Cal`            | 旧计算代码（作者仍在修改；绞杀者模式下只读，逐模块迁到 `src/calc/core`） |
| `src/calc/core`      | 新的计算实现                                                             |
| `src/calc/engine`    | 按领域的门面与开关表 `registry.js`，界面与 worker 只从这里取计算函数     |
| `src/calc/format`    | 朔閏表、曆書的输出拼装（旧代码，原 `workers/main.mjs`）                  |
| `src/app/components` | 界面组件（含共用部件 `ui/`）                                             |
| `src/app/worker`     | 计算 worker 入口与调用通道                                               |
| `src/app/locales`    | 界面文字与工具说明（YAML）                                               |
| `src/app/styles`     | 样式，入口 `index.css`                                                   |
| `src/docs`           | 说明文档页（`docs.html`）的入口与 Markdown                               |

计算层（`src/calc`、`src/Cal`）不得引入界面、React 或使用 DOM；`src/app` 只能经 `src/calc/engine` 取计算代码（`tests/architecture.test.js` 检查）。

## 常用命令

| 命令                     | 作用                                             |
| ------------------------ | ------------------------------------------------ |
| `npm start`              | 本地开发服务器                                   |
| `npm test`               | 运行测试（vitest）                               |
| `npm run test:e2e`       | 构建后用 Edge 跑端到端测试（Playwright）         |
| `npm run lint`           | 检查新代码，失败即阻断                           |
| `npm run lint:legacy`    | 列出旧代码中可能的 bug（只报告）                 |
| `npm run typecheck`      | `src/calc/core` 的 JSDoc 类型检查（CI 暂不阻断） |
| `npm run build`          | 构建到 `dist/`                                   |
| `npm run format`         | 格式化新代码与 `docs/`                           |
| `npm run golden:update`  | 重新生成金标准快照（仅在有意接受输出变化时）     |
| `npm run bundle:report`  | 构建后查看包体积，首屏入口超过 300 KB 即失败     |
| `npm run review:summary` | 汇总作者在 `docs/author-review.md` 中的回复      |

迁移 `src/Cal` 的模块按 `docs/cal-refactor-guide.md`「迁移一个模块」两步进行：先逐位相同地迁移（`tests/diff/` 差分测试，`DIFF_RUNS=300000 npx vitest run tests/diff` 可深度运行），再另行提交修正。`VITE_ENGINE=legacy` 可让构建或测试整体退回旧实现。

计算层的输入错误抛 `CalcInputError`（错误码集中在 `src/calc/core/shared/errors.js`，入口校验函数在 `shared/input.js`）；新增错误码时在 `src/app/components/ui/calcErrors.js` 与两种语言的 `common.yaml` 中加文字。

精确运算一律用 fraction.js（辅助函数在 `src/calc/core/shared/fraction.js`，数论运算在 `shared/number-theory.js`），近似的无理运算用 decimal.js，现代天文用 number，见 `docs/cal-refactor-guide.md` 第三节 13。输入规模有上限（每个数至多 40 位，即 `shared/fraction.js` 的 `MAX_DIGITS`；列表项数、步数等由各模块导出）：计算层抛 `CalcInputError`，界面 `ui/checks.js` 经 `src/calc/engine/limits.js` 与各领域门面取同样的值，见指南第三节 12。

需要作者（kujihhoe）判断的问题写进 `docs/author-review.md`（繁体中文，每条附选项与"回覆："），作者在 GitHub 网页上打勾、回复后提交；用 `npm run review:summary` 汇总，再按结论修改，并把结论同步到 `docs/suspected-bugs.md`。

CI（`.github/workflows/ci.yml`）在每次推送和 PR 时运行 lint、测试、构建、包体积检查和端到端测试。

增删依赖前先读 `docs/refactor-progress.md` 的"环境备忘"（lockfile 必须保持淘宝源）。

## 必须遵守

- 不修改 `src/Cal` 的计算逻辑与运算顺序；任何改动都必须保证输出逐位一致。
- 界面（`src/app/components`）和 worker 入口只能从 `src/calc/engine/<领域>.js` 引入计算函数，不得直接引用 `src/Cal`（`tests/architecture.test.js` 会检查）。新增的界面功能如需新函数，先在对应领域门面中导出，并在 `tests/golden/cases.js` 中加用例。
- 发现疑似 bug 记入 `docs/suspected-bugs.md`，不在重构改动中顺手修；领域类问题须人工核对。
- `npm test` 中的金标准快照失败，说明输出变了。除非是有意的修复，否则是重构引入的回归，不要更新快照。
- `package-lock.json` 中的 registry 地址保持 `https://registry.npmmirror.com/`，不要提交其他地址。
- 每完成一步，在同一个提交里更新 `docs/refactor-progress.md`。
- 未经用户明确要求，不要 commit 或 push。

## 前端约定（阶段 6 起）

以 `src/app/components/Newm.jsx` 为样板改写其余 tab：

- 函数组件 + hooks；共用部件在 `src/app/components/ui/`：`Field`/`Checkbox`（带 label 的输入框）、`Status`（行内"計算中"与错误提示）、`useCompute`/`useComputeTool`（worker 调用、取消、错误回传）、`useTool`（同步计算）、`checks.js`（`useChecks()`：输入校验，传入已翻译的字段标签，不合法时抛 `InputError`，提示文字在 `src/app/locales/<语言>/common.yaml`）、`tables.jsx`（`ResultTable`/`GridTable` 结果表）、`validate.js`（判断函数与列表分隔符）、`i18n.jsx`。原作者的自定义标签（`<bc>`、`<n>`、`<v>`）在 JSX 中写成 `<span className="bc">` 等。
- 不用 `alert()`；错误就地显示（`Status`）。
- 传给计算函数的参数（同步调用与 worker 相同）：数值传输入框中的原文字，只校验、不转换（不用 `Number()`、`parseFloat`；界面补全或调整后写回输入框的值也算原文）；多组输入传数组，成对的写成 `[[a, b], …]`（如孙子定理的余数与元数、分数的分子与分母），不拼成文本，也不展平。解析与校验由计算层负责（`src/calc/core/shared/input.js` 的 `checkPairList` 等、`shared/fraction.js`）。旧实现的参数格式不同时，在 `src/calc/engine/legacy-adapters.js` 中转换，旧函数不改。尚未迁移的旧入口（古曆朔閏表、曆書）暂按旧参数类型传，随模块迁移改正。
- 耗时超过约 50 ms 的计算放进 worker：组件中用 `useComputeTool`（或 `useCompute`），`call("领域.函数名", ...参数)`，函数须从 `src/calc/engine/<领域>.js` 导出，参数与结果须可结构化克隆（`tests/workers/compute.test.js` 会检查）。轻量计算保持同步（`useTool`）。
- 界面文字（含表头、行名）放在 `src/app/locales/<语言>/<命名空间>.yaml` 的 `text` 段（写法见 `src/app/locales/README.md`；首尾有空格的值须加引号，以 `{` 等符号开头的值须加引号）。一个 tab 一个命名空间：tab 入口（如 `Equation/index.jsx`）用 `<TabText namespace="equation">` 声明一次；组件中写 `const i18n = useI18n();`，取文字用 `i18n.translate("键名", 插值)`，按「本 tab → `common`」查找。不要用单字母的 `t` 之类简写，不在组件中 import 文案文件。不在任何 tab 内的部分（`ui/` 共用部件在 tab 外时、App）只用 `common`。英文复数写成带 `one`、`other` 的子项，传 `count`。英文译法遵循 `docs/i18n-glossary.md`；只有计算结果保持中文。`tests/frontend/i18n.test.js` 检查两种语言的键与占位符一致、用到的键都在本 tab 或共用文案中、没有多余的键、tab 文案不与共用文案重名、说明键存在、首尾有空白的值加了引号。
- 工具说明：工具标题用 `ui/Help.jsx` 的 `<ToolHeading title={i18n.translate("…Title")} help="键名" />`（标题后「?」按钮，点击展开说明）；没有标题的页面用 `useHelp("键名", 工具名)`。说明在同一 YAML 文件的 `help` 段，每个工具一个键，值用 `|` 文字块：空行分段，「- 」开头的行为列表。内容含用途、输入、方法/公式、例、出处：公式取自计算代码，例子须实际运行验证，出处须可查；每条说明的依据记入 `docs/help-sources.md`，不确定处写入 `docs/author-review.md`。`tests/frontend/help.test.js` 检查工具标题都带说明。
- 不改样式：保留原有 class 名，样式按模块分在 `src/app/styles/`（`src/app/styles/index.css` 按原顺序引入，顺序即层叠顺序），新增样式只追加到 `src/app/styles/components.css`。
- 改写完成的文件加入 `lint-scope.js` 的 `MODERNIZED`，从此按严格规则检查（`npm run lint`）并在提交时自动格式化（提交钩子只格式化、从不阻止提交，作者不是程序员，不要把钩子改成会阻止提交的检查）；并在 `tests/e2e/` 写对应流程测试。

完整的开发指南将在重构阶段 8 补全。
