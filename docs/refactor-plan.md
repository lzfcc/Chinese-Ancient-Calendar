# 赫赫曆藏 渐进式重构计划

## 1. 现状（基于 origin/kujihhoe，本地 main 为 2021 旧快照，作废）

| 维度                | 现状                                                           | 问题                                                                                                                                                 |
| ------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 构建                | Vite 5 + `?worker` 打包 worker；ESLint+Prettier 已配           | `node`/`npm` 被写进 dependencies；`test` 脚本调用的 vitest 未安装；无 Node 版本锁定                                                                  |
| 核心 `src/Cal`      | ~70 模块 / 3.3 万行，按 astronomy/newmoon/parameter/... 分目录 | 无测试；~490 行注释掉的死代码；`*_ARCHIVE`、`tmp.mjs`、`test*.mjs` 草稿混在源码；Decimal.js 全局 config；大文件（calendars.mjs 200KB、eclipse 73KB） |
| 数据                | DE/VSOP/ELP/章动表 ~7MB，以 `.mjs` 字面量存在                  | 拖慢构建/打包，无生成脚本，无法追溯来源                                                                                                              |
| 前端 `src/Frontend` | 87 个 class 组件，79 处直接 import `src/Cal`                   | 表单/worker/下载逻辑在各组件复制粘贴；worker 异常时 loading 永不结束；说明文案硬编码在 JSX                                                           |
| 工程                | Netlify 托管（README 所述），仓库无 CI、无部署配置             | 上线全靠手动/平台默认                                                                                                                                |
| 协作                | 历法作者 kujihhoe 仍在持续修 `src/Cal`（2025 年起 31 次提交）  | 原地重构必然与上游修复冲突                                                                                                                           |

## 2. 核心策略（已确认）

- **基线**：从 `origin/kujihhoe` 开新分支 `refactor`（或先 fast-forward main，执行时由用户确认）。
- **绞杀者模式（Strangler Fig）**：`src/Cal` **只读、不动**；新建 `src/core/` 逐模块重写结构（不改算法）；通过 `src/engine/` 门面 + 开关在新旧实现间切换，随时回滚。
- **安全网 = 金标准测试 + 差分测试**：先给旧实现拍快照，新实现必须与旧实现**逐位相同**。
- **类型**：不用 TS。`core/` 公共接口写 JSDoc，`tsc --noEmit`（checkJs）在 CI 检查；legacy 不检查。先 warning，稳定后改为 blocking。一行配置即可关闭。
- **UI 后置**：先只把 UI 的 import 改走 engine 门面；class→hooks 重写放到后期单独阶段，靠 Playwright 截图/冒烟测试兜底。
- **发布**：保留 Netlify；新增 GitHub Actions CI；`netlify.toml` 固化构建；PR 预览部署。

```mermaid
flowchart LR
  UI[src/Frontend] --> E[src/engine 门面 + registry]
  W[src/workers] --> E
  E -- legacy --> L[src/Cal 只读]
  E -- core --> C[src/core 新实现]
  T[tests/golden + diff] -. 对比 .-> L
  T -. 对比 .-> C
```

## 3. 不变量（重构红线，写入 AGENTS.md）

1. **不改算法、不改运算顺序**：`a*b/c` ≠ `a/c*b`（浮点），连加顺序、`Math.round/floor` 位置、Decimal 精度配置（precision 64, rounding 4）一律原样保留。
2. **不改领域命名**：`Sc`(干支)、`Newm`(朔)、`Term`(气)、`Acr`(定)、`Avg`(平)、`Deci` 等保持原名，另建术语表解释；只改"工程性"命名（临时变量、文件名、目录）。
3. **输出字符串逐字一致**（含全角空格、`◐`、`+`/`-` 进朔标记）。
4. 新模块必须：纯函数、无模块级可变状态、显式 import、无 console 输出、公共函数有 JSDoc。
5. 重构 PR 不静默改输出。但**鼓励主动挑问题**：全程把疑似 bug 记入 `docs/suspected-bugs.md`，
   每条含：位置、现象、最小复现输入、当前输出、推测正确输出、依据（文献/公式/代码矛盾）、严重度、状态（待核/确认/驳回/已修）。
   分两类：
   - **工程类**（与运算无关，如 worker 无 try/catch 导致异常后 loading 永不结束、lockfile 指向镜像源）——可直接修，单独 PR。
   - **领域类**（历法算法、常数、索引起点等）——必须由人/作者核对后再改，修复走"legacy 修 → 更新快照 → 同步 core"。

## 4. 分阶段计划

阶段间依赖（不是严格串行）：阶段 1 完成后即可上 CI；懒加载只依赖阶段 2，可提前做。

```mermaid
flowchart LR
  P0[0 基线] --> P1[1 快照测试]
  P1 --> P2[2 门面+差分测试]
  P1 --> P7[7 CI/Netlify]
  P2 --> P3[3 迁移 core]
  P2 --> P5[5 Worker/懒加载]
  P2 --> P8[8 文档]
  P3 --> P4[4 数据表外置]
  P3 --> P6[6 UI 重构]
  P5 --> P6
```

### Phase 0 基线与卫生（不碰逻辑）✅ 2026-12-08 完成，实际执行细节见 `docs/refactor-progress.md`

- ✅ 已从 `origin/kujihhoe` 建 `refactor` 分支（上游跟踪 origin/kujihhoe，便于同步作者提交）。
- lockfile 中 resolved 保持指向 `registry.npmmirror.com`（作者在大陆网络环境开发）。其他网络环境安装时，临时替换为本机 registry 再还原，不提交该替换。
- 新增 commit 钩子：husky + lint-staged，对暂存文件执行 `prettier --write` 和 `eslint --fix`。
  暂时只作用于新代码目录（`src/core`、`src/engine`、`tests`、`scripts`），避免整文件重排版与上游冲突；迁移完成后一次性全仓格式化（记入 `.git-blame-ignore-revs`），再扩大范围。
- 本地已验证：`vite build` 16 s 成功。
- `package.json`：移除 `node`/`npm` 依赖；补 `vitest`、`@vitest/coverage-v8`；加 `engines` 与 `.nvmrc`；移除未用的 `@testing-library/jest-dom`（确认后）。
- ESLint/Prettier 配置去冲突（`quotes`/`semi` 规则与 Prettier 重复）；legacy 目录在 lint 中降级为仅报错不报风格。
- 草稿文件（`*_ARCHIVE`、`tmp.mjs`、`hexagram/test.mjs`、`newmoon/test_chunqiu.mjs`）**不移动**（避免与上游冲突），只在 lint/test/build 中排除并登记。

### Phase 1 金标准快照测试（最关键）

- `tests/golden/cases.js`：用例矩阵
  - 每部历法 × {ApplyYear 两端、±1 年、固定种子抽样若干年、提交记录中提到的特例年（如顓頊 15/16 年、建子雨夏 30/31 年）}；
  - 历书（Eph）每部历法抽样年；DE/现代历表抽样年+经纬度；
  - 同余/方程/时间/天文工具函数：README 与 UI 默认值 + 边界值。
- `scripts/golden-record.mjs`：调用 legacy 生成快照 JSON → `tests/golden/__fixtures__/`（按模块分文件，必要时 gzip）。
- `tests/golden/*.test.js`：vitest 读取快照，对 legacy 断言深度相等（证明快照可复现、确定性）。
- 不确定性处理：`Math.random`（仅 hexagram）注入种子或排除；Decimal 全局配置在测试 setup 中锁定。
- `npm run golden:update` 仅在**有意**接受上游变更时使用，PR 中必须说明原因。

### Phase 2 引擎门面与切换开关

> 执行时的调整（2026-12-08）：门面按领域拆分并保留旧函数名；registry、差分测试、JSDoc 类型推迟到阶段 3 第一个模块迁移时加入。详见 `docs/refactor-progress.md`。

- `src/engine/index.js`：稳定 API（`calcNewm`、`calcEph`、`calcNewmDE`、`calcEphModern`、各工具函数…），JSDoc 定义输入/输出类型（`src/engine/types.js` 用 `@typedef`）。
- `src/engine/registry.js`：`{ newmoon: 'legacy' | 'core', ... }` 每模块一行；环境变量 `VITE_ENGINE=legacy` 强制全部回退旧实现。
- `src/workers/*` 与 `src/Frontend/*` 的 79 处直接 import 改为走 engine（纯机械替换，金标准测试 + 冒烟验证）。
- `tests/diff/`：对已迁移模块，同一输入同时跑 legacy 与 core 断言全等；外加 fast-check 随机输入的性质测试（同样只比较新旧一致）。

### Phase 3 逐模块迁移到 `src/core/`（叶子优先）

顺序：`parameter` → `time` → `equation` → `congruence` → `astronomy`（pos/equa_eclp → acrv → mans → moon → lat_rise_dial → eclipse） → `newmoon` → `ephemeris` → `modern` → `guqin`/`hexagram`。
每个模块一个 PR，流程固定：

1. 复制到 `src/core/<module>/`；2. 结构整理（拆大文件、删死代码、去重复、去全局状态、补 JSDoc）；3. 差分测试全绿；4. registry 切到 `core`；5. legacy 保留不删。

- `parameter/calendars.mjs`（200KB）拆为每历法/每系一个文件 + 索引，数据结构加 `@typedef`。
- 公共的 Decimal 配置、干支/数字转换收拢到 `core/shared/`。

### Phase 4 大数据表外置

- 7MB `.mjs` 数据表 → `src/core/data/*.json`（或二进制），worker 内 `import()` 按需加载；补 `scripts/data/` 生成/校验脚本并记录数据来源。
- 金标准测试验证数值逐位一致；CI 输出 bundle 体积对比。

### Phase 5 Worker 协议与主线程减负（实测驱动）

实测（Node 26，UI 默认输入）：主包 2.75 MB（gzip 909 KB）；ExhauDenom 1.5 s、ExhauOrigin 2.2 s 在主线程同步跑；
仅导入同余/天文模块就耗时 1.3 s；8 个 tab 全部同步 import，无懒加载。

- **5a 懒加载（收益最大、零逻辑风险）**：每个 tab `React.lazy` + `Suspense`，大数据表只在用到的 chunk 里加载。
- **5b 统一协议**：一个通用 worker `compute.worker.js`，消息 `{id, fn, args}` → `{id, ok, result | error}`；
  前端 `callWorker(fn, ...args)` 返回 Promise（手写约 40 行，不引 Comlink）。函数白名单 = engine 导出表。
- **5c 迁移重计算**：穷举类（Exhau\*）、演纪、批量天文表、VSOP/ELP 位置先迁；
  轻量函数（< 50 ms）保持同步，避免序列化开销和 UI 闪烁。
- **5d 可取消**：长任务支持 terminate + 重建 worker，“取消”按钮；worker 异常回传，loading 必定结束。
- 结果需可结构化克隆（不能含函数/Decimal 实例）；迁移前用快照测试确认返回值形状。

### Phase 6 UI 重构（后置，单独立项）

- 先加 Playwright（`channel: 'msedge'`）冒烟 + 关键页截图基线。
- 抽 `useWorker`、`useYearRangeForm`、下载 Blob 等共用 hook；按 tab 逐个 class→function。
- 长说明文案移到 markdown（已有 `build-markdown.js` 机制可复用）；`index.css` 按模块拆分。

### Phase 7 工程化与发布

> 执行时的调整（2026-12-08）：不启用 Dependabot（会改写 lockfile 的淘宝源地址）；不单独做上游同步工作流。详见 `docs/refactor-progress.md`。

- GitHub Actions `ci.yml`：install(cache) → lint → typecheck(core) → vitest(unit+golden+diff) → build → bundle 体积报告。
- `upstream-sync.yml`（可选/手动触发）：合并作者新提交后跑 golden，失败即提示"需同步到 core"。
- `netlify.toml`：build 命令、`publish = "dist"`、Node 版本、hashed 资源长缓存头；开启 PR Deploy Preview。
- 轻量 pre-commit（lint-staged 只跑 prettier），Dependabot 每月一次。
- 版本号沿用现有 `主.次.YYMMDD` 方案；更新日志从 README 抽到 `CHANGELOG.md`。

### Phase 8 文档

- `AGENTS.md`（面向 Agent）：目录地图、常用命令、第 3 节不变量、"如何迁移一个模块"、"如何同步上游修复"、"何时允许更新快照"、禁止事项。
- `docs/CONTRIBUTING.md`（面向人，中文）：环境搭建、开发循环、新增一部历法、发布流程、回滚（改 registry 或 `VITE_ENGINE=legacy`）。
- `docs/ARCHITECTURE.md`（含 mermaid）、`docs/GLOSSARY.md`（变量缩写↔历法术语）、`docs/suspected-bugs.md`。

## 5. 上游同步工作流（关键）

作者继续在 `src/Cal` 提交 → 合入 `refactor` → golden 测试失败（预期）→ 确认是有意修复 → `golden:update` → diff 测试指出哪个 core 模块落后 → 把同一修复移植到 core → 全绿。全部迁移完成且作者认可后，再讨论让作者直接改 `src/core`、legacy 进入冻结/删除。

## 6. 风险

- 浮点逐位一致是硬约束：结构调整中任何代数"化简"都可能破坏，差分测试是唯一裁判。
- 快照体积：控制用例数量，大输出 gzip；必要时只存哈希 + 摘要。
- 作者接受度：core 目录风格变化可能让作者不习惯，文档与术语表要先行。
