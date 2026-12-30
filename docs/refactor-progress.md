# 重构进度日志

> 与 `docs/refactor-plan.md` 配套。计划写"做什么"，本文件写"做到哪、为什么这样做、踩过什么坑"。
> **每完成一步都要更新本文件**（人或 Agent 皆同），并与代码改动放在同一个提交里。

## 当前状态

| 阶段                         | 状态                   | 备注                                                                                                                                   |
| ---------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 0 基线与卫生                 | 完成                   | 见下方"阶段 0 清单"                                                                                                                    |
| 1 金标准快照测试             | 完成                   | 见下方"阶段 1 记录"                                                                                                                    |
| 2 引擎门面与差分测试         | 完成                   | 见下方"阶段 2 记录"                                                                                                                    |
| 3 逐模块迁移 `src/calc/core` | 进行中                 | 目录分层、切换与差分设施、`time`、`equation`、`congruence`、`hexagram`、`modern`（含天文现代宿积度表、时差）已完成，见下方"阶段 3"各节 |
| 4 大数据表外置               | 未开始                 |                                                                                                                                        |
| 5 Worker 与主线程减负        | 完成                   | 见下方"阶段 5a 记录""阶段 5b–5d 记录"                                                                                                  |
| 6 UI 重构                    | 完成                   | 见下方"阶段 6 记录"                                                                                                                    |
| 7 CI 与 Netlify              | 完成（待首次推送验证） | 见下方"阶段 7 记录"                                                                                                                    |
| 8 文档                       | 未开始                 | `AGENTS.md` 已有最小入口                                                                                                               |

**下一步**：

前端独立推进[计算工具的可视化与自解释](./refactor-plan.md#6-计算工具的可视化与自解释试点中)。已完成日期结构化输入、方程自由区间与曲线、测晷观测点与拟合曲线、三角垛与四角垛小型图示及具体级数输出；芻童垛可旋转三维图、孙子定理动态成对行与批量贴上亦已完成。日月食时间轴、月亮位置三坐标天球和几何模型均数对比图已实现。

1. 作者在网页上填写 `docs/author-review.md` 的 R33–R38（工具说明核对）；用 `npm run review:summary` 汇总后按结论修改。R39–R52 已处理，见下方「作者审阅 R39–R50 的处理」。
2. 阶段 4：大数据表外置、按需加载（打开同餘、天文等 tab 时主线程约 1.3 s 的模块加载主要来自这些表）。数据表的生成方法已写入 `docs/third-party-sources.md` 第三节，DE 表用 DE440 还是 DE441、求根方法仍待作者确认。
3. 阶段 3：逐模块把 `src/Cal` 迁到 `src/calc/core`（金标准测试保证输出不变），按 `docs/cal-refactor-guide.md` 的顺序与规则进行。开工前的准备与起步模块见 `docs/refactor-plan.md` 阶段 3「开工前准备」：目录分层、切换与差分设施已完成。`time`、`equation` 已完成迁移与修正，`congruence` 已迁移并修正（全部精确运算、输入上限），这一批已提交 PR #18（`cal-migration` → `kujihhoe`，2026-12-16）。`hexagram`、`modern` 已逐位相同地迁移，依赖现代星历的天文现代宿积度表与时差随之迁移；下一步迁 `guqin`。前置的原地整理已完成第 1、4、5 步与第 3 步的一部分（见下方「`src/Cal` 审查与原地整理」）。
4. 阶段 8：开发指南（面向人与 Agent）。
5. R17（精度修正，需分批改计算并附前后对比）。第 2 项 fraction.js 升级 v5 已完成（2026-12-15）。
6. CSS 整理：按 `docs/refactor-plan.md` 阶段 6 的「6++ CSS 整理」依次做 A（纯清理）、B（经作者确认的缺陷）、C（可选）。
7. `docs/suspected-bugs.md` 第 50–56 条：工程问题，但修复要先定交互（如高纬度极昼时显示什么）。第 48、49 条已按 R44 处理。
8. `src/Cal` 代码规范（用户 2026-12-13 要求后续改，可与阶段 3 迁移合并做）：
   - **字符串字面量比较改为枚举或数据**：`luck.mjs` 等文件中大量用字符串判断（如曆名 `Name === "Dayan"` 409 处、琴律记号 `Type[i] === "zh"`、天体 `Planet === "Moon"`）。曆名可改用具名常量或参数表字段（见 `docs/cal-refactor-guide.md` 第六节第 2 条）；固定的记号集合定义为常量对象。
   - **magic number 具名化**：见 `docs/cal-refactor-guide.md` 第三节第 5 条与第四节第 6 步。历法参数挪进 `calendars.mjs`，单位换算与天文常数放进 `src/calc/core/constants.js`；同一个数在不同处含义可能不同，须逐处判断，不能全局替换。
   - 第六节「非程序员写法清单」中 `luck.mjs` 以外的 A–G 类（`guqin.mjs` 弦法的手工展开循环最集中）。

疑似问题统一记录在 `docs/suspected-bugs.md`。

精度标记沿用金色小印，但收小印面、细化边框、去掉按钮式底色，视觉上作为辅助标签。分数用上下分式，高精度小数用小数与细刻度；点击区域不随印面缩小，仍可点按或用键盘展开工具专属说明。

界面工程品质（样式约定、交互一致、可访问性、宽表格、按需加载外部依赖）的方向已写入 `docs/refactor-plan.md` 阶段 6 的"6+ 界面工程品质"，作为持续优化项，逐项小步推进。

## 已确定的决策

| 日期       | 决策                                                                                                                                                                                                                | 理由                                                                              |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| 2026-12-08 | 基线为 `origin/kujihhoe`，在 `refactor` 分支上工作；`main`（2021 快照）弃用                                                                                                                                         | `kujihhoe` 领先 `main` 563 个提交，是线上实际代码                                 |
| 2026-12-08 | 绞杀者模式：`src/Cal` 只读，新实现写在 `src/calc/core`，通过 `src/calc/engine` 切换                                                                                                                                 | 作者仍在持续修改 `src/Cal`，原地重构会不断冲突                                    |
| 2026-12-08 | 逻辑不变以金标准快照 + 差分测试保证，新旧输出逐位一致                                                                                                                                                               | 浮点运算顺序敏感，只有测试能裁判                                                  |
| 2026-12-08 | 不用 TypeScript；`src/calc/core` 公共接口用 JSDoc + checkJs                                                                                                                                                         | 作者非专业开发者，TS 过重；但需要基本类型约束                                     |
| 2026-12-08 | UI 后置：先只改 import 走门面，class→hooks 另立阶段                                                                                                                                                                 | 降低风险，核心先有测试保护                                                        |
| 2026-12-08 | 保留 Netlify，新增 GitHub Actions CI                                                                                                                                                                                | 现有托管可用，只缺自动检查                                                        |
| 2026-12-08 | 疑似 bug 记入 `docs/suspected-bugs.md`；工程类可直接修，领域类须人工核对                                                                                                                                            | 维持输出不变，但不放过问题                                                        |
| 2026-12-08 | lockfile 保持淘宝源 `registry.npmmirror.com`                                                                                                                                                                        | 作者在大陆网络环境，访问 npm 官方源不畅                                           |
| 2026-12-08 | commit 钩子：husky + lint-staged（prettier + eslint --fix），暂只覆盖新代码目录                                                                                                                                     | 避免对旧文件整文件重排版、与上游冲突                                              |
| 2026-12-08 | Worker：先做 tab 懒加载，再用通用 worker 迁移重计算（> 50 ms）                                                                                                                                                      | 见下方"实测数据"                                                                  |
| 2026-12-08 | `package.json` 设 `"type": "module"`，新代码一律 `.js`/`.jsx`；`src/Cal` 旧文件不改名                                                                                                                               | `.mjs` 源于 `src/Cal` 早期作为独立 Node 包运行；改名旧文件会与上游冲突            |
| 2026-12-08 | 引擎门面按领域拆分（`engine/calendar.js` 等 8 个），界面按领域引入；`engine/index.js` 仅供测试                                                                                                                      | 单一汇总入口会把无关模块拖进同一个包，妨碍按 tab 拆包                             |
| 2026-12-08 | 门面保留旧函数名，不改成 `calcNewm` 等新名                                                                                                                                                                          | 改名只增加改动面，且与"不改领域命名"一致                                          |
| 2026-12-08 | 界面用 `engine/params.js` 取参数与名称表，`engine/calendar.js` 仅供 worker                                                                                                                                          | 避免 worker 输出层进入首屏包（见阶段 5a 记录）                                    |
| 2026-12-09 | 先做阶段 6（前端），`src/Cal` 迁移（阶段 3）延后                                                                                                                                                                    | 用户可直接感受到改善，风险低于迁移计算代码                                        |
| 2026-12-09 | 前端按"先热修、再重构"推进：小提交修最严重的问题，之后做共用组件并逐个 tab 改为函数组件                                                                                                                             | 尽快见效，同时避免逐个打补丁                                                      |
| 2026-12-09 | 加入 Playwright 端到端测试（本地与 CI 都用 Edge），先对现状建基线                                                                                                                                                   | 界面重构没有金标准快照可依赖                                                      |
| 2026-12-09 | Google Analytics（已停用的 UA 编号）保持不动，仅登记为待办                                                                                                                                                          | 统计与隐私声明属于站点主人的决定                                                  |
| 2026-12-09 | `index.html` 暂保留 `lang="ko-KR"`（替代方案见 `frontend-audit.md` 附录，交作者决定，R18）；`.Deci64` 字体拼写错误不修（R22）                                                                                       | 二者都影响字形外观，属作者的审美决定                                              |
| 2026-12-11 | 按作者回复（R19）删除已失效的 Google Analytics，隐私声明改为「不使用流量统计」                                                                                                                                      | 作者决定                                                                          |
| 2026-12-11 | 按作者回复（R18 方案 1）改为 `lang="zh-Hant"`，`:root` 加 `font-language-override: "KOR"`；R22 修正 `.Deci64` 字体拼写                                                                                              | 作者决定；方案 1 的字形需作者在装有思源字体的电脑上确认                           |
| 2026-12-11 | MathJax 升级到 3.2.2，只在第一次显示连分数公式时载入（R21）                                                                                                                                                         | 作者决定；其他页面不再请求 MathJax                                                |
| 2026-12-09 | 作者审阅用仓库内文件 `docs/author-review.md`（作者在 GitHub 网页上编辑提交），`npm run review:summary` 汇总                                                                                                         | 作者非开发者，只需打勾与回复；用户选择此方式而非 Issue                            |
| 2026-12-09 | 明确的编程错误直接修（含让结果变正确的计算修复，更新快照并说明）；涉及历法判断的一律交作者                                                                                                                          | 用户授权；作者不写代码，只逐条回复                                                |
| 2026-12-09 | 工具说明用标题后「?」按钮点击展开（不用悬浮提示），内容须有代码或文献依据                                                                                                                                           | 手机不能悬停；说明含公式与例子；避免臆写史料                                      |
| 2026-12-09 | 一个 tab 一个命名空间，命名空间来自 context：tab 入口 `<TabText namespace="…">` 声明一次，组件 `const i18n = useI18n(); i18n.translate("键")`，说明 `help="键名"`；取代先前「`i18n.translate(命名空间, 键)`」的决定 | 每次调用写命名空间对小项目太重；不用单字母 `t` 之类像压缩后的写法                 |
| 2026-12-09 | 文字与说明统一为 YAML：每个命名空间、每种语言一个 `src/app/locales/<语言>/<命名空间>.yaml`（`text`、`help` 两段），删除全部 `messages.js`；先后试过 JSON + Markdown，后者写错标题会静默错乱、需排除在 Prettier 之外 | 一种格式、一个加载器；长说明用 `                                                  | ` 块自然书写，可写注释；写错多半直接解析失败；Prettier 可格式化 |
| 2026-12-08 | 新旧切换（registry、`VITE_ENGINE`）、差分测试、JSDoc 类型推迟到阶段 3 第一个模块迁移时加入                                                                                                                          | 目前没有任何 core 实现，提前写只会是无人使用的代码                                |
| 2026-12-15 | 每个模块分两步提交：先迁移（与旧实现逐位相同，差分测试证明），紧接着另开提交修正（校验、精度、已知问题），结果只在预期处变化并更新快照                                                                              | 结构变化与结果变化分开，才能各自验证；修正在迁移后立刻做，上下文最清楚            |
| 2026-12-15 | 输入校验两层都做：`src/calc` 的公开函数校验输入并抛出带错误码的错误；界面提前校验并显示翻译好的提示，把 calc 的错误码映射为提示文字                                                                                 | calc 还被 worker、测试与其他计算模块调用，不能假设调用方已校验                    |
| 2026-12-16 | 数值只用三种写法：精确用 fraction.js（含整数），近似（无理运算）用 decimal.js，现代天文用 number；计算代码不直接写 BigInt（只在 `shared/fraction.js` 内部）                                                         | 减少作者需要理解的数字系统；fraction.js 本身基于 BigInt，整数用它同样精确         |
| 2026-12-15 | 精度：古曆推步与时刻换算改用精确运算（整数、BigInt 或分数），去掉 `+1e-10` 一类的补丁；现代天文（VSOP、ELP、DE）保留双精度                                                                                          | 古曆本是日法下的整数与分数运算；现代天文的来源数据本身是浮点，换 Decimal 只会变慢 |
| 2026-12-18 | 界面传给计算函数的参数统一：数值传输入框原文字，成对输入用 `[[a, b], …]`，不拼文本、不展平；旧实现在 `engine/legacy-adapters.js` 中转换                                                                             | 界面改了输入方式而计算仍收旧格式，两边各自拼接、拆分易错；原文字能保住精度        |

## 阶段 0 清单

- [x] 从 `origin/kujihhoe` 建 `refactor` 分支（上游跟踪 `origin/kujihhoe`，便于合入作者提交）
- [x] 安装依赖、`vite build` 成功（16 s）
- [x] 计划与进度文档入库（`docs/`），`AGENTS.md` 最小入口
- [x] `package.json`：移除误加的 `node`、`npm` 依赖；移除未使用的 `@testing-library/jest-dom` 与 `src/app/components/setupTests.js`；
      移除 ESLint 9 下不再使用的 `eslint-plugin-import`、`eslint-plugin-jsx-a11y`、`eslint-plugin-prettier`、`prettier-eslint`
- [x] vitest 3：`npm test`（单次运行）、`npm run test:watch`、`npm run test:coverage`；配置在 `vite.config.js` 的 `test` 段
- [x] `tests/smoke.test.js`：验证旧核心的确定性（重复/穿插调用结果一致），是阶段 1 快照测试的前提
- [x] `engines.node >= 22.22.1`（lint-staged 17 的要求）；`.nvmrc` = 24（LTS）
- [x] `.gitignore`：删除 `package-lock.json` 一行（该文件实际已被跟踪）
- [x] ESLint 9 flat config：
  - `eslint.config.js`：新代码（`src/calc/core`、`src/calc/engine`、`tests`、`scripts`、根目录配置文件），`@eslint/js` recommended + react + react-hooks + `eslint-config-prettier`；`npm run lint`，失败即阻断
  - `eslint.legacy.config.js`：旧代码（`src/Cal`、`src/app/components`、`src/app/worker`），仅 recommended（bug 类）规则，忽略数据表与草稿文件；`npm run lint:legacy`，只报告
  - 风格完全交给 Prettier（沿用原 `.prettierrc`）；删除 `.eslintrc.json`
- [x] husky 9 + lint-staged 17：`.husky/pre-commit` 对暂存的新代码文件执行 `eslint --cache --fix` 与 `prettier --write`，
      md/json 只跑 prettier。已验证：格式问题自动修正；`no-undef` 等错误阻止提交
- [x] `npm run format`：手动格式化新代码目录与 `docs/`
- [x] README"开发者说明"：WebPack → Vite；安装步骤改为当前命令
- [x] `scripts/lockfile-registry.js`：非大陆网络下增删依赖的辅助脚本（见"环境备忘"）
- [x] 验证：`npm run lint`、`npm test`、`npm run build`（13.9 s）均通过

## 阶段 1 记录（2026-12-08）

结构：

| 文件                                  | 作用                                                                                    |
| ------------------------------------- | --------------------------------------------------------------------------------------- |
| `tests/golden/cases.js`               | 用例矩阵：函数名 + 参数，ID 自动生成                                                    |
| `tests/golden/serialize.js`           | 无损编码（NaN、±Infinity、-0、undefined、数组空位、Decimal 等类实例）与"第一处差异"定位 |
| `tests/golden/run.js`                 | 运行器：比对快照，或在 `GOLDEN_UPDATE=1` 时记录；抛错也作为行为记入快照                 |
| `tests/golden/<group>.test.js`        | 每组一个文件，vitest 并行运行                                                           |
| `tests/golden/__fixtures__/*.json.gz` | 快照，共 3.2 MB；gzip 输出确定，内容不变时重新生成不会产生 diff                         |
| `scripts/golden-update.js`            | `npm run golden:update [-- 组名 …]`                                                     |
| `src/calc/engine/legacy.js`           | 界面与 worker 用到的全部旧实现入口（阶段 2 门面的 legacy 一侧，快照通过它调用）         |

覆盖（647 个用例，约 12 s）：

- `newm`：86 部曆法 × 适用年代首/次/中/末年；13 部代表曆连续 10 年；16 个年份的自动模式；多曆多年；`.md` 导出
- `eph`：46 部曆書各一年；`.md` 导出
- `modern`：DE 朔望、现代曆表、VSOP/ELP 位置
- `astronomy`、`congruence`、`equation`、`time`、`hexagram`、`guqin`：各工具页默认输入，默认值缺失处补典型输入；筮法用固定种子替换 `Math.random`

已验证：快照比对通过；重新生成快照文件字节不变（确定性）；篡改一个字符后测试失败并指出路径 `$[0][1]` 及两侧内容。

规则：

- 只在**有意接受**输出变化时运行 `npm run golden:update`（合入作者算法修复、修复 `suspected-bugs.md` 中的问题、新增用例），提交说明写明原因。
- 用例参数取自界面实际传参方式（如 `split` 后的数组），而不是函数"应该"接收的形式。

发现：本阶段新增 `docs/suspected-bugs.md` 第 1–7 条，其中 5 条用户可见（`Yukuo` 曆崩溃、`.md` 导出标题错误、白道参数错位、`MeasureSols` 默认输入报错、琴律部分调式报错）。

## 阶段 2 记录（2026-12-08）

- `src/calc/engine/`：`calendar`、`modern`、`astronomy`、`congruence`、`equation`、`time`、`hexagram`、`guqin` 8 个领域门面，目前全部直接转发旧实现；`index.js` 汇总供测试。
- 76 个界面组件与 2 个 worker 入口改为从 `engine/<领域>.js` 引入（脚本机械改写，只动 import 行）。worker 入口用相对路径 `../engine/…`，因为 Vite 5 打包 worker 时不应用主配置的插件（路径别名无效）。
- 未改动：`src/calc/format/main.mjs`（它本身是旧实现的输出层）、`src/calc/format/print.mjs`（本地打印脚本）、3 个已下线的死代码组件。
- 金标准测试改为经由 `engine/index.js` 调用。
- `tests/architecture.test.js`：界面与 worker 入口不得直接引用 `src/Cal` 或 `workers/main.mjs`（已验证违规时会失败）。
- `"type": "module"`：`src/docs/build-markdown.js` 改为 `import` 写法（生成的 HTML 字节一致）；ESLint 配置与 `scripts/` 改为 `.js`。
- 验证：金标准 647 例全部通过；两个 worker 包的内容哈希与改动前相同（逐字节一致）；主包 2748.95 KB（改动前 2749.00 KB）。

## 阶段 5a 记录（2026-12-08）

- `src/app/components/App.jsx`：朔閏表（首屏）静态引入；其余 7 个 tab 用 `React.lazy` 在首次点开时下载并挂载，挂载后保持（原有"切换 tab 不丢数据"的行为不变），加载中显示"載入中……"。
- 新增 `src/calc/engine/params.js`（参数与名称表），`engine/calendar.js` 只保留 worker 输出层。
  原因：界面只需要名称表，但 `calendar.js` 同时转发 `workers/main.mjs`，会把整个输出层（含 mathjs 等）拖进首屏包；拆分前入口 804 KB，拆分后 156 KB。
- 结果：

  | 指标                    | 改动前                                    | 改动后                 |
  | ----------------------- | ----------------------------------------- | ---------------------- |
  | 首屏 JS 入口            | 2,749 KB（gzip 907 KB）                   | 156 KB                 |
  | 打开页面时创建的 worker | 4 个（含 2 个 6.9 MB 的 `worker_modern`） | 1 个 `worker_ancient`  |
  | worker 包内容           | —                                         | 哈希不变（逐字节一致） |

  改动前每种 worker 各 2 个，是因为朔閏表与曆書各建一个 `worker_ancient`、现代曆表与 DE 朔望各建一个 `worker_modern`，且所有 tab 在页面加载时即挂载。

- 验证：Edge 无头浏览器冒烟测试（朔閏表经 worker 计算授時 1281–1282；依次打开其余 7 个 tab 并点击各自第一个按钮）。
  改动前（阶段 2 提交）与改动后的构建行为一致：无 JS 错误；两处相同的弹窗报错来自计算函数本身（与懒加载无关）。
  冒烟中发现 `docs/suspected-bugs.md` 第 11 条。
- 冒烟脚本目前未入库（依赖 Playwright 与本机 Edge）；阶段 6 引入 Playwright 时再正式纳入。

## 阶段 7 记录（2026-12-08）

- `.github/workflows/ci.yml`：push 到 `main`/`refactor`/`kujihhoe` 及所有 PR 时运行：
  安装 → `npm run lint` → `npm test`（含金标准与架构测试）→ `npm run build` → 包体积报告与预算 → 旧代码报告（不阻断）。
  - `actions/checkout@v7`、`actions/setup-node@v7`（2026-12 的最新主版本），Node 版本取自 `.nvmrc`。
  - 安装前用 `scripts/lockfile-registry.js local https://registry.npmjs.org/` 把 lockfile 切到 npm 官方源，只改 CI 机器上的副本。
  - `HUSKY=0`：CI 不安装 git 钩子。
- `scripts/bundle-report.js`（`npm run bundle:report`）：列出各 JS 包大小与 gzip 大小，写入 Actions 作业摘要；首屏入口超过 300 KB 即失败。
- `netlify.toml`：构建命令 `npm run build`、发布目录 `dist`、`HUSKY=0`；`/assets/*` 设一年不可变缓存（文件名带内容哈希）。Node 版本由 Netlify 自动读取 `.nvmrc`。
- 本地验证：YAML/TOML 用解析器检查通过；lint、测试、构建、包体积脚本通过。
- 2026-12-09 补充验证：
  - 从 `git archive HEAD` 的干净目录按 `ci.yml` 步骤完整模拟（`HUSKY=0`、切换 registry、`npm ci`、lint、test、build、包体积），阻断步骤全部通过；`lint:legacy` 按设计报告 298 个旧问题、不阻断。
    本机无法访问 npm 官方源，模拟时改用微软代理；包内容由 lockfile 的 integrity 保证一致。
  - Linux 文件名区分大小写：检查了 489 个本地 import 的路径大小写，与磁盘一致（唯一未解析的是一行被注释掉的 import）。
  - 仍未覆盖：CI 用 Node 24（`.nvmrc`），本机为 Node 26；Linux 运行器本身。需推送后确认。

待确认（本地无法验证）：

- GitHub Actions 首次运行：需要推送后在 Actions 页面确认。
- Netlify：线上站点目前的构建方式（是否从 git 自动构建、从哪个分支、后台设置的构建命令与发布目录）未知。`netlify.toml` 会覆盖后台的构建命令与发布目录设置；合入部署分支前请在 Netlify 后台核对，并按需开启 Deploy Preview。
- Netlify 安装依赖时使用 lockfile 中的淘宝源地址。淘宝源可公开访问，但从海外构建机访问可能较慢；若构建失败，可在 Netlify 后台设置环境变量或调整安装命令。

未做的事与原因：

- **Dependabot**：它会用 npm 官方源地址改写 lockfile，违反"lockfile 保持淘宝源"的约定；依赖升级改为手动，用 `scripts/lockfile-registry.js` 处理。
- **上游同步工作流**：`ci.yml` 只存在于 `refactor` 分支，作者向 `kujihhoe` 推送时不会触发；合入作者提交到 `refactor` 后 CI 会自动运行金标准测试，效果相同。

## 阶段 5b–5d 记录（2026-12-09）

先实测再决定迁移范围：对全部金标准用例计时（Node 26），超过 50 ms 的只有穷举日法 1.7 s、窮舉演紀 2.2 s（原在主线程同步运行，页面冻结）和已在 worker 中的朔閏表、曆書、現代曆表输出（0.3–2.2 s）；其余约 70 个函数都在 25 ms 以内，保持同步（经 worker 反而多出序列化开销）。

- **5b 统一协议**：`src/app/worker/compute.js`（消息 `{id, fn: "领域.函数名", args}` → `{id, ok, result | error}`，白名单 = `src/calc/engine/<领域>.js` 的导出函数，领域模块按需 `import()`）、`compute.worker.js`（入口）、`client.js`（`createComputeClient`：按 id 对应请求、首次调用才建 worker、`cancel` 终止并重建、worker 崩溃时所有调用结束）。前端 hook：`useCompute`（替代原 `useWorker`）、`useComputeTool`（先同步校验，再 `await call(…)`）。原 `worker_ancient.mjs`、`worker_modern.mjs` 删除。
- **5c 迁移**：穷举日法、窮舉演紀、窮舉參數改在 worker 中运行；朔閏表、曆書、現代曆表改用统一协议（`.md` 导出的 Blob 改在主线程生成）。
- **5d 取消**：所有 worker 工具在"計算中"旁有"取消"，取消即终止 worker，loading 必定结束。
- 构建：worker 改为 ES 模块格式（领域模块可拆分、按需加载），并给 worker 构建配上路径别名插件（`src/Cal` 内部用 `Cal/…` 别名）。現代曆表的 worker 代码从 6.7 MB 单文件变为按领域拆分，只在用到时下载。
- 测试：`tests/workers/compute.test.js`（协议、白名单拒绝、并发、取消、崩溃；并扫描前端所有 `call("领域.函数名")`，检查都在白名单中，且其金标准结果经结构化克隆后不变）；e2e 验证窮舉演紀运行时主线程仍可响应、可取消、重算结果正确。

## 作者本地流程核对（2026-12-09）

要求：作者（非程序员）本地测试与上线的方式不变或只有很小变化。在全新克隆中按作者的步骤实测：

| 步骤         | `kujihhoe` 分支                   | `refactor` 分支                                             | 结论                |
| ------------ | --------------------------------- | ----------------------------------------------------------- | ------------------- |
| 安装         | `npm install`                     | 相同（多装测试、格式化工具；lockfile 仍为淘宝源）           | 不变                |
| 本地开发     | `npm start`                       | 相同；朔閏表与 worker 计算实测正常                          | 不变                |
| 构建 / 预览  | `npm run build` / `npm run serve` | 相同；产物仍在 `dist/`，多一个 `docs.html`                  | 不变                |
| Node 版本    | 未声明（依赖里写了 node ^25）     | 至少 22.22.1（`.nvmrc` 为 24）                              | 作者现用 25，无影响 |
| Netlify      | 后台设置                          | `netlify.toml` 写明 `npm run build` 与 `dist`，与原设置一致 | 不变                |
| `git commit` | 无钩子                            | 自动格式化新代码                                            | 见下                |

提交钩子原先会执行 ESLint 并在出错时阻止提交，lint-staged 还会把改动暂存进 stash（实测出现"改动消失"的情况），每次提交约 20 秒。已改为：只用 Prettier 格式化新代码与文档，不检查错误、不使用 stash、失败也照常提交（`--no-stash --allow-empty`，失败时只打印提示）；文件清单移到无依赖的 `lint-scope.js`，钩子直接调用 `lint-staged` 而非 `npx`。实测只改 `src/Cal` 的提交约 5 秒（Windows，其中 git 本身约 1 秒），改前端文件时格式被自动整理，含语法错误也能提交。代码检查仍由 `npm run lint` 与 CI 负责。

## 阶段 6 记录

### 审查（2026-12-09）

首页用 Edge 实测，其余 tab 按组做代码审查，共约 140 条，整理在 `docs/frontend-audit.md`。大部分属于 7 类共性问题（只用弹窗报错、不校验输入、无加载状态、`setState` 误用、缺 label、表格结构错误、死代码），这是后续重构的主要对象。新发现的领域问题记为 `suspected-bugs.md` 第 12 条。

### 热修（2026-12-09）

| 审查编号 | 修改                                                                                                                        |
| -------- | --------------------------------------------------------------------------------------------------------------------------- |
| N1–N3    | `Newm.jsx`：只发送 worker 需要的字段，不再用 `...this.state` 覆盖已算好的年份；两框都空时直接按今年计算；年份统一存为字符串 |
| M2、M8   | `Modern/Newm_DE.jsx`、`Modern/Eph.jsx`：同上                                                                                |
| M1、M10  | `Modern/Eph.jsx`：宿度體系回调改写 `MansSystem`，下拉框显示当前值                                                           |
| C1       | `utils/index.js`：`convertLatex` 复制后再反转；`tests/frontend/utils.test.js` 防回归                                        |
| A1       | 新增 `TabErrorBoundary.jsx`：tab 代码下载失败时显示"重新載入"，不再整页白屏                                                 |
| A7       | 新增 `PrecisionBadge.jsx`：`.64`、`n/d` 标记悬停显示说明，可键盘聚焦；30 个文件改用该组件                                   |

验证：生产构建 + Edge。只填起始年、只填终止年、两框都空、起止颠倒均首次点击即出结果；宿度體系改为"崇禎曆書"后年曆宿度随之变化；拦截懒加载代码后显示错误提示且 tab 栏仍在；悬停标记显示说明。金标准 647 例不受影响（只改界面）。

### 精度标记核查（2026-12-09）

逐个核查带 `.64`/`n/d` 标记的 30 个工具，结论与逐项结果见 `docs/precision-audit.md`：只有 4 个全程名副其实，多数为部分精确（约 14–17 位可信），fraction.js v4 分母较大时会悄悄溢出。新增 suspected-bugs 第 13–20 条。`PrecisionBadge` 目前的提示文字对多数工具言过其实，待决定是否按 precision-audit 的建议逐个改写。

### 编程错误批量修复与作者审阅（2026-12-09）

- 修复 4 处计算代码（`.md` 导出标题、`MeasureSols`、`Sn3`、`Interpolate2`）与约 15 处界面问题，详见 `docs/frontend-audit.md` 处理进度与 `docs/suspected-bugs.md`。快照只在预期用例上变化，新增 2 个用例锁定修复。
- 新增 `docs/author-review.md`：22 条需要作者判断的问题（R01–R22）+ 已修问题清单（F01–F16）供过目；`scripts/review-summary.js` 汇总回复。
- **待办**：`refactor` 分支需由用户用个人账号推送到 GitHub，作者才能在网页上编辑该文件。

### 共用组件、语言切换与朔閏表样板（2026-12-09）

- `src/app/components/ui/`：`Field`/`Checkbox`、`Status`、`useWorker`（一次只跑一个请求；取消即终止并重建 worker；worker 回传 `{error}` 时抛出）、`useTool`、`validate.js`、`i18n.jsx`（繁/EN 切换，存 `localStorage`，切到英文时 `html lang="en"`，切回恢复 `ko-KR`）。
- `App.jsx` 改为函数组件：tab 栏补 `role="tab"`、方向键/Home/End 切换；右上角语言切换。
- `Newm.jsx` 按新规范重写，作为其余 tab 的样板；表格嵌套改为合法的 `<tbody>` 结构。与改写前构建逐像素对比：两张结果表完全相同，表单区仅按钮过渡动画有 ≤1 的色差。
- Playwright 入库：`tests/e2e/`（朔閏表 9 个流程 + 全部 tab 冒烟 + 键盘切换），CI 在构建后运行，失败时上传 trace。
- ESLint：已改写的前端文件列在 `MODERNIZED`，按严格规则检查；`react/prop-types` 关闭（props 用 JSDoc 记录）。`lint-staged.config.js` 按同一清单决定格式化哪些文件，不再整文件重排旧代码。

### 页面框架（2026-12-09）

用户决定：样式（颜色、字体、图片）保持作者原样，只调整排版与信息架构。

- 首页只留：标题 → 工具 → 简短简介（`Intro.jsx`，随语言切换）→ 评论区 → 页脚。原首页约 3800 行长文（简介、网站推荐、殘曆復原、Todo、Known Issues、各模块说明与可靠性验证）整体搬到 `docs.html`（只有中文），加目录与锚点；内容逐行未改，只去掉了写死的版本号。首页 HTML 从约 127 KB 降到 3 KB。
- 版本号改在页脚显示，构建时取自 `package.json`。页脚与统计代码放在 `src/app/partials/`，两个页面共用（`vite.config.js` 中的 `htmlPartials` 插件）。
- 语言切换移到页面右上角（不再与功能 tab 混在一起）。

### 其余 tab 改写与全站双语（2026-12-09）

由 6 个子 Agent 并行完成（各用独立端口、Vite 缓存目录，只改各自目录），再统一合并验证：

- 時間、琴律、同餘、招差、天文、曆書、現代曆表全部改为函数组件，去掉约 90 处 `alert()`，输入校验与计算错误就地显示；所有输入有 label；表格结构与 key 修正。
- 全站双语：各 tab 的分组标题、标签、按钮、说明、表头与行名都在 `messages.js` 中；只有计算结果保持中文。作者有趣味的按钮名中文原样保留，英文统一用 Compute / Convert / Solve 等平实动词。封面标题英文为 LiCang。
- 每个 tab 改写前先用旧代码录下代表性输入的结果文字作基线，改写后逐条对比：全部一致（各 Agent 共比对约 170 条）。有意的差异只有：错误改为就地提示、清空旧结果、更严格的输入校验（如 `1281x` 不再当作 1281）。
- `worker_modern` 补上错误回传。
- 新术语已并入 `docs/i18n-glossary.md`。无人引用的旧文件（Deg2Mans、Mans2Deg、Polyfit）列在 `eslint.config.js` 的 `DEAD_FRONTEND`，暂不改写。
- 验证：严格 lint 0 错误，单元测试 661、e2e 75 全部通过。
- 改写中发现的领域问题（已加入 `docs/author-review.md` R23–R31，或并入原有条目 R03、R09–R12、R15）：IndetermEqua1 说明写 `ax - by = c` 实为 `ax + by = c`；`MeasureSols` 在 l1 = l3 时报错；日食、月食结果表头疑似照抄 AcrV（近地點入轉/遠地點入轉）；律制 15/16/17/19 与「新法密率」仍出错（R09、R10）；`Jd2DatePrint` 负儒略日显示「星期undefined」；`date2Jd` 把 1582 年 10 月 5–14 日按格里历处理；`GcdLcmGroup(["0","0"])` 得 NaN；DE 年份上限与说明不一致；曆書图例颜色重复。

### 界面文字的翻译机制（2026-12-09）

原先的 `useT(messages)` 过于简陋：拼错键时页面直接显示键名、英文漏翻时悄悄回退中文、无复数、命名含糊。用户在"引入 i18next"与"保留自写实现但补扎实"之间选了后者（只有两种语言、文案全是静态，且文案文件已随 tab 懒加载）：

- `ui/translate.js`（不依赖 React）：`defineMessages(命名空间, 文案)`；`createTranslator` 按顺序查多个文案包，当前语言缺失时回退繁体中文，复数按 `Intl.PluralRules` 取 `{ one, other … }`，缺键或缺插值变量时报告。
- `ui/i18n.jsx`：`useTranslation(...文案包)` 返回 `{ t, lang }`，翻译函数按"语言 + 命名空间"缓存，引用稳定；开发环境缺键时控制台报错。
- `tests/frontend/i18n.test.js`：两种语言键一一对应、占位符一致、代码中用到的键都存在、没有用不到的键；另有翻译函数的单元测试。首次运行就查出 3 个无用键，已删除。

### 共用校验与表格、自定义标签、样式拆分（2026-12-09，阶段 6 收尾）

- 并行改写时各 tab 各写了一套校验与结果表格（`Time/shared.jsx`、`Equation/inputs.js`、`Astronomy/common.jsx`、`Congruence/shared.js`、`Guqin/common.jsx` 的一部分），统一为 `ui/checks.js`（`useChecks`：required、number、integer、positive、digits、chosen、list 等，调用方传已翻译的字段名）与 `ui/tables.jsx`（`ResultTable`、`GridTable`，渲染的 HTML 与原来逐字节相同）。各 tab 的列表分隔符写法不同，为保证计算输入不变，在 `ui/validate.js` 中分别命名保留，没有合并。
- 作者自定义的 HTML 标签 `<bc>`、`<n>`、`<v>` 在 React 组件中改为 `<span className=…>`，样式追加到 `src/app/styles/components.css`；控制台不再有 React 未知标签警告。`docs.html` 仍用原标签，原样式未动。
- `src/app/styles/index.css` 按模块拆为 `src/app/styles/*.css`，按原顺序引入，构建出的 CSS 与拆分前逐字节相同。
- 改动前后在两种语言下对 70 个工具分别用默认、空、非法输入比对：结果文字与 HTML 全部相同；错误提示统一了措辞（如英文 "X is required."），属有意变更。
- 改写中新发现的问题已加入 `docs/author-review.md`（R23–R31）；两个明确的编程错误已修复（`suspected-bugs` #21 `MeasureSols` 二分方向、#22 负儒略日星期）。
- 验证：严格 lint 0 错误；单元测试 738、e2e 75 全部通过。

### 工具说明与按 tab 取文案（2026-12-09）

- 每个工具标题后加「?」按钮（`ui/Help.jsx` 的 `ToolHeading`、`useHelp`），点击在标题下方展开说明、再点收起；按钮可读名称统一为「說明」，用 `aria-describedby` 关联所属标题，悬停提示「××說明」；收起时不渲染说明内容。共 65 条说明，中英两种语言。
- 说明由 5 个子 Agent 按 tab 并行撰写，朔閏表、曆書、現代曆表与隙積術样板由协调者撰写。公式取自计算代码，例子实际运行引擎验证，出处只写查得到的。
- **说明尚未经人工核对。**每条的依据（计算代码、沿用本仓库原有文字、外部来源及其支持的陈述、由代码推导的陈述、例子、存疑）逐条记在 `docs/help-sources.md`，供开发者与作者勾选核对；作者自己的代码与文档也可能有误，存疑处如实记录。
- 撰写中发现的代码疑点记入 `docs/suspected-bugs.md` 第 27–38 条（未修改代码），需作者判断的内容记入 `docs/author-review.md` R33–R38。
- 取文字改为按 tab 的 context（见"已确定的决策"）：tab 入口 `<TabText namespace="…">`，组件 `useI18n()` 与 `i18n.translate("键")`，说明 `help="键名"`。全部 `messages.js` 改为 `src/app/locales/<语言>/<命名空间>.yaml`（`text` 为界面文字，`help` 为说明，原文件中的注释写回 YAML），构建时由 `vite.config.js` 的 `yamlModules` 转成 JS（新增开发依赖 `yaml`，lockfile 保持淘宝源）；迁移时逐键比对，150 项（20 份文字、130 条说明）与原文逐字一致。注意：首尾的全角空格、不换行空格用于排版，Prettier 会删掉未加引号的行尾空白，故这类值一律用双引号与 `\u3000` 等转义写出，测试会检查。各 tab 的文字随 tab 懒加载（`TabText` 加载期间由外层 Suspense 显示「載入中」）。
- i18n 测试直接读取 `src/app/locales`：两种语言的文件、键、说明小节一一对应，占位符一致，用到的键与说明都存在，无用不到的键，tab 的键不与 `common` 重名，`TabText` 的命名空间与目录一致。
- 测试：`tests/frontend/help.test.js`（工具标题都带说明、说明文字格式）、`tests/e2e/help.spec.js`（每个 tab 的说明逐个展开收起、键盘操作、切换语言）。

### 阶段 6 之后的遗留项

- 2026-12-09 收尾代码审查：对比 `origin/kujihhoe`（`b0d15b8`）与 `refactor`（`8ce78f8`），确认 4 项 P2 工程问题：worker 同步失败后加载状态不结束、新 worker 被 lint 忽略、琴律拒绝原有合法小数、已计算表头不随语言切换更新。已写入 `docs/suspected-bugs.md` 第 23–26 条，附复现、影响、原因、修复建议与验收条件；尚未修改源码或加入对应自动化用例。
- 审查验证：738 项单元／金标准测试、75 项 Edge 端到端测试、构建及包体积检查通过；lint 命令通过，但存在第 24 条的覆盖盲区。补充检查通过 ESLint API、worker 故障模拟与 Edge 生产构建复现了上述问题。
- 依赖作者结论的项：`docs/author-review.md` 中 R01–R31，作者回复后用 `npm run review:summary` 汇总再改

注意：开发服务器（`npm start`）的文件监听在本机偶尔漏掉连续写入，导致浏览器运行旧代码。验证改动时以 `npm run build` + `npm run serve` 为准。

## 实测数据（2026-12-08，Node 26.13，Windows）

构建产物：

| 文件              | 大小                   |
| ----------------- | ---------------------- |
| 主包 `index-*.js` | 2.75 MB（gzip 909 KB） |
| `worker_modern`   | 6.9 MB                 |
| `worker_ancient`  | 349 KB                 |

主线程同步调用耗时（UI 默认输入）：

| 函数                                                            | 耗时    |
| --------------------------------------------------------------- | ------- |
| `ExhauDenom`                                                    | 1495 ms |
| `ExhauOrigin`                                                   | 2179 ms |
| 导入同余 + 天文 bind 模块                                       | 1303 ms |
| `bindPos_vsop_Print`                                            | 18 ms   |
| `ExhauConst`、`OriginModulo2`、`bindTcorr`、`bindMansAccumList` | < 10 ms |

全站仅 4 个组件使用 worker（朔閏表、曆書、現代曆表、DE 朔望），约 65 个组件在主线程同步计算；8 个 tab 无懒加载。

ESLint 基线：现有 `npm run lint`（ESLint 8，`eslint .`）**实际未检查任何源码**。ESLint 8 无 `--ext` 时只检查 `.js`，
而源码全是 `.mjs`/`.jsx`；被检查的只有 7 个小 `.js` 文件和 `dist/` 中约 10 MB 的构建产物（因此极慢）。

新配置下 `npm run lint:legacy` 基线（159 个文件，5 s）：

| 规则                       | 数量 | 说明                                                                              |
| -------------------------- | ---- | --------------------------------------------------------------------------------- |
| `no-unused-vars`           | 160  | 警告；未使用的变量/导入，阶段 3 迁移时顺带清理                                    |
| `no-loss-of-precision`     | 79   | 数字字面量位数超过双精度，解析时被截断（62 处在 `calendars.mjs`）。见"发现的问题" |
| `no-irregular-whitespace`  | 36   | 代码/注释中的全角空格等                                                           |
| `no-empty`                 | 21   | 空代码块                                                                          |
| `no-useless-escape`        | 2    |                                                                                   |
| `no-undef`、`no-dupe-keys` | 0    | 没有未声明变量与重复键                                                            |

## 环境备忘

### 在无法访问淘宝源的网络中安装依赖（如公司网络）

lockfile 中的地址必须保持 `https://registry.npmmirror.com/`，integrity 必须是 sha512。用 `scripts/lockfile-registry.js`：

```shell
REG=https://packagefeedproxy.microsoft.io/npm/   # 本机可用的 registry，以 / 结尾
node scripts/lockfile-registry.js local  $REG   # 淘宝源 → 本机 registry
npm ci                                           # 或 npm install <pkg> / npm uninstall <pkg>
node scripts/lockfile-registry.js mirror $REG   # 还原；提交前必须执行
```

`mirror` 会处理两个坑（2026-12-08 实际遇到）：

- 微软代理会把新包解析到其后端 Azure Artifacts 地址（`ms-feed-*.pkgs.visualstudio.com/.../npm/registry/...`），脚本会改写为淘宝源地址；
- 该后端只返回 **sha1** integrity，脚本会下载 tarball，先用 sha1 校验，再算出 sha512 替换。

脚本最后会检查：仍有非淘宝源地址或 sha1 即报错。

### 其他

- 跨盘移动目录不要用 PowerShell `Move-Item`，会静默丢文件；用 `robocopy /E`。
- `npm` 11 会提示部分包的安装脚本未运行（如 `esbuild`），不影响使用。

## 作者审阅处理记录（2026-12-11）

作者在 `d05f015` 回复了 R01–R31。处理结果：

- 改计算（`src/Cal`，金标准已更新，原有用例输出不变）：R01、R02、R05、R07、R12、R23；R15 删除 `PrintEph`。领域结论同步到 `docs/suspected-bugs.md`。
- 只改界面：R04、R08、R09、R10、R11、R13、R25、R28、R29、R31；R16 每个精度标记改为按工具的说明（`PrecisionBadge` 的 `note`，文字在各 tab 文案中；说明只作 `title`，不作 `aria-label`，否则会与同名输入框的标签冲突）。
- 站点：R14 删除死代码组件；R18、R19、R21、R22 见上方决策表。
- 不改：R03、R06、R20、R24、R26、R27、R30（作者确认现状无误）。
- 未做：R17（精度修正）。作者同意分批修改并附前后对比，留作下一步。
- 新增共用部件：`useTuningSelection`（琴律弦法与律制联动）、`AvailableTemps`（引擎门面）、`check.atMost`、`check.list` 的 `integer` 选项。
- 验证：824 项单元／金标准测试、79 项 Edge 端到端测试、lint、构建与包体积检查通过。

## `src/Cal` 审查与原地整理（2026-12-13，阶段 3 前置）

- **审查**：按 astronomy、newmoon+ephemeris、parameter、time+equation+congruence、modern+guqin+hexagram 五组分别审查，问题均实际运行复现。领域疑点写入 `docs/author-review.md` R39–R49，工程问题写入 `docs/suspected-bugs.md` 第 39–56 条。
- **直接修复**（每条附金标准锁定用例）：第 23–26、28、29、33 条，第 36 条的提示文字，以及新发现的第 39–42、44–47 条。`jd2Date` 改按整数儒略日推算（第 39 条），用 `date2Jd` 往返在 -10000 至 10000 年验证全部一致。
- **试修后撤回**：九道黄白差的两处恒真判断（第 43 条）。修改会使 26 个用例的曆法输出变化，交作者判断（R39）。
- **原地整理**（逐类进行，金标准全部不变）：
  1. 用 `CalendarType` 替换 `Type === 数字`：脚本 `scripts/cal-calendar-type.js`，可重复执行，跳过注释与筮法的 `Type`。
  2. `prefer-const`：脚本 `scripts/cal-lint-fix.js`（原 `cal-prefer-const.js`，后扩充了几条只动单个词的规则，见 `docs/cal-refactor-guide.md` 第六节），不重排版。
  3. 删除未使用的 import 与界面已下线的 `bindDeg2Mans`、`bindMans2Deg`、`equation/polyfit.mjs`。其余未调用的函数多为作者的研究工具，是否删除见 R48；注释掉的代码未动（用户决定）。
  4. 给移植代码补来源与许可注释（`vsop.mjs`、`elp2000.mjs`、`precession.mjs`、`nutation.mjs`、`delta-t.mjs`、`jd2date.mjs`）。GPL-3.0 来源与本仓库 MPL-2.0 的兼容问题见 R47；数据表的生成方法待作者补充，数据表文件头暂未加注释。
- **合并上游的注意事项**：第 1、2 步改动行多。冲突时先取作者的版本，再重跑对应脚本。
- **工具修正**：`eslint.config.js` 的忽略顺序（第 24 条，`tests/lint-scope.test.js` 锁定）；`eslint.legacy.config.js`、`lint-staged.config.js` 中残留的 `DEAD_FRONTEND` 引用。
- **移植代码对照**（同日稍后）：下载原始代码（Julian.js、DeltaT、vondrak、python-novas、orbits.js 与 IMCCE 官方数据），逐行与全量系数表比对并实际运行比较。移植本身均正确；发现的差异记为第 57–62 条，需作者决定的写入 R45（补充验证与第 3 处）、R50。比对脚本留在会话目录，未入仓库。所有移植代码与外部数据的来源、许可、对照版本汇总到新文档 `docs/third-party-sources.md`（README 有链接）；`nutation_list1.mjs` 文件头更正为 NOVAS 来源，`mans.mjs` 补上 starCharts 的许可说明（仅注释）。
- **已验证**：上一条「待验证」中的四项命令已在提交 `53080d0` 前全部通过（840 项单元／金标准、81 项端到端）。
- **深层问题盘点与第二轮整理**（同日）：量化了超长函数、参数过多、历法特例分支、借表重复等问题，结论与改法见 `docs/cal-refactor-guide.md` 第六节。本轮只做不改结果的部分：`scripts/cal-lint-fix.js` 扩充规则；逗号连写的赋值拆开；`acrv.mjs` 中三份借表列表合并为一张表（新旧逐一比较 18.8 万组输入完全相同）；新增 `tests/core/calendar-names.test.js` 检查历名拼写。金标准全部不变。随后按「非程序员写法」扫描（`docs/cal-refactor-guide.md` 第六节清单 A–I），先改 `luck.mjs`：if-else 查表链改为数组表、`% N.1` 改为 `cycle()`、`tmp` 类变量改名，新旧实现穷举比较 147 万组输入完全相同。

## 作者审阅 R39–R50 的处理（2026-12-14）

作者在 `a3dd4d5` 回复了 R39–R50，并直接改了 R49-12（`eclipse.mjs`）。逐条结论与验证数据见 `docs/suspected-bugs.md` 同日记录，要点：

- **改计算**（`src/Cal`，金标准快照只有这些有意修正的用例变化）：R39、R40、R41、R42、R43、R45、R46；R49 第 1、2、3、6、8、9、13、14、15、16 条；R50 第 1–4 条。
- **不显示缺参数的部分**（R44）：没有月离表的历不显示定閏餘，食分为 NaN 的日月食不输出。
- **界面**：统天历下限 −1200 由参数 `YearMin` 给出，朔閏表、曆書据此拒绝（文案 `calendarYearMin`）；日期 ⇒ 儒略日不再拒绝 1582-10-05 至 14，改为加 10 天并注明（R50-3，新增端到端测试）。
- **R50-4 ELP2000 改用官方 82B 参数**：对照上一轮会话留下的、按官方 Fortran `elp82b_2` 逐行写成的参考实现，同样截断时 JD 0–5,000,000 最大差 0.14 m。算法说明写在 `elp2000.mjs` 开头。
- **文档**：数据表生成方法写入 `docs/third-party-sources.md` 第三节（R47）；工具说明（章蔀元、辰刻、夜籌、日期 ⇒ 儒略日、高次方程）与 `docs/help-sources.md` 同步。
- **新问题**：R51（大衍月纬少象上爻的末率）、R52（Type 8 的进朔线），作者已在 `ea0a2e1` 回复并于 2026-12-15 处理：R51 上爻按「上爻無末率」求末率，R52 符天、至道甲乙、乾興、景祐太乙不进朔（详见 `docs/suspected-bugs.md`）；`term1_de44_list.mjs` 开头 5 年数据错放（#63，界面碰不到）。
- **不改**：R47（许可）、R48（未调用函数）维持现状；R49 第 4、5、7、11 条。
- **验证**：849 项单元／金标准测试、83 项 Edge 端到端测试、lint、构建与包体积检查通过。金标准变化逐组按字段核对（如朔閏表 206 个用例的变化只出现在宿度、交食、定閏餘与欽天、劉孝孫两曆），均可归到上述各条。

## 阶段 3：目录分层（2026-12-15）

按 `docs/refactor-plan.md` 阶段 3「开工前准备」第 6 条，在迁移第一个模块之前把 `src/` 分为计算层与界面层，只移动文件、改路径，不改任何计算：

| 原位置                                      | 新位置                                         |
| ------------------------------------------- | ---------------------------------------------- |
| `src/core`、`src/engine`                    | `src/calc/core`、`src/calc/engine`             |
| `src/workers/main.mjs`、`print.mjs`         | `src/calc/format/`                             |
| `src/workers/client.js`、`compute*.js`      | `src/app/worker/`                              |
| `src/Frontend`                              | `src/app/components`                           |
| `src/locales`、`src/styles`、`src/partials` | `src/app/` 下同名目录                          |
| `src/index.jsx`、`src/index.css`            | `src/app/main.jsx`、`src/app/styles/index.css` |
| `src/documents`、`src/docs.js`              | `src/docs/`、`src/docs/main.js`                |

- 用一次性脚本完成：`git mv` 后，每个 import 按旧位置解析出目标、再按新位置重算相对路径（别名 `Frontend/…`、`engine/…` 改为 `app/components/…`、`calc/engine/…`）；配置、测试与文档中的 `src/…` 路径文字同步替换。
- `src/Cal` 只改了 15 行：14 个文件第 1 行的 `../../core/calendar-type.js` 改为 `../../calc/core/calendar-type.js`，以及 `acrv.mjs` 一处注释中的文档路径。作者合并时这几行若冲突，取新路径即可。
- `src/calc/format` 仍是旧代码：不纳入 `npm run lint`，归 `npm run lint:legacy`。
- `tests/architecture.test.js` 按新分层重写：`src/app` 只能引入 `src/calc/engine`，不得引入 `src/Cal` 与 `calc` 下其他目录；`src/calc` 与 `src/Cal` 不得引入 `src/app`、`src/docs`、React，也不得用 `document`、`window` 等 DOM 对象。已用临时违规文件确认两条规则都能报错。
- 验证：lint 通过；850 项单元／金标准测试、83 项 Edge 端到端测试通过；`bundle-report` 输出与移动前逐字相同（含文件名哈希）。

## 阶段 3：切换与差分设施、`time` 迁移（2026-12-15）

按 `docs/refactor-plan.md` 阶段 3「开工前准备」第 1 条与起步模块。本步只做「逐位相同」的迁移；修正另行提交。

- **开关**：`src/calc/engine/registry.js` 按迁移单元（`time.jd`、`time.era`、`time.clock`）记录用新实现还是旧实现。门面逐个函数选择（`export const f = CORE[单元] ? core.f : legacy.f`），`vite.config.js` 把 `VITE_ENGINE` 定义为常量 `__ENGINE__`，`VITE_ENGINE=legacy` 时全部退回旧实现。已验证正式构建只含选中的一边。`tests/registry.test.js` 检查门面的接线。
- **差分测试**（`tests/diff/`）：`diffTest(函数名, 旧, 新, 参数生成器)` 先跑金标准中该函数的全部用例，再用 fast-check 随机生成 2000 组输入（`DIFF_RUNS` 可加大，`DIFF_SEED` 可重现），结果经金标准的无损编码逐位比较，抛错时比较错误名与信息。`arbitraries.js` 专门生成分段边界附近的值（边界本身、前后 1–3 个最小浮点间隔、加减 k·10⁻ᵉ、边界的十进制近似），纯随机的浮点数几乎碰不到边界。
- **检验测试本身**：故意改动新实现中的边界运算（如 `1e-9` 改 `1e-10`、`100 + 1e-12` 改成先乘后加），确认差分测试能报错。最初的生成器漏掉 3 处，加入边界生成器后，真正改变结果的变异都能抓到；剩下的是等价变异（如 `(x + 0.125) * 4` 与 `x * 4 + 0.5`）或输入为十进制字符串时不可达的差别。
- **`time` 新实现**（`src/calc/core/time/`）：`hms.js`（现代时分秒，儒略日换算不再连带载入曆法参数表）、`jd2date.js`、`era.js`、`clock.js`（辰刻）、`night-clock.js`（夜籌）、`stage.js`（分段）。改动：if-else 查表链改为表或公式；四处相同的「找所在段」循环合并为 `slotOf()`（逐段比较，边界判断与原代码相同）；`% 60.1` 改为 `cycle()`；常数具名并注明单位与出处；公开函数补 JSDoc。依赖的旧模块（参数表、常量表、`big`、`deci`）照规则直接引入 `src/Cal`。均时差 `eotPrint` 依赖现代天文模块，仍用旧实现。
- **验证**：金标准、差分测试（每函数 30 万次随机输入）全部相同；另做一次穷举（未入库）：1–5 位的全部辰刻输入、1–4 位夜籌输入 × 5 种日出 × 3 种昏明、-3000 至 3000 年每日的 `date2Jd`、-200 万至 400 万的全部整数与半整数儒略日、-10000 至 10000 年的歲次，共 1440 万组，新旧完全相同。867 项单元／金标准／差分测试、83 项端到端测试、lint、类型检查、构建与包体积检查通过。
- **差分测试找到的两个陷阱**：
  - `cycle()` 在 ±Infinity 时，V8 优化后的代码把其中的 NaN 当作 0，返回 1（未优化时为 NaN；只在 vitest 中运行上万次后出现，纯 Node 中未能复现）。旧写法 `Math.round(x % 60.1)` 碰巧不受影响。新实现对非有限值直接返回 NaN。教训：整数化写法遇到 NaN 时结果可能取决于 JIT，非有限值要显式处理。
  - 常数具名时把 `+ 1525` 写成 `+ 1524 + 1`：对超过 2^53 的儒略日多一次舍入，结果不同。加法须保持原来的次数与顺序。
- **类型检查**：`npm run typecheck`（`tsconfig.check.json`，只报告写了 `// @ts-check` 的文件；`tests/architecture.test.js` 要求 `src/calc/core` 的每个文件都写）。CI 中暂不阻断。
- **新依赖**：`fast-check`（差分测试的随机输入）、`typescript`（只用于类型检查），按「环境备忘」的流程安装，lockfile 仍为淘宝源。
- **迁移中发现的疑点**：`docs/suspected-bugs.md` 第 66–68 条（辰刻乘数 `100 + 1e-12`、`deci()` 对科学记数法出错、辰刻 ⇒ 约餘接受开头的空格）。

## 阶段 3：`time` 修正一——输入校验（2026-12-15）

按「两层都校验」的决定（见「已确定的决策」）：

- **计算层**：`src/calc/core/shared/errors.js` 定义 `CalcInputError`（`RangeError` 的子类，带 `code`、`params`）与全部错误码 `CALC_ERRORS`（中文说明），以及 `toFiniteNumber`、`toInteger`、`checkRange`、`toFractionDigits` 等入口转换函数。`time` 的公开函数全部在入口校验：数字与整数格式、范围（经度 ±180°、分钟 0–59、年份 ±1000 万等）、该月是否有这一日（1582 年及以前按儒略曆）、干支是否存在、昏明与日出能否构成夜晚、辰刻格式（修复 #68）。
- **worker**：错误回复带 `code`、`params`，调用端还原为同名错误（`tests/workers/compute.test.js` 锁定）。
- **界面**：`src/app/components/ui/calcErrors.js` 把错误码映射为 `common.yaml` 中的文字（`calc…` 键），`useTool`、`useCompute` 显示翻译好的提示；其他错误仍显示为「計算出錯：…」。辰刻、夜籌两个工具去掉了把计算错误包装成 `InputError` 的代码，辰刻输入先去掉首尾空白。`tests/frontend/calc-errors.test.js` 检查每个错误码都有两种语言的文字、占位符一致。
- **差分测试**：新实现以 `CalcInputError` 拒绝的输入视为超出定义域，不与旧实现比较；随机输入中至少一成须通过校验（防止校验过严或生成器失效，`date2Jd` 因此补了以合法日期为主的生成器）。
- **结果变化**：合法输入零变化（金标准原有用例不变，差分测试逐位相同）；不合法输入由「算出无意义结果或通用错误」改为带错误码的错误，新增 9 个金标准用例锁定。`VITE_ENGINE=legacy` 时这 9 个用例会失败（旧实现无此校验），属预期。
- 验证：926 项单元／金标准／差分测试、83 项端到端测试、lint、类型检查、构建与包体积检查通过。

## fraction.js 升级到 v5（2026-12-15）

用户要求分数运算全仓只用一个库（不另写分数类）。fraction.js 4.3.7 ⇒ 5.3.4（内部为 BigInt，不再溢出；R17 第 2 项），`src/Cal` 代码无需改动。金标准 926 项中只有 `Regression` 默认输入一例变化（溢出的错误分数 ⇒ 精确值，已用 Python `fractions` 独立核对），新增 R17 例子为锁定用例；astronomy 中两条精度说明去掉「超过 2⁵³ 溢出」的提示。详见 `docs/suspected-bugs.md` 同日记录（#14 已修复、#15 部分修复）。

## 阶段 3：`time` 修正二——精确运算（2026-12-15）

- 辰刻（`clock.js`）、夜籌（`night-clock.js`）、分段（`stage.js`）、时分秒（`hms.js`）改用 fraction.js 精确分数：小数点后的数字、十进制输入直接化为分数，分段边界上的值落在后一段，删去全部浮点补偿偏移。`src/calc/core/shared/fraction.js` 只补 fraction.js 没有或语义不同的几个小函数（十进制含科学记数法的解析、浮点数的精确值、取小数部分、四舍五入的 `toFixed`），不另写分数类（用户要求全仓只用一个分数库；起初写过一个 BigInt 分数类，已删除，改为先把 fraction.js 升级到 v5）。
- 新实现不再导出 `AutoClock`、`clockQingB`：目前没有 core 代码调用；`newmoon`、`ephemeris` 迁移时再决定浮点输入如何处理。
- **结果变化**：见 `docs/suspected-bugs.md` 同日记录。各辰刻制度在 1–5 位输入上零变化；「現代」一行与夜籌的变化经程序逐条核对，全部是精确值或恰在分界上。
- **测试**：这几个函数不再与旧实现做逐位差分，改由 `tests/core/time-exact.test.js` 检查——1–4 位全部辰刻输入除「現代」外与旧实现相同、「現代」等于独立计算的精确值；夜籌与旧实现不同之处必须恰在分界上；分段在三位小数以内与旧实现相同；以及边界例子。`jd2Date` 等其余函数仍做逐位差分。
- 验证：944 项单元／金标准／差分测试、83 项端到端测试、lint、类型检查、构建与包体积检查通过。

## 阶段 3：`equation` 迁移（2026-12-15，逐位相同）

- 迁移单元：`equation.series`（`Sn1`、`Sn3`、`Sn4`）、`equation.interpolate`（`Interpolate1/2/3`、`MeasureSols`）、`equation.root`（`HighEqua1`）。新实现在 `src/calc/core/equation/`：`series.js`、`interpolate.js`、`root.js`。
- `Interpolate1/2/3` 只迁高精度版本（界面与金标准都只用它）；门面保留原签名，最后一个参数新实现忽略。旧代码中的浮点版本仍供 `src/Cal` 的天文模块使用。
- 未迁：`SqrtA`、`SqrtC`（作者注明不重要，界面未用）；`geometry.mjs`（會圓術、弧矢割圓，依赖天文模块的坐标换算，与 `astronomy` 一起迁）。
- 与用户确认数值库的分工（写入 `docs/cal-refactor-guide.md` 第三节第 13 条）：有理数用 fraction.js，开方、对数、三角、迭代求根等无理运算用 decimal.js（不能删除，没有替代品），整数用 number 或 BigInt。垛积、招差现用 decimal.js 做本应精确的加减乘除，修正步骤中改为 fraction.js。
- **差分测试卡死**：随机输入里 `MeasureSols` 的日数为 Infinity 时，新旧实现都陷入死循环（suspected-bugs #69）。测试是同步代码，vitest 的超时打断不了，表现为测试一直不结束。排查方法：用子进程逐个运行输入并先打印输入，超时后最后一行就是卡死的输入。修正前生成器不产生非有限值。
- 变异检查：改变 `Sn1` 的 Decimal 运算顺序能被测出；`Interpolate2` 的输出先转为双精度，第 64 位的舍入差别不可见，同类改动对外等价。
- 验证：955 项测试（`equation` 差分测试默认 5 秒）、`VITE_ENGINE=legacy` 下的接线与金标准、lint、类型检查通过。

## 阶段 3：`equation` 修正一——输入校验、迭代上限、类型一致（2026-12-15）

- 公开函数入口校验：数为有限值、次数与项数为范围内的整数、列表至少一项、内插点的 x 不重复、`MeasureSols` 恰为六个数且首末日数不同（相差不超过 1e-20 视为相同）。新错误码 `notList`、`tooFewItems`、`tooManyItems`、`duplicatePoint`、`measureSolsInput`、`sameEndDays`、`noRootInRange`（高次方程估根区间内无根，原为普通 `Error`），界面文案两种语言。共用的 `checkNumberList` 在 `src/calc/core/shared/errors.js`。校验只检查、不替换参数：原字符串照旧交给 Decimal。
- 修复 #69：日数为 ±Infinity 时死循环、首末日数相同时抛 TypeError。二分、三分循环另设迭代上限，超过抛英文的程序错误（用户要求内部错误用英文）。
- 去掉全部 `/** @type {any} */`：Decimal 累加器、区间端点从一开始就是 Decimal，类型检查才有意义（`src/app/worker/client.js` 的 `Promise<any>` 改为 `Promise<unknown>`）。
- `Sn3` 拆出不校验的 `triangularSum` 供 `Interpolate1` 内部用 Decimal 调用。
- **结果变化**：合法输入零变化（金标准原有用例不变，差分测试每函数 1 万次逐位相同）。不合法输入改为带错误码的错误，新增 2 个金标准锁定用例；日数为无穷大的情形只放在单元测试里（`VITE_ENGINE=legacy` 时旧实现会死循环）。另两处边界：首末日数相差不足 1e-20 时由 TypeError 改为 `sameEndDays`；估根为超过双精度位数的长小数且区间内无根时，旧实现会误给出估根本身，现按无根报错。
- 工具说明（高次方程）中的提示文字同步更新。

## 阶段 3：`equation` 修正二——垛积、招差改为精确分数（2026-12-16）

- `Sn1`、`Sn3`、`Interpolate1/2/3`、`MeasureSols` 改用 fraction.js，`Sn4` 用 BigInt；`HighEqua1` 暂仍用 decimal.js。
- 显示（用户决定）：结果最多 20 位小数，写不尽或超出的四舍五入并标「≈」（`src/calc/core/shared/fraction.js` 的 `decimalText`、`relation`、`valueText`）。去掉了「精确值转回浮点数再显示」的逻辑。十进制输入下垛积公式中的 ÷6 总能约尽，结果总是有限小数，「≈」只在超过 20 位时出现。
- `MeasureSols` 不再用三分法逼近：三点二次内插的极值点用顶点公式精确求出（对称三点得 18.5，旧为 18.5 附近的近似值；三点共线等退化情形取端点，与旧实现一致）。中间一日与首末相同时报 `duplicatePoint`。
- 界面：`Interpolate1/2/3`、`MeasureSols` 直接传输入的原文字（原先先转成浮点数）；精度标记由「.64」改为「n/d」，说明与示例同步更新（两种语言）。
- **结果变化**：金标准 19 例中 8 例变化，全部为显示位数与「≈」（数值与 Python `fractions` 独立计算一致）；整数输入的垛积与旧实现相同。验证改由 `tests/core/equation-exact.test.js`：与逐项暴力求和相同、内插式通过已知各点、由差分表推出的数相同、`MeasureSols` 与旧实现相差小于 1e-9。
- 验证：988 项测试、equation 端到端、lint、类型检查、构建通过。

## 阶段 3：`congruence` 迁移（2026-12-17，除连分数外逐位相同）

- 迁移单元（`src/calc/engine/registry.js`）：`congruence.gcd`（`GcdLcmGroup`、`FracLcm1`）、`congruence.qiuyi`（`CongruenceModulo`）、`congruence.contfrac`（`ContinuedFrac`、`ContinuedFrac1`）、`congruence.tiaorifa`（`DecomposePrimeFactor`）、`congruence.indeterm`（`IndetermEqua`、`IndetermEqua1`、`Sunzi`）、`congruence.origin`（`ZhangModulo`、`OriginModulo`、`OriginModulo2`）、`congruence.exhaustion`（`ExhauDenom`、`ExhauOrigin`、`ExhauConst`）。新实现在 `src/calc/core/congruence/`，按算法分文件：`gcd.js`、`qiuyi.js`、`continued-fraction.js`、`tiaorifa.js`、`indeterminate.js`、`sunzi.js`、`zhang.js`、`origin.js`、`exhaustion.js`。
- 整理：参数不再重新赋值（`xRaw` → 局部常量）；`Number(x)` 代替依赖数组强转的写法；`Sunzi` 的辅助函数不再原地修改传入的数组；`DecomposePrimeFactor` 中恒真的 `gcd !== 1` 去掉。均不改变结果（差分测试）。
- **`ContinuedFrac1` 按用户要求直接改写**（不拘泥原来的浮点分数实现）：改用 fraction.js 精确计算，修复 #70（位数多时出错、负数 -3.25 得 [-3,4]、行间多余逗号）。各项改为整数字符串（大数不失真，界面的公式只做字符串拼接）。由 `tests/core/congruence-exact.test.js` 检查：各项还原后精确等于输入、最后一个渐进分数就是输入、非负短小数时各项与旧实现相同。工具说明删去「超过约 16 位仅供参考」，补充负数的例子（两种语言）。
- **差分测试发现 #71**：迁移 `OriginModulo` 时顺手把 `NumerSub`（Decimal）转成数字，结果与旧实现不同（开禧 7848180 对 7672680）。原因是旧代码 `LunarNumer + FirstConst` 实为字符串拼接；新结果恰是原注释所记的值。本步照旧保留拼接（注释标明），留待修正步骤。
- 差分测试 `tests/diff/congruence.test.js`：旧实现在大数时长时间循环（#72），随机输入限制在小范围；`OriginModulo`、`OriginModulo2` 与三个暴力搜索只比较金标准与少数固定样例（暴力搜索每次试数万到一亿个值）。默认约 20 秒，主要花在 `ExhauDenom`、`ExhauOrigin`。
- **结果变化**：金标准只有 `ContinuedFrac1` 一例变化（各项由数字改为字符串，漸進分數去掉逗号；29 项与旧实现相同）。`VITE_ENGINE=legacy` 时此例失败，属预期。
- 验证：1012 项测试、congruence 端到端 19 项、lint、类型检查、构建通过。

## 阶段 3：`congruence` 修正——全部改为精确运算、输入上限（2026-12-16）

- 用户要求不拘泥原代码、大胆改成正确的。同余模块全部改用 fraction.js：新增 `src/calc/core/shared/number-theory.js`（`toRational`、`toBigInteger`、`extendedGcd`、`modInverse`、`solveLinearCongruence`、`combineCongruences`），`shared/fraction.js` 补 `isInteger`、`denominator`、`digitCount`（只有它接触 BigInt）。
- 各函数：gcd/lcm 与分数 lcm 用有理数的定义；大衍求一即模逆元（乘率在 1 至定母之间）；两种连分数共用一个精确展开；不定方程直接由同余式求解（原逐一列举，系数为 0 时内存耗尽）；孙子定理用一般的同余式合并，模数可重复，定母化法改为反复至两两互质（并核对定母之积等于衍母）；调日法三法精确，累彊弱法改为直到恰等于朔余/日法；章蔀纪元取歲实、朔策的有理数最小公倍数；两种演纪上元直接解同余式组，求最小解（修复 #71，无整数解时报错而不给小数年）；暴力搜索换成整数单位，`ExhauOrigin` 一亿次由约 2 秒降到约 0.4 秒，`ExhauDenom` 由 1.7 秒降到 30 毫秒以内。
- **输入上限**（用户要求前后端都拦住）：每个输入数至多 40 位，列表至多 50 项（或 50 对），累彊弱法至多 10000 步，上元积年最多列 1000 个。计算层抛 `CalcInputError`，界面 `check.withinDigits`、`check.list({ max, maxDigits })` 用门面导出的 `MAX_DIGITS`、`MAX_LIST_ITEMS`。新错误码 15 个（两种语言）。规则写入 `docs/cal-refactor-guide.md` 第三节 12、13。
- **精度标记**：同余 tab 原有 6 个「.64」（其中孙子、章法的说明自称经浮点数），全部改为「n/d」，说明统一为 `precisionExact`；原来没有标记的 9 个工具也加上（上元积年另有说明：歲实小数先四舍五入为斗分）。
- **结果变化**（金标准 18 例中 8 例，逐条核对）：连分数各项改为字符串；调日法比值显示 20 位并标「≈」、累彊弱法多列第一步 35/66；秦调日法不再列出彊数为负的「朔餘B」；不定方程的 x、y 改为一组解（原为列举的数组）；开禧上元 7672680 → 7848180；孙子定理无解改为错误码；章法等改为字符串（数值不变）。其余显示文字不变。新发现的边界错误记为 #73。
- 测试：逐位差分测试 `tests/diff/congruence.test.js` 删除，改为 `tests/core/congruence-exact.test.js`（结果满足方程、最小、旧实现正确的范围内与旧实现相同；变异检查能测出）与 `tests/core/congruence-validation.test.js`（35 个错误码用例）。e2e：开禧上元、错误文字更新；取消按钮的测试因计算不足一秒改由其他 tab 覆盖；新增位数过多的界面拦截。
- 验证：1065 项测试、congruence 端到端 20 项、lint、类型检查、构建通过。

## 阶段 3：`hexagram` 迁移（2026-12-18，逐位相同）

- `HexoQinghuaPrint`、`HexoZhuxiPrint`、`HexoZhuxiBPrint` 迁至 `src/calc/core/hexagram/print.js`；只移植三者用到的二分法，复用原八卦、六十四卦表。`src/Cal`、研究脚本、界面及金标准快照不变；概率分布问题（疑似问题第 37 条）仍待核。
- `tests/diff/hexagram.test.js` 用 32 个固定种子和 4 组边界序列比较完整结果（含爻序、变爻、卦名、卦符与格式）；两边各自从序列起点开始，取乱数次数保持 120、36、72 次。差分通过后将门面切到新实现，`VITE_ENGINE=legacy` 仍可回退。
- 验证：默认差分、筮法金标准、接线与架构测试通过；强制旧实现时筮法接线和金标准通过。强制旧实现跑完整接线测试时，既有的 `equation.interpolate` / `MeasureSols` 包装函数不满足引用相等断言，已记入疑似问题第 90 条。

## 阶段 3：`modern` 迁移（2026-12-18，逐位相同）

- `outputNewmWeb_DE`、`outputEphModernWeb`、`bindPos_vsop_Print` 默认使用 `src/calc/core/modern/`。迁移 DE 朔望、现代曆书、七政位置及其 VSOP87/ELP2000、岁差章动、宿度、视恒星时和站心坐标计算；复用原 DE/VSOP/ELP/章动数据表、通用历算工具及输出格式。`src/Cal`、古历算法、快照均不变；`VITE_ENGINE=legacy` 仍可回退。
- 差分比较三个入口的完整输出与抛错，并检查格式化前的站心坐标。架构测试阻止现代核心经间接依赖绕回旧现代算法，也继续检查古历不依赖现代大表。生产构建的 Edge Worker 实测：古历朔闰与曆书先算时均未请求现代大表；随后算 DE 朔望时才加载两个现代数据分块。
- 结构重构：朔、望、节、中气改用事件记录，跨年滚动复用相邻年份，只在共用节气算法和输出边界转换为列。年曆按年、月、日拆分，直接生成从 1 起算的月日记录，不再先建列再转置。七政表和年曆共用逐星坐标，同一时刻只算一次地球位置和当地恒星时。
- 星历：提取 ELP 常量、级数函数与 J2000 旋转；合并两极的岁差级数求和，分开日月和行星章动；六套宿系按同一索引选取位置和速度。mathjs 的矩阵、向量类型集中在四个运算符上，保持原有乘法和累加次序。
- 验证：补充六套宿积度、闰年及次年、1600 年前后和 DE 范围边界的对照。两次迁移相关的默认差分、金标准、接线、架构及 Worker 测试共 87 项通过；强制回退的两个模块定向检查 18 项、现代曆表 Edge 端到端 9 项通过；构建、类型检查、改动文件 lint 与格式检查通过。重构后再次实测生产 Worker，现代大表仍按需加载。
- 复核：现代年曆的月名大小与实际日数不符、海拔 0 按 100 米计算，已记录为疑似问题第 86、87 条，请作者在 R54、R55 确认。此次迁移保留原结果。
- 源码复核（2026-12-18）：运行 Vondrák Python、编译 NOVAS C，对照 201 个历元及四张章动系数表，见 `third-party-sources.md`。另用 VSOP87 检验表和月球中心差分发现两处速度问题（第 88、89 条，R56、R57），当时未改算法；第 88 条随后修正，见下方「迁移后修正」。
- 复用与精度：合并 ELP 主问题求和、摄动相角换算和年干支计算，复用 AU、S2R、fmod 及 J2000 平黄赤交角，给时间、地球模型及 DE 边界常量命名。保留双精度、现有 mathjs 及恒星时原有高精度运算；不替换舍入行为不同的旧时刻格式化。现代差分、金标准、架构共 28 项及类型检查、lint 通过。
- ELP 进一步整理：固定多项式直接写出一次和高次项，共享时间幂和地球平黄经；36 张表按物理效应分为 12 组，三个坐标共用求和顺序。201 个历元纳入差分测试，另抽查 5000 个带小数的儒略日，三维坐标均逐位相同。现代差分及金标准 23 项、类型检查及 lint 通过。月球速度另用五点差分交叉验证，详见疑似问题第 89 条，未改速度算法。

### 迁移后修正：VSOP87A 行星速度（2026-12-18，R56 → F30）

- 按用户决定直接修复第 88 条。新核心对时间幂和余弦分别求导，保留原位置累加顺序；旧引擎与月球速度（R57）不变。对照 VSOP87 检验表的六颗行星各十个历元，180 个速度分量最大差从 0.571 降至 0.0000864 米／秒，180 个位置分量与旧版逐位相同。
- 仅更新现代金标准：9 例中唯一变化为 1600 年十月十九日火星极黄纬 `S0.8321` → `S0.8322`。回退按原值验证。速度由外部参考值单测，差分测试对齐速度后逐位核对其余计算。相关差分、金标准、架构、接线及 Worker 共 85 项通过；新旧引擎现代金标准各 10 项通过，类型、lint 和格式检查通过。
- 跨模块：天文的现代宿积度表和时差原经旧 `mansModern`、`calPos_vsop` 仍用旧速度（JD 2451627 石氏冬至白道宿度旧为「尾14.313640」，新为「尾14.313639」）。两者已迁入新核心（见下节），现在所有现代星历入口共用修正后的速度；它们的金标准用例在显示精度下不变。

## 阶段 3：天文现代宿积度表与时差迁移（2026-12-18，逐位相同）

- `bindMansAccumModernList`（原 `src/Cal/astronomy/bind.mjs`）迁至 `src/calc/core/astronomy/mans-modern.js`，四种宿积度表共用按角宿排序、按方位分组的函数；`eotPrint`（原 `src/Cal/time/sidereal_time.mjs` 的 `solarTime`、`eot`、`eotPrint`）迁至 `src/calc/core/time/eot.js`，复用新核心的恒星时与太阳位置。新增迁移单元 `astronomy.mansModern`、`time.eot`。
- 差分：`tests/diff/astronomy.test.js` 与 `tests/diff/time.test.js` 各加随机差分（含 NaN、±Infinity、乱码、未知宿系）。与现代曆表相同，旧版速度经 `tests/diff/core-velocity.js` 对齐后逐位比较。旧 `eotPrint` 的 TT 时刻用未经 `|| 0` 的经度，未填时得 NaN，照旧保留，记为疑似问题第 91 条。
- 金标准：两个入口的既有用例新旧引擎均不变，未更新快照。

## 复核意见的处理（2026-12-18）

对照两轮独立复核，处理如下：

- **年历与宿度回归检查**：按实际生成的日记录数汇总全年，非数字经度产生空日表时仍为「凡零日」。年历固定样例严格差分，非法年份单独检查 `notNumber`。另在不替换速度的门面测试中核对石氏 JD 2451627 的冬至白道宿度，区分 R56 修正与旧引擎回退。
- **随机差分与变异检查**：`bindPos_vsop_Print`、`outputNewmWeb_DE` 改为 fast-check 随机差分（含 NaN、±Infinity、乱码、负海拔与 8 km 以上、DE 上下限）。`outputEphModernWeb` 每年约需数秒，仍用固定样例。故意改动九处边界运算（宿度取模、时差换日、海拔缺省、置闰重叠两处、DE 下限、筮法挂策等），差分测试均报错；其中重叠分支和 DE 下限最初未被测出，已补 1643、1662 年及起始年 −2499 的样例。
- **错误文字**：`outputEphModernWeb` 的年份不是数字时，原先照抄 V8 的 TypeError 文字；改抛 `CalcInputError("notNumber")`。这是输入校验的修正，界面已先校验年份，用户看不到差别。
- **金标准保护**：`VITE_ENGINE=legacy` 下 `golden:update` 与 `GOLDEN_UPDATE=1` 直接拒绝，避免旧引擎把 R56 修正前的结果写回快照。
- **接线测试**：两条按模块写的默认值检查合并为一条，检查所有迁移单元默认启用新实现。
- **风格**：入口函数注明原名（`N6`、`calculate`、`Main` 等）；常量具名（ELP 的平均运动比、半长轴比，恒星时的高精度字串，白道交周的两个大距）；宿系表改用 `Map`；年曆每月记录实际日数（见上方「年历与宿度回归检查」）；`isYang` 改名 `yangBit`；星表复制处注明须与旧文件一致、由差分测试检查。
- **文档**：R50 第 5 项恢复原文，另附更正；R53 已核实并同步。
- **提交拆分建议**：hexagram 迁移 → modern 迁移 → 天文宿积度表与时差迁移 → R56 修正（`vsop.js` 速度、现代金标准、`modern.test.js` 钩子、`core-velocity.js` 及 F30 文档）。`outputEphModernWeb` 的错误码修正可并入最后一个或另提交。
- 验证：相关差分 27 项、金标准与接线、架构、Worker 774 项通过；强制旧实现时新增单元的接线与现代、天文、时差金标准通过；lint、类型检查通过。

## 各模块精度标记与输入上限的扫描（2026-12-16）

- 用户要求不只同余模块，其他模块也扫一遍。由子代理逐个工具核对：精度标记是否与实际运算相符、哪些输入会让循环、数组、字符串或大数无限增长。结论与处理：
  - **十进制解析不限指数**（#74，最严重）：`0e999999999` 等会让垛积、招差、晷长、日内分段、夜籌卡住主线程约 18 秒。在 `shared/fraction.js` 统一按位数拒绝（`MAX_DIGITS` 移到这里），界面 `ui/checks.js` 的数字校验默认同一上限（`src/calc/engine/limits.js` 导出），同余组件里逐个加的位数检查随之删去。
  - 招差一 n > 2^53 时失真（#75），改为分数；招差、高次方程的界面列表加上与计算层相同的项数上限（`MAX_ITEMS`、`MAX_COEFFICIENTS` 由门面导出），招差三的点也查位数与个数。
  - 朔閏表保存文件不限范围（#76），限 20000 单位。
  - 标记：辰刻、夜籌、日内分段、辰刻转约余与垛积四（`Sn4`）全程精确，补上 n/d；中庸律去掉不实的 n/d（#77）；京房六十律界面限 30 位（Decimal 64 位内不舍入）。回归的分数路径经浮点（#77）属旧代码，待迁移 astronomy 时修。
  - 天文、现代、历表各工具多为浮点闭式计算或已有年数范围，无失控风险，标记无误。
- 验证：1070 项测试，congruence、equation、time、guqin、newm 端到端 58 项，lint、类型检查、构建通过。

## GPT 复核意见的处理（2026-12-16）

- 复核意见暂存于 `docs/gpt-review.tmp.md`（处理后可删）。逐条处理，记为 suspected-bugs #78–#81：
  - 文案加载失败后一直「載入中」（#78）：保留失败状态，重新渲染时抛出原错误。
  - 朔閏表份数（#79）：新增 `src/calc/format/newm-list.mjs` 逐年精确计数，界面（经 `engine/params.js`）与 worker 入口（`engine/calendar.js` 抛 `tooManyTables`）用同一计数与上限；下载改用新函数 `outputFileText`，各份之间不再多出逗号。
  - 计算边界（#80）：窮舉上元完整取模、招差三按精确值判重并移入 worker、日内分段大数、孙子定理写不尽时给分数、科学记数法位数、位数口径（数字不计开头的 0 至多 40 位、小数至多 40 位，文案与指南同步）、辰刻等字段按数字串长度计位数。
  - worker 并发发送失败只撤销该请求（#81）；朔閏表、曆書、现代曆表校验失败时清空旧结果。
  - 招差一、二的算式（用户决定）：各项都写得尽时用「=」，否则整行只用一个「≈」，不在各项前分别标（如 `f (1.12345678) ≈ 289943 + 21144.47014016116234568122 ≈ 311087.47014016116234568122`）；返回的 `delta` 仍为不带符号的值。
  - `number-theory.js` 不再转导出 `MAX_DIGITS`，测试直接从 `fraction.js` 取。
- 金标准变化：`Interpolate2` 示例的 `yPrint`（上述写法）；新增 `outputFileText` 用例。其余不变。
- 验证：1086 项测试、端到端 89 项、lint、构建通过。
- 二次复核（同日）：窮舉上元的安全整数检查补上朔策（#80）；legacy 下招差三不判重、朔閏表入口不校验年份两项属极端情况，记为 #82，暂不修（后者随 `newmoon` 迁移处理）。PR #18 到此为止，不再扩大。

## 前端可视化与自解释（2026-12-16）

- 日期转儒略日：年仍可自由输入；月、日、时、分、秒改为原生下拉，月日默认明确显示 1，毫秒为 0–999 数字输入。日选项按年份、月份及原有历法规则更新；保留 1582 年过渡提示和计算调用。
- 双语帮助同步说明默认值与毫秒范围。`time.spec.js` 15 项端到端测试及 i18n 测试 121 项通过。
- 方程计算层新增显式区间求根与多项式求值，并从 equation 门面导出；旧 `HighEqua1` 仍走原开关。默认引擎核心与金标准测试 39 项通过。
- 方程工具改为两个自由端点，绘制 61 点曲线、零线和区间端点；成功求根后标出根，输入改变时清除旧标记。无根提示同步改为不依赖“另一端点”的措辞。`equation.spec.js` 11 项端到端测试及 i18n 测试 121 项通过。
- 测晷结果增加由精确插值生成的三组观测、41 个曲线采样点和极值点；界面绘制 SVG 曲线及点位，并在输入改变时清除旧图。既有 `f` 与 `Print` 字段保持不变，legacy 门面保留旧结果并附加图表数据。
- 测晷 E2E 1 项、核心方程测试 18 项、方程金标准 23 项及 i18n 121 项通过。
- 三角垛与四角垛按 `p=0`、`p=1`、`p=2` 分别显示列、三角点阵及分层立体方块；仅对 1–8 的整数层数绘制，其他阶数和非整数输入仍可计算但不画图。`equation.spec.js` 13 项及 i18n 121 项通过。
- 三角垛整数层数列出实际各项（较大时以前三项、省略号和实际末项呈现），非整数层数保留原广义公式；四角垛改为实际幂次项并保留原精确总和。四角垛精度标记改为 `123` 整数印，双语说明不暴露内部运算实现。
- 核心方程测试 20 项、方程金标准 29 项、招差 E2E 14 项、i18n 121 项、lint 与 typecheck 通过。
- 三角垛、四角垛的 `p=2` 预览改用懒加载 Three.js 方块模型，只支持鼠标拖动旋转；缩放、平移禁用，`p=0/1` 仍使用 SVG。几何单元测试核对了 `n=4` 的分层数量及 `n=8` 的总数（分别为 120、204），并检查水平居中与层高。
- 不支持 WebGL 时显示双语状态提示及原分层说明，计算仍可用。完整 `equation.spec.js` 16 项、i18n 121 项、垛图几何 4 项、核心方程 22 项、方程金标准 31 项通过；lint、typecheck、build 通过。
- 当时 Three.js 随垛图按需加载；首屏入口 263.1 KB，低于 300 KB 预算。Vite 对超过 500 KB 的三维 chunk 给出提示。

### 芻童垛与方程坐标图（2026-12-17）

- 芻童垛复用三维垛图，按顶层长宽逐层增大，保留原图示上限。输入标签标明顶层宽 (a)、顶层长 (b)、层数 (n)，与结果公式对应。三种垛共用实例化方块，按整垛大小取景。
- 方程图沿用 SVG，181 点采样，按可用宽度调整刻度。标明区间端点；单点区间只标一次。零点旁可选取或复制求解器返回的完整数值，剪贴板不可用时提示手动复制。未更改求根或垛积计算。
- 招差 E2E 17 项、相关 Vitest 180 项、lint、构建通过。首屏入口 263.1 KB；三维图按需加载 534.4 KB（gzip 132.9 KB）。
- 芻童垛表单默认填入图示对应的顶宽 2、顶长 3、层数 3，清空后不再额外画示例。方程下限大于上限时就地报错、不绘图、不交换；两端相等仍按单点区间处理。
- 芻童垛与三角垛区分整垛和代数延拓：正整数用整数印及适用规模的图示，小数用分数印且不绘方块。芻童垛统一在结果框中先显示只含 `a`、`b`、`n` 的等价代数式，再显示代入后的函数值；三角垛仍在整垛时列出逐项和。
- 相对合并前的金标准，`Sn3(4,2)`、`Sn3("3","2")` 改为列出实际各项，`Sn4(4,2)` 改为列出幂次项；三项总和不变，强制旧引擎时仍显示旧措辞。四个既有 `MeasureSols` 成功用例增加 `plot`，原 `f`、`Print` 不变。

### 同余表单

- 一次不定方程按 `a · x + b · y = c` 排列原有输入，不改默认值和计算参数。分数最小公倍数改为可增删的分子、分母输入组，保留原示例及数量上限。
- 分数和大衍总数术的同余式共用小号线框垃圾桶，避免与数学符号混淆。悬停或键盘聚焦时高亮按钮；分数也会高亮对应的整组输入。
- 只剩一组时居中并隐藏移除按钮；真分数结果不显示多余的 `0 +`，计算不变。
- 批量粘贴支持原来的分隔符和试算表两列；所有分数通过校验后才替换当前输入。整数始终以原文字串传入计算，负分母仍可使用，零分母就地提示。
- 同餘 E2E 34 項、i18n／help／architecture 128 項通過；其後新增的分數線及不完整列匯入回歸 2 項亦通過。lint、typecheck 與生產構建通過。

### 日月食时间轴与测晷图

- 天文页在原表上方用 0–100 刻的共同时间轴，比较各历法的亏初、食甚、复末。跨夜半的时段分画在两端；不食或时刻不足的记录留在表内。原有计算和表格不变。
- 时间游标直接在图上拖动，也可点按刻度轴或用键盘移动，不另设滑条。
- 日食和月食表单默认填入各自说明中的算例，可直接按按钮查看结果。
- 测晷图与方程图共用刻度生成和图表样式，补上轴名、网格和极值标注；完整精度仍可在结果区查看。

### 月亮位置三坐标天球

- 「月亮位置」结果增加可旋转天球，按所选历法标出月亮、黄道/赤道/白道参考圆及交点。切换坐标系只更新高亮参考圆与读数，同一月亮空间位置和相机视角不变；切换历法才更新月亮标记。
- 保留球面经纬网格，依视角淡化远侧网格；月亮、交点及旁边的当前坐标系标注随视角渐隐。可在球外与球内视角间切换，球内显示示意经纬度，不代表特定地点与时间的实际天空。
- 球外按指针射线与球面的交点抓取天球，球内从球心按视线方向抓取；两种视角都让按下的点跟随指针，不受固定转轴限制。
- 天球经度将古度按 365.25 度一周换算；参考几何统一用黄赤大距 23.9°、黄白大距 5.91363627°，只作示意，不替代各历法表格数值。WebGL 不可用时仍可计算并阅读原表。
- astronomy E2E 16 项、全量 Vitest 1120 项通过；lint 与生产构建通过。构建仍有超过 500 KB 的 chunk 警告。

### 幾何模型均數對比

- 保留原表及计算。对比图在 0–360° 每度取样一次，以同一偏心率比较借角求角、本轮均轮与开普勒数值解；填 0 时图统一用 0.0179208，原表仍用原来的两组内置值。
- 以开普勒解为零线绘制绝对角差（角秒），显示同角度的三组均数、两组角差及取样最大值。交互沿用日月食时间轴：直接拖动图中游标、点按定位或用键盘操作，不再单设滑条；原表不随游标变化。只在现有牛顿迭代的小偏心率范围 `0 < e ≤ 0.1` 内绘图。

### 前端审查跟进

- 高次方程同一行的系数框按基线对齐，避免上标改变所在项的行高时把输入框推低。
- 方程的绘图求值和求根都接受数字前后的空格；区间求根用精确多项式公因式消除重数，再求近似根，不把极小非零值当作根。求根放在 worker 中运行，高次精确计算可取消，不阻塞界面。既有求根快照不变，新增 `(3x−1)²` 算例。自由区间及最左根规则已确认保留（R53，2026-12-18）。
- 月亮位置计算成功后才加载天球组件；天球与垛图都按需加载 Three.js，天球加载中仍显示原表。
- 孙子同余式及分数输入列表新增行后聚焦新行，删除行后聚焦相邻行；方程说明提示高次计算可能较慢且可取消。未采用任意放宽导数根二分精度的建议，以免近邻根分段发生误判。
- 分数最小公倍数小于 1 时不写「0 + 」，改在计算层 `FracLcm1` 输出，界面不再替换结果文字；新增金标准 `FracLcm1(["1","2","1","4"])`，既有快照不变，强制旧引擎时仍显示「0 + 」。日期下拉的每月日数改用 `calc/engine/time.js` 导出的 `daysInMonth`，界面不再另写一份历法规则。`root.js` 新增函数的注释改为中文。

### 精度印章统一（2026-12-17）

- 按各工具实际运算重定印章：精确整数 `123`、精确分数 `a/b`、高精度小数 `.000`；结果经 JS 浮点数的不标。规则与逐项结论写入 `docs/precision-audit.md` 开头「精度印章（2026-12-17 現行）」。
- 同余中只用整数的 7 个工具改为 `123`，最大公因数按输入在 `123`/`a/b` 间切换；交点月、交食周期按输入是否含「/」显示 `a/b` 或 `.000`，不再同时显示两个；交点退行只在分数路径显示 `a/b`；公元年 ⇌ 年干支加 `123`。
- 琴律：京房六十律去掉 `.000`；中庸律、弦长转徽位、律内音、减字谱转音高结果经浮点，去掉印章，原印章说明中的精度提醒移入工具说明的「精度：」一段。
- 一次同余式在通解下说明 n 为任意整数，并以 n = 0 验算；删去说明中已不成立的「b = 1 时交换 a、b」。
- 顺带发现的小问题记为 suspected-bugs #84。
- 一次同余式的输入行居中。月亮天球控件改为三行：曆法（下拉）、视角（球外／球内单选）、坐标系（黄道系／赤道系／白道系单选）。
- 测晷图与二分迭代法的图统一：随宽度缩放，阴影标出观测日范围，坐标轴带箭头；极值点在横轴上的投影以引线连到「日數 ≈ …」数值框（放在横轴下方），曲线上的极值点另以引线连到「影長 ≈ …」数值框；两框都是完整精度并可复制，能写尽时用「=」（共用 `PolynomialGraph.jsx` 的 `ValueCallout`、`placeCallout`），不再在图上另写四舍五入的极值文字。

### 古历首次计算与曆書结果提示（2026-12-18）

- 古历与现代历表分开加载，只有按月日整理曆書数据的格式函数共用。Edge 实测「重修大明，起始年 8，终止年留空」首次点击后请求的 Worker 脚本合计从部署版 7,021,921 字节降至本地生产版 268,169 字节（解压后，不含首屏）。不改历法算法，未更新快照。
- 「曆書 → 正光 → 33」可推算出 12 个月、354 日。输入区新增带已计算历法和年份的查看按钮，可跳过图例直达曆書；没有日数据时就地提示。部署环境两分钟的等待未复现，见 suspected-bugs #85。
- 不先算朔閏表、直接计算正光 33 年，实测曆書首次请求的 Worker 脚本量也从 7,021,921 字节降至 268,169 字节。古历与现代曆書改由整张结果表按需滚动，不再为每个日格和侧栏强制显示滚动条。
- 朔閏表、曆書、现代历表金标准及架构、双语、Worker 检查共 668 项通过，朔閏表与曆書生产版 Edge 测试 20 项通过。

## 部署与慢网优化（2026-12-18）

- 标签栏吸顶后，点击或用键盘切换工具会回到新工具的内容开头，保留已填输入与计算结果。仍在页首或重复选择当前标签时不移动页面。

用户询问线上（cal.kqh.me）是否已压缩、three.js 是否应改走公共 CDN，以及国内慢网下能做什么。实测与处理：

- 线上产物已压缩：直接下载原始文件，主入口 266 KB 共 42 行，worker 入口 1 行，各分块无 `/* */` 注释，传输用 brotli（主入口 84 KB、three 128 KB、现代曆表数据分块 1.76 MB）。three 开头的 `@license` 注释按 MIT 许可保留；其 4233 行来自着色器源码字符串。DevTools 的 Sources 面板会自动排版压缩文件，看起来像未压缩。
- three.js 不改走公共 CDN：Netlify 本身是 CDN；浏览器按站点隔离缓存，公共 CDN 已无跨站共享缓存的好处；jsDelivr、unpkg 在国内不稳定。
- **缓存头**：线上 `/assets/*` 返回 `max-age=0, must-revalidate`，`netlify.toml` 中的长期缓存设置没有生效。改为 `public/_headers`（随构建进入 `dist`，部署方式不同也生效），`/assets/*` 与 `/vendor/*` 一年不可变缓存；`netlify.toml` 中删去重复的设置。
- **MathJax 由本站提供**：原从 `cdn.jsdelivr.net` 载入（国内时好时坏）。新增依赖 `mathjax@3.2.2`（Apache-2.0，按「环境备忘」流程安装，lockfile 保持淘宝源）；`vite.config.js` 的 `mathjaxFiles` 构建时把组合包、CHTML 字体与 TeX 扩展复制到 `/vendor/mathjax/3.2.2/`（约 2 MB，只在第一次显示公式时下载组合包与字体），开发服务器直接从 `node_modules` 提供；地址经 `define` 的 `__MATHJAX_URL__` 传给 `Mathjax.jsx`。
- **首屏与评论区**：朔閏表、简介的双语文案并入首屏，减少四次请求；其他 tab 文案仍按需加载。慢网下 `load` 可能早于 React 首屏渲染，评论锚点会短暂进入视口。等简介挂载且页面 `load` 后才观察锚点，在距视口 200 px 以内载入 Hyvor Talk。
- **按意图预取**：选择曆法、聚焦自动选曆或年份输入框时调用 `warm("calendar")`，利用填写时间预载古曆计算代码。查看帮助不预取，省流量模式（Save-Data）下也跳过。每个 worker 按领域去重，销毁时清空；预取失败时移除该领域的标记，空闲时丢弃 worker，下次重建。与进行中的计算重叠时不打断该计算。Edge 159 实测，动态 import 网络失败后同一 worker 仍会重新请求，不会因此卡死。
- **慢网复测**：本地生产包，Edge CDP 下行 1.6 Mbps、延迟 300 ms、Brotli，屏蔽外部请求。1280×720 三次冷启动中位数与 `d9cff2c` 对比：起始年输入框可见约 1.72 → 1.23 秒；只打开帮助的额外请求 13 → 0；填写 3 秒后计算授時曆 1281 年，点击至结果约 0.10 秒。1280×400 未滚动时评论请求为 0，滚到附近后为 1。非线上实测。MathJax 版本目录随包附带原版 `LICENSE`。
- 测试：`tests/workers/compute.test.js` 加预取的协议与失败重建；e2e 新增 `tests/e2e/loading.spec.js`（未滚动时不请求评论脚本、滚到附近才请求；打开页面时不请求古曆计算分块，聚焦朔閏表输入框后才请求、且不请求现代曆表分块；省流量模式下不请求），连分數测试在外部请求全被屏蔽时检查公式已排版（`mjx-container`）。
- 未做（需另行讨论）：Service Worker 离线缓存；数据表瘦身（阶段 4，现代曆表分块传输仍 1.76 MB）；国内可达的托管（备案后用国内 CDN、香港节点或国内镜像，由作者决定）。均未在国内实测，效果需用国内测速工具确认。

## 发现的问题

已全部迁入 `docs/suspected-bugs.md`。
