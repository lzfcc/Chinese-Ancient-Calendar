# 重构进度日志

> 与 `docs/refactor-plan.md` 配套。计划写"做什么"，本文件写"做到哪、为什么这样做、踩过什么坑"。
> **每完成一步都要更新本文件**（人或 Agent 皆同），并与代码改动放在同一个提交里。

## 当前状态

| 阶段                    | 状态   | 备注                     |
| ----------------------- | ------ | ------------------------ |
| 0 基线与卫生            | 完成   | 见下方"阶段 0 清单"      |
| 1 金标准快照测试        | 未开始 |                          |
| 2 引擎门面与差分测试    | 未开始 |                          |
| 3 逐模块迁移 `src/core` | 未开始 |                          |
| 4 大数据表外置          | 未开始 |                          |
| 5 Worker 与主线程减负   | 未开始 |                          |
| 6 UI 重构               | 未开始 |                          |
| 7 CI 与 Netlify         | 未开始 |                          |
| 8 文档                  | 未开始 | `AGENTS.md` 已有最小入口 |

**下一步**：阶段 1 金标准快照测试（见 `docs/refactor-plan.md`）。

## 已确定的决策

| 日期       | 决策                                                                            | 理由                                              |
| ---------- | ------------------------------------------------------------------------------- | ------------------------------------------------- |
| 2026-12-08 | 基线为 `origin/kujihhoe`，在 `refactor` 分支上工作；`main`（2021 快照）弃用     | `kujihhoe` 领先 `main` 563 个提交，是线上实际代码 |
| 2026-12-08 | 绞杀者模式：`src/Cal` 只读，新实现写在 `src/core`，通过 `src/engine` 切换       | 作者仍在持续修改 `src/Cal`，原地重构会不断冲突    |
| 2026-12-08 | 逻辑不变以金标准快照 + 差分测试保证，新旧输出逐位一致                           | 浮点运算顺序敏感，只有测试能裁判                  |
| 2026-12-08 | 不用 TypeScript；`src/core` 公共接口用 JSDoc + checkJs                          | 作者非专业开发者，TS 过重；但需要基本类型约束     |
| 2026-12-08 | UI 后置：先只改 import 走门面，class→hooks 另立阶段                             | 降低风险，核心先有测试保护                        |
| 2026-12-08 | 保留 Netlify，新增 GitHub Actions CI                                            | 现有托管可用，只缺自动检查                        |
| 2026-12-08 | 疑似 bug 记入 `docs/suspected-bugs.md`；工程类可直接修，领域类须人工核对        | 维持输出不变，但不放过问题                        |
| 2026-12-08 | lockfile 保持淘宝源 `registry.npmmirror.com`                                    | 作者在大陆网络环境，访问 npm 官方源不畅           |
| 2026-12-08 | commit 钩子：husky + lint-staged（prettier + eslint --fix），暂只覆盖新代码目录 | 避免对旧文件整文件重排版、与上游冲突              |
| 2026-12-08 | Worker：先做 tab 懒加载，再用通用 worker 迁移重计算（> 50 ms）                  | 见下方"实测数据"                                  |

## 待定决策

- **文件后缀统一为 `.js`**（建议在阶段 2 建 `src/core` 时执行）：根 `package.json` 加 `"type": "module"`；
  `src/documents/build-markdown.js` 改为 `import` 写法（否则会报错）；新代码一律用 `.js`/`.jsx`；
  ESLint 配置改回 `eslint.config.js`；`src/Cal` 旧文件不改名（避免与上游冲突，最终会被 `src/core` 取代）。
  背景：`.mjs` 来自 `src/Cal` 早期作为独立 Node 包（`node print.mjs`）运行，而那个 `package.json` 未声明 `"type": "module"`。

## 阶段 0 清单

- [x] 从 `origin/kujihhoe` 建 `refactor` 分支（上游跟踪 `origin/kujihhoe`，便于合入作者提交）
- [x] 安装依赖、`vite build` 成功（16 s）
- [x] 计划与进度文档入库（`docs/`），`AGENTS.md` 最小入口
- [x] `package.json`：移除误加的 `node`、`npm` 依赖；移除未使用的 `@testing-library/jest-dom` 与 `src/Frontend/setupTests.js`；
      移除 ESLint 9 下不再使用的 `eslint-plugin-import`、`eslint-plugin-jsx-a11y`、`eslint-plugin-prettier`、`prettier-eslint`
- [x] vitest 3：`npm test`（单次运行）、`npm run test:watch`、`npm run test:coverage`；配置在 `vite.config.js` 的 `test` 段
- [x] `tests/smoke.test.js`：验证旧核心的确定性（重复/穿插调用结果一致），是阶段 1 快照测试的前提
- [x] `engines.node >= 22.22.1`（lint-staged 17 的要求）；`.nvmrc` = 24（LTS）
- [x] `.gitignore`：删除 `package-lock.json` 一行（该文件实际已被跟踪）
- [x] ESLint 9 flat config：
  - `eslint.config.mjs`：新代码（`src/core`、`src/engine`、`tests`、`scripts`、根目录配置文件），`@eslint/js` recommended + react + react-hooks + `eslint-config-prettier`；`npm run lint`，失败即阻断
  - `eslint.legacy.config.mjs`：旧代码（`src/Cal`、`src/Frontend`、`src/workers`），仅 recommended（bug 类）规则，忽略数据表与草稿文件；`npm run lint:legacy`，只报告
  - 风格完全交给 Prettier（沿用原 `.prettierrc`）；删除 `.eslintrc.json`
- [x] husky 9 + lint-staged 17：`.husky/pre-commit` 对暂存的新代码文件执行 `eslint --cache --fix` 与 `prettier --write`，
      md/json 只跑 prettier。已验证：格式问题自动修正；`no-undef` 等错误阻止提交
- [x] `npm run format`：手动格式化新代码目录与 `docs/`
- [x] README"开发者说明"：WebPack → Vite；安装步骤改为当前命令
- [x] `scripts/lockfile-registry.mjs`：非大陆网络下增删依赖的辅助脚本（见"环境备忘"）
- [x] 验证：`npm run lint`、`npm test`、`npm run build`（13.9 s）均通过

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

lockfile 中的地址必须保持 `https://registry.npmmirror.com/`，integrity 必须是 sha512。用 `scripts/lockfile-registry.mjs`：

```shell
REG=https://packagefeedproxy.microsoft.io/npm/   # 本机可用的 registry，以 / 结尾
node scripts/lockfile-registry.mjs local  $REG   # 淘宝源 → 本机 registry
npm ci                                           # 或 npm install <pkg> / npm uninstall <pkg>
node scripts/lockfile-registry.mjs mirror $REG   # 还原；提交前必须执行
```

`mirror` 会处理两个坑（2026-12-08 实际遇到）：

- 微软代理会把新包解析到其后端 Azure Artifacts 地址（`ms-feed-*.pkgs.visualstudio.com/.../npm/registry/...`），脚本会改写为淘宝源地址；
- 该后端只返回 **sha1** integrity，脚本会下载 tarball，先用 sha1 校验，再算出 sha512 替换。

脚本最后会检查：仍有非淘宝源地址或 sha1 即报错。

### 其他

- 跨盘移动目录不要用 PowerShell `Move-Item`，会静默丢文件；用 `robocopy /E`。
- `npm` 11 会提示部分包的安装脚本未运行（如 `esbuild`），不影响使用。

## 发现的问题（待转入 `docs/suspected-bugs.md`）

- 【工程】worker 消息处理没有 try/catch，计算抛错时前端 loading 永不结束。
- 【工程】`src/Frontend/reportWebVitals.js` 使用 `getCLS` 等 web-vitals v1 API，而依赖是 v3（已改名为 `onCLS`）。目前调用时未传回调，所以不会报错，但该文件实际无效。
- 【工程·已修】`package.json` 把 `node`、`npm` 列为运行时依赖，安装时会额外下载一份 Node 二进制。
- 【工程·已修】旧 `npm run lint` 实际未检查任何源码（见"实测数据"）。
- 【观察·低】79 处数字字面量超过双精度位数（如 `mans.mjs:454` 的 `17.833333333333333`），JS 解析时截断。
  已确认没有直接传给 `big()`/Decimal 的情况，因此不影响高精度计算；只是写出的位数比实际生效的多。
  若将来某处需要 Decimal 高精度常数，必须写成字符串。
