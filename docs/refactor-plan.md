# 赫赫曆藏 渐进式重构计划

## 1. 现状（基于 origin/kujihhoe，本地 main 为 2021 旧快照，作废）

| 维度                      | 现状                                                           | 问题                                                                                                                                                 |
| ------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 构建                      | Vite 5 + `?worker` 打包 worker；ESLint+Prettier 已配           | `node`/`npm` 被写进 dependencies；`test` 脚本调用的 vitest 未安装；无 Node 版本锁定                                                                  |
| 核心 `src/Cal`            | ~70 模块 / 3.3 万行，按 astronomy/newmoon/parameter/... 分目录 | 无测试；~490 行注释掉的死代码；`*_ARCHIVE`、`tmp.mjs`、`test*.mjs` 草稿混在源码；Decimal.js 全局 config；大文件（calendars.mjs 200KB、eclipse 73KB） |
| 数据                      | DE/VSOP/ELP/章动表 ~7MB，以 `.mjs` 字面量存在                  | 拖慢构建/打包，无生成脚本，无法追溯来源                                                                                                              |
| 前端 `src/app/components` | 87 个 class 组件，79 处直接 import `src/Cal`                   | 表单/worker/下载逻辑在各组件复制粘贴；worker 异常时 loading 永不结束；说明文案硬编码在 JSX                                                           |
| 工程                      | Netlify 托管（README 所述），仓库无 CI、无部署配置             | 上线全靠手动/平台默认                                                                                                                                |
| 协作                      | 历法作者 kujihhoe 仍在持续修 `src/Cal`（2025 年起 31 次提交）  | 原地重构必然与上游修复冲突                                                                                                                           |

## 2. 核心策略（已确认）

- **基线**：从 `origin/kujihhoe` 开新分支 `refactor`（或先 fast-forward main，执行时由用户确认）。
- **绞杀者模式（Strangler Fig）**：`src/Cal` **只读、不动**；新建 `src/calc/core/` 逐模块重写结构（不改算法）；通过 `src/calc/engine/` 门面 + 开关在新旧实现间切换，随时回滚。
- **安全网 = 金标准测试 + 差分测试**：先给旧实现拍快照，新实现必须与旧实现**逐位相同**。
- **类型**：不用 TS。`core/` 公共接口写 JSDoc，`tsc --noEmit`（checkJs）在 CI 检查；legacy 不检查。先 warning，稳定后改为 blocking。一行配置即可关闭。
- **UI 后置**：先只把 UI 的 import 改走 engine 门面；class→hooks 重写放到后期单独阶段，靠 Playwright 截图/冒烟测试兜底。
- **发布**：保留 Netlify；新增 GitHub Actions CI；`netlify.toml` 固化构建；PR 预览部署。

```mermaid
flowchart LR
  UI[src/app/components] --> E[src/calc/engine 门面 + registry]
  W[src/app/worker] --> E
  E -- legacy --> L[src/Cal 只读]
  E -- core --> C[src/calc/core 新实现]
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
  暂时只作用于新代码目录（`src/calc/core`、`src/calc/engine`、`tests`、`scripts`），避免整文件重排版与上游冲突；迁移完成后一次性全仓格式化（记入 `.git-blame-ignore-revs`），再扩大范围。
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

- `src/calc/engine/index.js`：稳定 API（`calcNewm`、`calcEph`、`calcNewmDE`、`calcEphModern`、各工具函数…），JSDoc 定义输入/输出类型（`src/calc/engine/types.js` 用 `@typedef`）。
- `src/calc/engine/registry.js`：`{ newmoon: 'legacy' | 'core', ... }` 每模块一行；环境变量 `VITE_ENGINE=legacy` 强制全部回退旧实现。
- `src/app/worker/*` 与 `src/app/components/*` 的 79 处直接 import 改为走 engine（纯机械替换，金标准测试 + 冒烟验证）。
- `tests/diff/`：对已迁移模块，同一输入同时跑 legacy 与 core 断言全等；外加 fast-check 随机输入的性质测试（同样只比较新旧一致）。

### Phase 3 逐模块迁移到 `src/calc/core/`（叶子优先）

顺序：`parameter` → `time` → `equation` → `congruence` → `astronomy`（pos/equa_eclp → acrv → mans → moon → lat_rise_dial → eclipse） → `newmoon` → `ephemeris` → `modern` → `guqin`/`hexagram`。
每个模块一个 PR，流程固定：

1. 复制到 `src/calc/core/<module>/`；2. 结构整理（拆大文件、删死代码、去重复、去全局状态、补 JSDoc）；3. 差分测试全绿；4. registry 切到 `core`；5. legacy 保留不删。

- `parameter/calendars.mjs`（200KB）拆为每历法/每系一个文件 + 索引，数据结构加 `@typedef`。
- 公共的 Decimal 配置、干支/数字转换收拢到 `core/shared/`。

#### 开工前准备（2026-12-15 评估）

已具备：金标准 849 项（覆盖各工具默认输入与每部历的抽样年）、按领域拆分的引擎门面、`tests/architecture.test.js` 限制界面只走门面、CI、`src/Cal` 原地整理第 1、4、5 步，作者审阅 R01–R52 已处理（R17 精度修正除外）。

开工前还缺：

1. **切换与差分设施**（✅ 2026-12-15 完成，与 `time` 迁移同批，见 `docs/refactor-progress.md`）：`src/calc/engine/registry.js` 与 `VITE_ENGINE=legacy`；`tests/diff/` 的运行器（同一输入同时跑 legacy 与 core，逐位比较，含抛错）；随机输入生成（fast-check，按「环境备忘」的 lockfile 流程安装）；`src/calc/core` 的 checkJs 接入 CI（先 warning）。金标准只覆盖界面默认值，差分测试的随机输入才是迁移的主要保障。
2. **与作者约定上游同步方式**：作者仍在改 `src/Cal`（2026-12-14 还直接改了 `eclipse.mjs`）。绞杀者模式下，已迁移模块的每次上游修复都要再移植到 core。建议：某模块迁移并切到 core 后，作者改该模块时直接改 `src/calc/core`，`src/Cal` 对应文件冻结；未迁移的照旧。须作者同意（可写入 `docs/author-review.md`）。
3. **起步模块按作者近期改动选**（2026-12-15 统计作者在 `src/Cal` 各文件的提交；2024-05-19 的 `24913e6` 是全仓重新 lint，不算实质改动）：
   - 2025 年以来未动：`time`（除 `era.mjs`）、`equation`、`congruence`、`hexagram`、`modern`、`astronomy` 的 `pos_*`、`equa_eclp`、`moon_lon_lat`、`astr_const`、`ephemeris/luck.mjs`。
   - 2025 年动过、近半年未动：`guqin`、`acrv`、`bind`、`lat_rise_dial`、`astronomy/mans`、`eph`、`newm_de`、`terms`、`newm_shixian`、`newm_quar`（2025 年 12 次）。
   - 近半年仍在改：`eclipse`（2026-12-14）、`newmoon/index`、`newm`、`calendars`、`constants`。
   - 顺序：`time` 试点 → `equation`、`congruence`（两者互相引用，可同批）→ `hexagram` → `modern` → `guqin` → `astronomy` 中未动的部分 → 其余。最后做仍在改的几个，并先与作者约定（第 2 条）。冷模块大多也是依赖树的叶子，与原定「叶子优先」一致。（2026-12-16：`time`、`equation`、`congruence` 已完成迁移与修正）
   - 依赖未迁移模块时，core 直接 import `src/Cal`（只读），不为此改 `src/Cal`。
4. **开关按「迁移单元」而不是按 `src/Cal` 文件**：迁移中会拆分、合并文件，开关以门面导出的函数组为单位（一个单元对应 `src/calc/engine/<领域>.js` 中的一组函数），`src/calc/engine/registry.js` 记录每个单元用 `legacy` 还是 `core`。切换写在门面里（静态 import 两边，按开关选），不在各处写条件 import；正式构建用 Vite 的 `define` 常量让未选中的一边被摇树去掉，避免两份代码都进包。差分测试直接 import 两边，不经开关。注意：开关只影响经门面的调用；未迁移的 `src/Cal` 模块内部仍调用旧实现，旧文件要到所有依赖者迁完才能删。
5. **R17 精度修正的先后**：会改结果，宜在 legacy 中做完（快照对比直观），再迁移受影响的 `equation`、`congruence`；或迁移时跳过这两个模块。不要在迁移的同一个 PR 中改精度。（2026-12-15 起用户决定：精度修正随迁移进行，同一 PR 内分开提交——先逐位相同地迁移，再单独提交修正并逐条核对结果变化，见 `docs/refactor-progress.md`。）
6. **目录分层**（在第 1 条之前单独提交一次；✅ 2026-12-15 完成，见 `docs/refactor-progress.md`「阶段 3：目录分层」）：网站没有后端，所有计算都在浏览器（主线程或 worker）中运行；问题是计算层与界面层在 `src/` 下并列混放。目标结构仍为一个 npm 包：

   ```
   src/
     calc/              计算层：不依赖 DOM、React，可在 Node、worker 中运行
       legacy/          现 src/Cal（只读，最后移动）
       core/            新实现
       engine/          门面与开关表 registry
       format/          现 workers/main.mjs、print.mjs 的输出拼装
       data/            阶段 4 外置的数据表
     app/               界面层
       components/      现 Frontend（含 ui/）
       worker/          worker 入口与调用通道（现 workers/client.js、compute*.js）
       locales/  styles/  partials/
       main.jsx         现 index.jsx（index.css 并入 styles/）
     docs/              说明文档站（现 documents、docs.js）
   ```

   - 边界由 `tests/architecture.test.js` 检查：`app` 只能 import `calc/engine`；`calc` 不得 import `app`、React 或 DOM。将来计算层要单独发布或在 Node 中批量算表时不必再拆。
   - 暂不拆成 npm workspaces：只有一个应用，拆包只增加构建与 lockfile 负担；分层在目录与测试上做到位，需要时再拆。
   - 时机：在阶段 3 第一个 PR 之前做，使 `core` 从一开始就在最终位置，避免迁移后再整体移动。这次只移动 `engine`、`core`、`workers`、`Frontend`、`locales`、`styles`、`partials`、`documents` 等，同步更新路径别名、`lint-scope.js`、`vite.config.js`、`lint-staged`、CI、测试与文档中的路径；不改任何计算，金标准、端到端测试与包体积应完全不变。
   - `src/Cal` 本次不动：作者仍在修改，移动会给他的合并与本地路径（`Cal/…` 别名）带来冲突。待大部分模块迁出并与作者约定后，再移到 `calc/legacy` 或直接删除。

### Phase 4 大数据表外置

- 7MB `.mjs` 数据表 → `src/calc/core/data/*.json`（或二进制），worker 内 `import()` 按需加载；补 `scripts/data/` 生成/校验脚本并记录数据来源。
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

#### 6+ 界面工程品质（持续优化，不做整体重设计）

原则：保留作者的视觉风格（配色、字体、图片、整体版式），改进结构、交互一致性与可访问性。每次只解决一个可感知的问题，单独提交。

- **样式技术**：继续用普通 CSS（`src/app/styles/*.css`），不引入 CSS-in-JS、Tailwind 或预处理器——作者非 CS 专业，直接改 `.css` 最易理解。
  - 颜色、间距、字号、圆角逐步收拢为 CSS 变量（`base.css` 的 `:root`）。
  - 新代码不写内联 `style`，用语义化 class（如 `.form-error`、`.result-table`）。
  - 在 `docs/` 写一页简短的"界面约定"，供作者与后续 Agent 遵循。
- **交互一致**：所有工具统一为"输入 → 按钮 → 状态/错误 → 结果"；错误就地显示，计算中禁用重复提交，结果区位置固定。
- **可访问性（优先）**：
  - 自写下拉菜单（`SingleSelectMenu`、`MultiSelectMenu`）改为原生 `<select>`，或补齐键盘操作与 ARIA；可点击元素一律用 `<button>`。
  - 保留清晰的 `:focus-visible`；检查灰色文字的对比度；尊重 `prefers-reduced-motion`。
  - 结果表格补 `<caption>` 或可读标题。
- **导航与文案长度**：tab 用短标签（英文如 `New Moons`、`Almanac`、`Qin`），完整名称放在面板标题或 `title`/`aria-label`；单个 tab 不断行，窄屏时整排换行或横向滚动，不靠缩小字号。
- **宽表格与移动端**：历表、律表不硬塞进手机屏幕；表格外层加横向滚动区域，必要时固定首列或表头。
- **字体与语言**：由 `lang` 控制字形；中文界面的 `ko-KR` 属作者审美选择（R18）可保留，英文界面须为 `lang="en"`。
- **外部依赖**：MathJax 只在需要公式的工具中按需加载；外链图片、统计、评论区日后考虑本地化或延迟加载（统计与隐私属站点主人决定）。
- **工具说明**：每个工具标题后加「?」按钮（`ui/Help.jsx` 的 `ToolHeading`），点击在标题下方展开说明，再点收起；不用悬浮提示（手机无法悬停，说明含公式与例子）。内容分用途、输入、方法/公式、例、出处；公式取自计算代码，例子须实际运行验证，出处须可查，不确定处交作者核对。
- **取文案的方式**（2026-12-09 已完成，取代先前「`i18n.translate(命名空间, 键)`」的设想）：一个 tab 一个命名空间，命名空间来自 context。
  - tab 入口声明一次：`<TabText namespace="equation">`（`ui/i18n.jsx`），该 tab 的文字与说明首次打开时才加载。
  - 组件中：`const i18n = useI18n(); i18n.translate("sn1Title")`，按「本 tab → common」查找；不用单字母 `t` 等简写，不 import 文案文件。不在 tab 内的部分只看到 common。
  - 工具说明按键名自取：`<ToolHeading title={i18n.translate("sn1Title")} help="sn1" />`。
  - 测试：两种语言键与占位符一致、无缺键与无用键；tab 目录即命名空间，目录下文件用到的键须在本 tab 或共用文案中；tab 文案不得与共用文案重名；说明键须存在。
- **文案文件格式**（2026-12-09 已完成）：每个命名空间、每种语言一个 `src/app/locales/<语言>/<命名空间>.yaml`，`text` 段为界面文字，`help` 段为工具说明（`|` 文字块，长文自然书写、可写注释）；构建时由 Vite 插件转成 JS，网页不带 YAML 解析器。不再有 `messages.js`。共用文字随首屏加载，各 tab 的文字随 tab 懒加载。写法见 `src/app/locales/README.md`。
- **验证**：Playwright 在中、英文 × 桌面、手机宽度下截图回归；改动前后对比，非预期的视觉变化不合入。

#### 6+ 计算工具的可视化与自解释（试点中）

目标：逐个检查各 tab 的计算工具。让用户不读说明也能判断求什么、每个字段填什么、结果怎么看。优先让输入呈现数学结构，让图解解释变量关系或结果；不为每个工具强加图。默认结构化录入，适合批量的工具保留显式粘贴入口，共用一份表单数据。

| 当前输入                               | 建议交互                                                                                                                                                                |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 晷长定冬至：一个框填六个值             | 固定三行，每行「日数」「晷长」两框；用观测顺序编号，不要求用户自己数到六。                                                                                              |
| 演纪上元、入元年：`12+7540/16900` 等   | 一组「干支序数 + 小餘 / 分母」，运算符由界面显示；只填干支序数仍有效。允许省略整组分数，但只填其中一项时就地提示。                                                      |
| 孙子定理、招差三：成对列表             | 每行一组「餘数／模数」或「x／y」，整行增加或删除；沿用现有最少项数、上限和顺序。                                                                                        |
| 二分迭代法：一个框填从高次到低次的系数 | 把输入框嵌入方程，直接显示各项的 `x`、上标和 `= 0`；由最高次方决定显示哪些项，不让用户手填每项指数。查找区间显示固定端点 `0` 和可填的另一端点。长系数列表仍可批量贴上。 |
| 芻童垛：顶部尺寸和层数是单独的数字     | 用实时斜视图画出顶层和逐层增宽加长的关系；仅画适合按格展示的小型整垛。图示上限与计算上限独立，不能画仍能计算。                                                          |
| 局部函数图、插值、观测点、同余周期     | 按工具试用局部曲线、散点与求值点、观测点与极值、周期刻度等；先确保图确实解释所选条件或结果，再推广。                                                                    |
| 前若干项、差分、最大公因数等           | 没有更直观的公式或图示时，每行一值并标明序号或阶数；可增加、删除和批量粘贴。原来已有清楚标签的单值输入不拆。                                                            |
| 琴位序列等带领域记法的长文本           | 暂保留文本入口；它有省略、括号、指法记号等语义，不当作普通数字列表拆。                                                                                                  |

- **日常录入**：复用 `ui/Field.jsx`；相关字段有可见标签和组名，适合用 `fieldset` / `legend`。手机窄屏换行，不横向滚动。增加后聚焦新行首框，删除后聚焦邻行或「新增」按钮；不因输入位数自动跳框。错误指出行和字段，例如「第 2 組的模數須爲正整數」，保留已填数据。新文案进原有双语命名空间。
- **用界面表达数学结构**：有明确公式的工具，优先把数字框放进公式、比例或区间；形状本身能帮助理解时，用有上限的图示；可变点对用表格或成对行，不强套公式。帮助说明用途、适用条件和例子；精度提示只说明用户能观察到的舍入、位数或输入限制，不列代码库和内部类型。
- **图和标记不抢主操作**：图是辅助阅读，有文本结果作后备；无法可靠绘制、规模过大时不挡计算。采样图不是证明，不据图断言无根或有唯一根。精度小印用淡金细边、低对比轮廓，不加常驻文字也不画成主操作按钮；仍保留可点按、可聚焦的说明入口。
- **批量录入**：动态列表提供显式「批量粘贴」，优先兼容该工具现有写法；成对列表可明确支持表格复制出来的制表符列与换行。展示分列结果并显式应用；遇到空项、列数错误、超限时提示位置，不丢项、不截断、不覆盖当前表单。固定表单首批不必新增批量入口。
- **计算边界**：表单保持原始字符串，沿用各工具现有的数值转换，不给精确输入新增 `Number()` 中转。提交时在界面层按原顺序组装现有参数：例如晷长传六元素数组、招差三传点对数组、孙子仍传同余式字符串。沿用 engine 门面、worker 调用、输入上限及计算层校验；不改 `src/Cal`、公式或结果展示。
- **推进方式**：先完成「招差」已有试点的展示与验证，再试孙子定理的动态成对行与批量入口；随后按 tab 逐批扩展到同餘、曆法／天文、琴律等。每批用既有示例核对计算结果、图示边界、键盘和手机窄屏；重复两次后再抽取共用组件。不依赖下一批 Cal 迁移，最后作为独立前端 PR。
- **另行验证的能力扩展**：二分法的两个自由端点和局部函数图已做设计原型；图应让用户看到选定区间和求得的根。开放第二个端点不是纯 UI 改动，需单独验证变号前提、端点恰为根及同号区间，不借本轮普遍修改算法。
- **参考**：[W3C 表单控件分组](https://www.w3.org/WAI/tutorials/forms/grouping/)说明如何为相关字段提供语义分组；[GOV.UK 日期输入模式](https://design-system.service.gov.uk/patterns/dates/)示范将一个有固定结构的值拆成带标签的字段。

#### 6++ CSS 整理（待做；2026-12-09 审查结论）

继续用普通 CSS，不换技术。审查范围：`src/app/styles/*.css`，207 条规则（postcss 解析 + 人工通读）。按"改后页面是否变化"分三类，**依次**进行，每类单独提交。

**A. 纯清理（页面不变；用改动前后截图逐像素对比验证）**

- 同一规则内重复的属性：`body` 的 `margin`、`-webkit-font-smoothing`、`-moz-osx-font-smoothing` 各两次；`table` 的 `border-collapse`、`footer` 的 `text-align` 各两次。
- `--serif` 字体栈中 Adobe Garamond Pro … Palatino Linotype 一段整体重复。
- 无人使用的类（全仓库含 HTML、文档均无引用）：`MoonEquaMans`、`MoonMansNote`、`lati-yang`、`lati-yin`、`updot1`、`dndot1`、`EclipseMon`。注意：`SunHoriLon`、`MarsEquaLat` 等约 40 个类由程序按"行星名 + 字段名"动态生成，**在用，不能删**。
- 注释掉的样式 17 段（`strong`、`.table-vertical`、备用封面图等）。
- 过时写法：`-webkit-transition`（现代浏览器只需 `transition`）、`-webkit-overflow-scrolling: touch`（iOS 13 起无效）、与 `overflow-wrap` 并存的旧名 `word-wrap`。保留 `-webkit-text-emphasis-*`（Safari 仍需前缀）。
- 不起作用的声明：表格元素上的 `overflow`（`table { overflow: scroll }`、`article table { overflow: hidden }`）、无定位元素上的 `z-index`、`td` 上的 `margin-top` 与 `width: fit-content`。
- 重构中新增的重复：`.section-select-container`、`.section-select` 同时出现在 `layout.css` 与 `components.css`，合并到一处。

**B. 明显缺陷（修后有小的视觉变化，属改善；涉及作者样式，先经作者确认）**

- `.Deci64` 的 `va(--codesans)` 拼写错误，精度标记从未用上等宽字体（已在 `docs/author-review.md` R22）。
- `overflow: scroll` 共 7 处（`body`、曆表、日历格等）：无论内容多少都显示滚动条，Windows 上会出现空的灰色滚动条，`body` 上还有常驻的横向滚动条。改为 `overflow: auto`。
- `body` 被设为滚动容器（`display: flex; height: 100vh; overflow: scroll`），页面不是由文档本身滚动，影响浏览器记住滚动位置、锚点跳转、移动端地址栏收起等。tab 栏的吸顶依赖这一结构，修改时须连同吸顶一起测试。
- 字体名错误：`Trebuchet` 应为 `"Trebuchet MS"`；`NotoSansCJKKr`、`NotoSansCJKSC`、`PingFangSC` 等无空格写法不是有效字体名，不会匹配（同栈中的正确写法已生效，删除即可）。
- 待新增到审阅表：除 R22 外，`overflow` 与 `body` 滚动两项请作者确认后再改。

**C. 结构性改进（可选，有需要时再做）**

- 颜色变量命名混合"用途"与"颜色名"（`--letterred` / `--red`），可补一份说明或逐步改为用途命名。
- `button.button4-1` 至 `button4-8` 共 14 条规则只差一个颜色，可改为一条规则 + 每个按钮设一个 CSS 变量。
- 单位：以 `em` 为主（269 处），另有 44 处 `px`，其中 `3.5px`、`2.5px` 半像素边框在普通屏幕上发虚。
- 固定宽度（如 `article { width: 850px }`）改为 `max-width`，避免手机上横向滚动。
- `hyphens: auto` 对中文无效，可删除。

**验证方法**：中、英文 × 桌面（1400、1190 px）与手机（400 px）宽度下，用 Playwright 截取首页、各 tab、`docs.html`，与改动前逐像素比较。A 类必须零差异；B 类只允许预期位置的差异。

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

作者继续在 `src/Cal` 提交 → 合入 `refactor` → golden 测试失败（预期）→ 确认是有意修复 → `golden:update` → diff 测试指出哪个 core 模块落后 → 把同一修复移植到 core → 全绿。全部迁移完成且作者认可后，再讨论让作者直接改 `src/calc/core`、legacy 进入冻结/删除。

## 6. 风险

- 浮点逐位一致是硬约束：结构调整中任何代数"化简"都可能破坏，差分测试是唯一裁判。
- 快照体积：控制用例数量，大输出 gzip；必要时只存哈希 + 摘要。
- 作者接受度：core 目录风格变化可能让作者不习惯，文档与术语表要先行。
