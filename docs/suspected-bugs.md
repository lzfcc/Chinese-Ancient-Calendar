# 疑似问题清单

重构过程中发现的问题。**重构改动本身不修改输出**；这里的问题按下表分类处理：

- **工程**：与历法运算无关，可直接修，单独提交，并同步更新金标准快照。
- **领域**：涉及算法、常数、借表等历法判断，须作者或懂行的人核对后再改。
- **观察**：暂不需要处理，记录备查。

状态：待核 / 已确认 / 已驳回 / 已修复。

每条请写清：位置、现象、复现输入、当前输出、推测原因、依据、能否被用户碰到。金标准快照中的对应用例 ID 可直接用来复现。

## 汇总

| #   | 类别 | 用户能否碰到 | 状态   | 摘要                                                                                   |
| --- | ---- | ------------ | ------ | -------------------------------------------------------------------------------------- |
| 1   | 领域 | 能           | 已修复 | `Yukuo` 曆月离表借用自身，无限递归，整个适用年代都算不出朔閏表                         |
| 2   | 工程 | 能           | 已修复 | 朔閏表"保存爲 .md 文件"中每年标题行为 `[object Object]`                                |
| 3   | 工程 | 能           | 已修复 | `WhiteAccumList` 界面多传了一个 `this` 参数，入轉、朔望月错位                          |
| 4   | 工程 | 能           | 已修复 | `MeasureSols` 必然报错：`b86bdbc` 改了 `Interpolate3_big` 的签名，调用方未同步         |
| 5   | 待定 | 能           | 已修复 | 琴律"徽间音"选调式 15、16、17、19 时抛 TypeError                                       |
| 6   | 工程 | 否           | 已修复 | `outputFile` 模式 2（曆書打印）必然抛错                                                |
| 7   | 工程 | 否           | 已修复 | 3 个已下线工具的组件文件仍在，2 个未被引用的方程组件                                   |
| 8   | 工程 | 否           | 已修复 | worker 无 try/catch，出错后页面一直停在「计算中」（阶段 5b 统一 worker 后彻底解决）    |
| 9   | 工程 | 否           | 已修复 | `reportWebVitals.js` 用 web-vitals v1 API，而依赖是 v3                                 |
| 10  | 观察 | 否           | —      | 79 处数字字面量超过双精度位数，解析时被截断                                            |
| 11  | 工程 | 能           | 已修复 | 朔閏表只填一个年份时没有任何结果（2026-12-09 热修）                                    |
| 12  | 领域 | 能           | 已修复 | 日月食工具判断季节的循环在第一轮就 `break`                                             |
| 13  | 工程 | 能           | 已修复 | `Sn3` 整数答案显示为 `9.999…`（乘舍入倒数而非直接除）                                  |
| 14  | 工程 | 能           | 待核   | `Node2Cycle` 分数路径中间溢出 2⁵³，给出错误分数                                        |
| 15  | 工程 | 能           | 待核   | `Regression` 默认输入的分数分母溢出；小数路径未用高精度库                              |
| 16  | 领域 | 能           | 已修复 | `Sunzi` 小数输入结果可疑；余数与定母过滤后可能错位                                     |
| 17  | 领域 | 能           | 已修复 | `Leng2Fret("1")` 返回 8 徽；两处徽位表不一致                                           |
| 18  | 领域 | 能           | 已驳回 | `Meantone` 1/3 模式上生、下生同底数 2.4                                                |
| 19  | 工程 | 能           | 已修复 | `Position2Pitch` 宮弦頻率参数未使用；注释"減純五度"与代码不符                          |
| 20  | 工程 | 能           | 已修复 | `HighEqua1` 只在 0 到估根之间查找，界面未说明                                          |
| 21  | 工程 | 能           | 已修复 | `MeasureSols` 首个晷长短于末个时收敛到端点（一半输入结果错误）；两端相等时报错         |
| 22  | 工程 | 能           | 已修复 | `Jd2DatePrint` 负儒略日的星期显示为 undefined                                          |
| 23  | 工程 | 能           | 已确认 | P2：worker 创建或发送消息同步失败后，计算状态不结束                                    |
| 24  | 工程 | 否           | 已确认 | P2：新 worker 被两套 lint 配置同时忽略，CI 与提交钩子存在检查盲区                      |
| 25  | 工程 | 能           | 已确认 | P2：琴律新校验拒绝旧实现支持的 `.5` 等合法小数                                         |
| 26  | 工程 | 能           | 已确认 | P2：琴律已计算表格的表头不随语言切换更新                                               |
| 27  | 领域 | 能           | 待核   | 唐宋演紀（`OriginModulo`）默認開禧曆數據得元數 393，《數書九章》爲 402                 |
| 28  | 工程 | 能           | 待核   | `Sunzi` 同餘式組無解時不報錯，仍給出解                                                 |
| 29  | 工程 | 能           | 待核   | `jd2Date` 曆法分界未加 0.5：儒略日 2299160.5–2299161 顯示爲不存在的 1582-10-05         |
| 30  | 工程 | 能           | 待核   | 夜籌更點「宋以後內中」在明前 10 刻至日出前 10 刻之間顯示負的「攢點後」刻數             |
| 31  | 工程 | 能           | 已修复 | 徽位音選「新法密率」時死循環，頁面卡死                                                 |
| 32  | 工程 | 能           | 已修复 | 減字譜用徵弦時八度點錯誤（減 498.045 音分的浮點誤差）                                  |
| 33  | 工程 | 能           | 待核   | `HighEqua1` 根恰在估根處時找不到該根                                                   |
| 34  | 工程 | 能           | 待核   | 窮舉參數（`ExhauConst`）只試 20000 步，遠小於界面所示的搜索範圍                        |
| 35  | 领域 | 能           | 待核   | 歲實朔實消長：現代歲實變化係數與 `modernConsts` 差十倍；聖壽萬年累積與正負號基準年不一 |
| 36  | 工程 | 能           | 待核   | 晷漏工具「緯度」欄只顯示日出、晷長兩種緯度之一；越界提示寫「度數」而非「日數」         |
| 37  | 观察 | 能           | —      | 周易筮法分堆點均勻隨機，6/7/8/9 的機率與傳統揲蓍不同                                   |
| 38  | 工程 | 能           | 待核   | 辰刻：戊寅曆未用 `TwelveListWuyin`；方位制在整點因 `1e-10` 偏移顯示「弱」              |

2026-12-09 修复记录：#2 按网页显示方式输出标题行；#3 删除多余的 `this`；#4 改为传入点对，修复后作者源码中的自测例子 (4−x)x 得出顶点 (2, 4)，默认输入的小数部分与作者注释中记录的值一致；#9 删除该文件与 `web-vitals` 依赖；#13 改为直接除以 (i+1)。#2、#4、#13 的快照已更新。

2026-12-09 第二批：#21、#22，见下方详情；新增 3 个金标准用例锁定修复，原有用例输出不变。

2026-12-09 重构代码审查：对比 `origin/kujihhoe`（`b0d15b8`）与 `refactor`（`8ce78f8`），新增第 23–26 条，均已复现、尚未修复。P2 表示应安排修复的普通优先级问题，不是领域结论。738 项单元／金标准测试、75 项 Edge 端到端测试、构建和包体积检查通过；lint 命令通过，但存在第 24 条的检查盲区。以下复现来自补充检查，尚未加入仓库的自动化测试。

2026-12-09 撰寫工具說明（`docs/help-sources.md`）時，各 tab 的撰寫者在讀代碼、實際運行時發現第 27–38 條。均未修改代碼；說明按代碼現狀撰寫，相關疑點同時記在 `docs/help-sources.md` 各條的「存疑」中，需作者判斷的見 `docs/author-review.md` R33–R38。

2026-12-11 按作者在 `docs/author-review.md` 中的回复处理（金标准快照已更新，原有用例输出不变，变化的只有新增用例与下列有意修正的用例）：

- #1（R01）：`Yukuo` 月离表改借 `Daming`（与同曆的朓朒、入轉表一致）。559–565 年朔閏表恢复可算。
- #12（R02）：作者说明该循环求的是月份，判断条件由 `Solar / 24` 改为 `Solar / 12`，并把 `break` 移入命中分支。
- #16（R04）：作者决定不支持小数，孫子定理界面只接受整数。计算函数未改。
- #17（R05）：带徽分的徽位一律在 `FretListA`（一徽之上从 0 起、十三徽外到散音 1）的相邻两徽间插值，以 `Fret2LengPrint` 为准：13.5 徽 ⇒ 15/16；「.111」按 1/9 计算（13.111 ⇒ 8/9）。弦長轉徽位要求输入大于 0、小于 1。
- #18（R06）：作者确认是有意的，不改。
- #19（R07）：删除未使用的「宮弦頻率」参数（界面与函数签名）；徵弦基准改为分数除以 4/3（宫在徵上方纯四度），不再减浮点音分，同时修复 #32；散音后紧接 zh/shang/xia 在界面上拒绝。窗口匹配不改（作者：不用更改）。
- #20（R08）：界面说明补充「只在 0 与估根之间查找」。计算未改。
- #5、#31（R09、R10）：律制下拉框只列出所选弦法有资料的律制（徽法日傳平調等只有徽法一），「新法密率」不再列出。计算未改。
- #6（R15）：删除 `PrintEph` 与 `outputFile` 模式 2。
- #7（R14）：删除 Deg2Mans、Mans2Deg、Polyfit、Sqrt1、Sqrt3 组件及其文案。
- 另：R23 `MeasureSols` 按三点形状自动求最大（冬至）或最小（夏至）；R12 `Jd2DatePrint` 的星期改按当地时间；R31 发现 DE 朔閏表在 2498、2499 年会因前后年数据不足报错，输入上限改为 2497。

第 13–20 条的详情、复现输入与精确值对照见 `docs/precision-audit.md`。

界面层面的问题（约 140 条）见 `docs/frontend-audit.md`。

## 详情

### 1. `Yukuo` 曆月离表借用自身（领域）

- 位置：`src/Cal/astronomy/acrv.mjs:962`
- 现象：`AutoDifAccum` 中 `else if (Name === "Yukuo") { MoonDifAccum = AutoDifAccum(AnoAccum, 0, "Yukuo").MoonDifAccum; }`，调用自身导致无限递归。
- 复现：`outputNewmWeb(559, 559, false, ["Yukuo"])`，抛 `RangeError: Maximum call stack size exceeded`。适用年代内抽样的 559、560、562、565 年全部失败。
- 连带影响：自动模式查 559 年（`outputNewmWeb(559, 559, true, [])`）也会崩，因为该年自动选中了 `Yukuo`。
- 推测：同一段代码中其他曆法都借用另一部曆的表（如 `Kaihuang` 借 `Yuanjia`、`Xuanshi` 借 `Tsrengguang`），这里应是复制时漏改名字。**应借哪一部曆的月离表，需作者确定。**

### 2. 朔閏表导出 `.md` 的标题行为 `[object Object]`（工程）

- 位置：`src/workers/main.mjs:51`，`PrintNewm` 中 `let Print = YearInfo;`
- 现象：`CalNewm` 返回的 `YearInfo` 已改为对象数组（如 `[{ CalName: "授時", OriginYear: "距曆元0年", LeapSur: "…" }]`），网页端 `Newm.jsx` 的 `renderYearInfo` 已相应更新，但导出路径仍按字符串拼接。
- 复现：`outputFile(1, 1281, 1282, false, ["Shoushi", "Dayan"])`，每段开头为 `[object Object]`。
- 修复方向：参照 `renderYearInfo` 把对象数组格式化成文本。会改变导出文件内容，修复时需同步更新快照。

### 3. `WhiteAccumList` 界面参数错位（工程）

- 位置：`src/Frontend/Astronomy/WhiteAccumList.jsx`
- 现象：函数签名为 `bindWhiteAccumList(Name, Y, NodeAccum, AnoAccum, AvgNewmSd)`，界面调用为
  `bindWhiteAccumList(calendars, Year, NodeAccum, this, AnoAccum, Sd)`，多出的 `this` 使 `AnoAccum` 收到组件对象（变成 NaN），用户填的"入轉"被当作朔望月日数，"朔望月"被丢弃。
- 修复方向：删掉多余的 `this`。修复后界面结果会变化（变为正确值）。
- 说明：金标准用例按函数签名传参，记录的是计算函数本身的行为，不受此界面问题影响。

### 4. `MeasureSols` 默认输入报错（待定）

- 位置：`src/Cal/equation/sn.mjs` 的 `MeasureSols`；界面 `src/Frontend/Equation/MeasureSols.jsx`
- 现象：界面默认输入 `14.5,7.94855,21.5,7.9541,22.5,7.9455` 解析为数字数组后调用，抛 `[DecimalError] Invalid argument: undefined`。
- 复现：`MeasureSols([14.5, 7.94855, 21.5, 7.9541, 22.5, 7.9455])`
- 待查：是界面传参格式与函数期望不一致（工程），还是函数本身的问题（领域）。

### 5. 琴律"徽间音"部分调式报错（待定）

- 位置：`src/Cal/guqin/guqin.mjs` 的 `BetweenFret`；界面 `src/Frontend/Guqin/BetweenFret.jsx`（调式下拉框来自 `TuningOptions`）
- 现象：调式 15（徽法日傳平調）、16（徽法側商）、17（徽法側羽）、19（徽法側楚）抛 `TypeError: Cannot read properties of undefined (reading '1')`；18（徽法側蜀）及 1–14 正常。
- 复现：`BetweenFret("15", "5", 7, "0")`
- 待查：是这几个调式尚未实现而下拉框不该提供（工程），还是数据缺失（领域）。

### 6. `outputFile` 模式 2 必然抛错（工程）

- 位置：`src/workers/main.mjs` 的 `PrintEph`
- 现象：`outputFile(2, 1281, 1281, false, ["Shoushi"])` 抛 `TypeError: Cannot read properties of undefined (reading 'length')`，应是 `CalEph` 输出字段改名后打印函数未同步。
- 影响：网页不使用模式 2，只有本地打印脚本 `src/workers/print.mjs` 会用到。

### 7. 死代码组件（工程）

- `src/Frontend/Astronomy/Deg2Mans.jsx`、`Mans2Deg.jsx`：作者在 `c6f85cc`（2024-04-24）"下線bindDeg2Mans" 时去掉了 `bindDeg2Mans`、`bindMans2Deg` 的 `export`，并在 `Astronomy/index.jsx` 中注释掉了组件，但组件文件仍 import 这两个已不存在的导出。
- `src/Frontend/Equation/Polyfit.jsx`：`polyfit` 未导出，组件已在 `Equation/index.jsx` 中注释掉。
- `src/Frontend/Equation/Sqrt1.jsx`、`Sqrt3.jsx`：未被任何地方引用（所用的 `SqrtA`、`SqrtC` 正常导出，已纳入金标准）。
- 处理：确认不再需要后删除，或恢复导出并重新上线。

### 8. worker 异常吞没（工程）

- 位置：`src/workers/worker_ancient.mjs`、`worker_modern.mjs`
- 现象：消息处理没有 try/catch，计算抛错（如第 1 条）时不会回传消息，页面的"计算中"状态不会结束。
- 计划：阶段 5 统一 worker 协议时修复。

### 9. `reportWebVitals.js` API 版本不符（工程）

- 位置：`src/Frontend/reportWebVitals.js`
- 现象：使用 `getCLS` 等 v1 API，而依赖为 web-vitals v3（已改名为 `onCLS`）。调用时未传回调，因此不报错，但该文件实际无效。
- 处理：删除，或改用 v3 API。

### 10. 数字字面量超出双精度（观察）

- 79 处，62 处在 `src/Cal/parameter/calendars.mjs`（如 `src/Cal/astronomy/mans.mjs:454` 的 `17.833333333333333`）。
- 已确认没有直接传给 `big()`/Decimal 的情况，不影响高精度计算。若将来需要 Decimal 高精度常数，必须写成字符串。
- 复现：`npm run lint:legacy`，规则 `no-loss-of-precision`。

### 11. 朔閏表只填一个年份时没有结果（工程）

- 位置：`src/Frontend/Newm.jsx` 的 `handleRetrieve`，`callWorker` 中
  `postMessage({ eventName, YearStart, YearEnd, isAuto, isDetail, ...this.state })`。
- 现象：`...this.state` 展开在最后，用 state 中的原始字符串覆盖了前面算好的 `YearStart`、`YearEnd`。只填起始年时，
  state 的 `YearEnd` 仍是 `""`（前面的 `setState({ YearEnd })` 是异步的，尚未生效），worker 收到空字符串，
  `Math.trunc("")` 为 0，循环从起始年到 0 一次也不执行，页面空白。只填终止年时同理。
- 与页面说明"若僅需計算一年，在任意一框輸入年份卽可"不符。
- 复现：浏览器中选"授時"，只在第一个框填 1281，点计算，无结果；两个框都填则正常。（2026-12-08 用 Edge 冒烟测试确认，阶段 2 提交的构建同样如此。）
- 修复方向：把 `...this.state` 移到前面，或只传需要的字段。

### 12. 日月食工具的季节判断只检查第一个季节（领域）

- 位置：`src/Cal/astronomy/bind.mjs` 中 `bindSunEclipse`（约 1240 行）、`bindMoonEclipse`（约 1398 行）
- 现象：遍历季节的循环在第一轮就执行 `break`，因此只会检查第一个季节，大多数输入得到的季节序号不对。
- 来源：2026-12-09 前端审查中顺带发现，尚未实际运行验证。需作者确认原意。

### 21. `MeasureSols`（晷長 ⇒ 冬夏至時刻）方向与取端点错误（工程，已修复）

- 位置：`src/Cal/equation/sn.mjs` 的 `MeasureSols`。
- 现象：二分查找的写法（`fl < fr` 时移动 `r`）要求 `l` 为较晚的日数、`r` 为较早的日数，但原代码按「短影一端、长影一端」用 `List.indexOf(晷长) - 1` 取两端：
  - 只有 l1 > l3 时方向正确；l1 < l3 时结果收敛到端点。镜像对称的输入 `[10,1,11,2,12,1.5]` 得 `f (10) = 1`，而 `[10,1.5,11,2,12,1]` 正确得 `f (10.833…) = 2.0208…`。
  - l1 = l3 时两端都取到 d1，区间退化而报错（`mid.toNumber is not a function`）。
  - 按数值查位置，日数恰与晷长相同时取错项。
- 修复：`l = max(d1, d3)`、`r = min(d1, d3)`。l1 > l3 时与原来完全相同（原有金标准用例不变）；修复后镜像输入得 `f (11.166…) = 2.0208…`，与对称性一致。
- 仍待作者：本函数只会找最大值（冬至，晷长最长）。若三点呈「中间最短」（夏至），无论哪种方向都收敛到端点，从未正确过。见 `docs/author-review.md` R23。

### 22. `Jd2DatePrint` 负儒略日的星期为 undefined（工程，已修复）

- 位置：`src/Cal/time/jd2date.mjs`。
- 现象：`Math.round(Jd) % 7` 对负数得负值，`WeekList1[负数]` 为 undefined，显示「星期undefined」。
- 修复：改为 `((Math.round(Jd) % 7) + 7) % 7`，非负儒略日结果不变。星期是否应按当地时间计算仍待作者（R12）。

### 23. worker 同步失败后计算状态不结束（工程，P2，已确认）

- 位置：`src/workers/client.js:59–60`，`src/Frontend/ui/hooks.js:68`。
- 影响：所有使用 `useCompute`／`useComputeTool` 的工具。worker 创建或发送消息失败后，错误虽已显示，计算按钮仍禁用，页面仍显示「計算中……」，需手动取消才能退出此状态。
- 最小复现：
  1. 在 `tests/workers/compute.test.js` 中通过 `createComputeClient(createWorker)` 注入抛错的 worker 工厂；调用 `client.call(...)` 并等待其 reject。
  2. 另一个用例让工厂返回的 worker 在 `postMessage` 中同步抛 `DataCloneError`。
  3. 两种情况下，当前 `client.busy` 都仍为 `true`。Edge 中模拟 `Worker` 构造失败，选择授時、起始年填 `1281` 后计算，也确认错误与加载状态同时显示、按钮持续禁用。
- 原因：请求先加入 `pending`，后调用 `ensureWorker().postMessage(...)`；同步异常只使 Promise reject，未删除请求。`useCompute` 的 `finally` 仅在 `busy` 为假时清除 loading。
- 修复建议：同步创建／发送失败时清理对应请求，必要时丢弃失效 worker，并将原错误传给调用方；保留并发、取消与重建行为，不修改计算逻辑。
- 验收条件：
  - 构造失败与发送失败后，Promise reject，且 `client.busy === false`。
  - 页面显示错误、结束加载并恢复计算按钮；后续成功调用可正常计算。
  - 在已有 worker 单元测试中补齐两种失败路径；既有并发、取消与崩溃测试保持通过。
- 依据：重构计划阶段 5 要求异常后「loading 必定结束」。这与第 8 条已修复的 worker 内部计算异常不是同一条失败路径。

### 24. 新 worker 被 lint 忽略（工程，P2，已确认）

- 位置：`eslint.config.js:47–49`；关联 `eslint.legacy.config.js`、`lint-staged.config.js`。
- 影响：开发与 CI 检查，用户不会直接操作到。`client.js`、`compute.js`、`compute.worker.js` 中的错误无法被现有两套 lint 检查发现。
- 最小复现：通过 ESLint API 对上述三个文件调用 `isPathIgnored` 与 `calculateConfigForFile`。当前结果分别为 `true` 和 `undefined`；对 `src/Frontend/ui/hooks.js` 调用则正常获得配置。
- 原因：主配置先用 `MODERNIZED` 的 `!` 规则重新纳入文件，随后又用 `"src/workers/**/*.{js,mjs}"` 全局忽略；legacy 配置也通过 `MODERNIZED` 排除了这些文件。
- 修复建议：把旧 worker 的 ignore 放在重新纳入规则之前，或只忽略明确的旧文件；不要扩大到格式化／检查全部 `src/Cal`。
- 验收条件：
  - 三个新 worker 不再被主配置忽略，并实际获得新代码规则。
  - 在测试中用这些文件路径调用 `lintText`，含未声明变量的文本应产生 `no-undef` 错误，而非文件被忽略的警告。
  - `npm run lint` 以及提交钩子实际覆盖它们，原有 legacy 排除范围保持不变。
- 依据：`AGENTS.md` 与阶段 5 进度声明新 worker 应按严格规则检查；仅看到 lint 命令退出成功不能证明覆盖正确。

### 25. 琴律校验拒绝原有合法小数格式（工程，P2，已确认）

- 位置：`src/Frontend/Guqin/common.jsx:12–16` 的 `parseRatio`；使用方包括 `GenerationTool` 与 `Leng2Fret.jsx`。
- 影响：弦长换算、生律及其他复用比例校验的琴律工具。
- 最小复现：在琴律页的「朱載堉」工具中将黃鐘填为 `.5`，或在 `leng2fret` 中将弦長填为 `.5`，然后计算。
- 当前输出：分别提示「黃鐘須爲正數（整數、小數或分數）。」与「弦長須爲 0 至 1 之間的小數或分數。」。
- 预期输出：未改动的旧引擎 `EqualTemp(".5")` 正常返回表格，其第二项为 `"0.529731547179647632280913"`；`Leng2Fret(".5")` 返回 `7`。`EqualTemp("1.")` 与 `EqualTemp("1e2")` 也支持，现界面却拒绝。
- 原因：新正则要求小数点前后均有数字，且未覆盖等程律原本接受的科学计数格式。
- 修复建议：按各计算函数原有解析能力校验普通数值，再处理分数／带分数；不要假设所有函数支持相同格式。保留传给引擎的原始字符串，不通过提前转 Number 丢失精度。
- 验收条件：
  - `.5` 在等程律与弦长换算中分别与 `0.5` 得到相同数值结果；等程律原有的 `1.`、`1e2` 输入继续可用。
  - 既有分数、带分数仍可用；空值、非法文本和各工具原本应拒绝的越界值继续就地报错。
  - 在琴律端到端测试中补合法格式回归用例，不修改 `src/Cal` 或现有金标准快照来迁就校验。
- 依据：重构要求保留合法输入的既有行为；更严格的非法输入校验不应缩减合法格式。已在 Edge 生产构建中复现。

### 26. 琴律结果表头不随语言切换更新（工程，P2，已确认）

- 位置：`src/Frontend/Guqin/common.jsx:68,97` 的 `GenerationTool`；关联 `Equal12.jsx`、`Pythagorean.jsx`、`Pythagorean60.jsx`、`Justoni.jsx`、`Hechengtian.jsx`。
- 最小复现：繁体模式下点击「朱載堉」计算，再切换右上角 `EN`，不重新计算。
- 当前输出：工具标题已变成英文，但表头仍为「黃鐘C、大呂♯C……」；再次点击计算才变为 `Huangzhong C`、`Dalü ♯C` 等。已在 Edge 中复现。
- 原因：`compute` 返回的表头已经用当时的 `t` 翻译，与计算数据一起存进 `tool.output`；语言切换仅更新 props，不会更新 state 中的旧表头。
- 修复建议：只缓存计算数据，表头配置／键与结果分离，在渲染时使用当前语言生成表头；不要为翻译表头重新运行计算。
- 验收条件：
  - 先计算再切语言时，上述工具的表头立即更新，切回繁体也正确。
  - 数值结果与用户输入保持不变，语言切换不触发计算。
  - 在琴律端到端测试中增加「先计算，再切语言」流程，不能仅覆盖先切语言再计算。
- 依据：阶段 6 明确表头属于应翻译的界面文字，只有计算结果保持中文。

### 27. 唐宋演紀元數與《數書九章》不符（领域，待核）

- 位置：`src/Cal/congruence/origin.mjs` 的 `OriginModulo`（內部調用 `IndetermEqua`）。
- 現象：界面默認的開禧曆數據得「演紀上元距今 7672680 年，元數 393」；秦九韶《數書九章·治曆演紀》記元數 402、積年 7848180。撰寫者驗算 402 滿足「元閏 × 元數 ≡ 閏縮 (mod 朔率)」，393 不滿足，懷疑 `IndetermEqua` 收到負的朔率。等數 52、蔀率 325、元率 19500、入元歲 9180 與秦九韶相同。
- 另：默認的「天正朔分子」10+11671/16900 化爲 163771，正是秦九韶的「閏泛骨」而非天正朔本身，標籤是否需要改待作者決定（R34）。
- 來源：https://www.shidianguji.com/zh/book/SK1553/chapter/1l9mvoaklhctg（撰寫者已讀正文）。

### 28. `Sunzi` 無解時不報錯（工程，待核）

- 位置：`src/Cal/congruence/origin.mjs` 的 `Sunzi`。
- 現象：有解條件在定母約成兩兩互質之後才檢查，不會報錯。例：`1,2;0,4`（x ≡ 1 mod 2、x ≡ 0 mod 4）無解，程序給出 x = 0 + 4n。

### 29. `jd2Date` 在 1582 年改曆處顯示不存在的日期（工程，待核）

- 位置：`src/Cal/time/jd2date.mjs:13`，以 `Jd < 2299161` 爲儒略曆／格里曆分界，未先加 0.5。
- 現象：儒略日 2299160.5–2299161（1582-10-15 當日 0–12 時 UT），如 2299160.6，顯示爲「1582 年 10 月 5 日」。
- 影響：時間頁儒略日工具，以及所有用 `jd2Date` 顯示公曆日期的地方（如 DE 朔閏表「公曆」行）。

### 30. 夜籌更點「宋以後內中」出現負值（工程，待核）

- 位置：`src/Cal/time/decimal2clock.mjs` 的 `BindNightClock`（約 392、397–398 行）。
- 現象：換寫法的條件以「明 − 10 刻」爲界，攢點卻從「日出 − 10 刻」起算，兩者之間顯示負值。例：`BindNightClock('13','25','2.5')` →「攢點後-2.00刻」。

### 31. 徽位音選「新法密率」時死循環（工程，待核）

- 位置：`src/Cal/guqin/guqin.mjs` 的 `FretPitch`。
- 現象：`FretPitch('1','6')` 中 `StringList` 爲空陣列，`IntoOctave(0)` 永不結束，頁面卡死（同步計算）。比 `author-review.md` R10 記的「全爲 undefined」更嚴重。
- 臨時處理：說明中已寫「請勿選用」；應隱藏該選項或修正，待作者決定（R10、R37）。

### 32. 減字譜用徵弦時八度點錯誤（工程，待核）

- 位置：`src/Cal/guqin/guqin.mjs` 的 `Position2Pitch`。
- 現象：徵弦填 1 時三弦得「1··」，宮弦填 3 時三弦是「1·」；原因是減去 498.045 音分帶來的浮點誤差。

### 33. `HighEqua1` 找不到恰在估根處的根（工程，待核）

- 位置：`src/Cal/equation/high.mjs` 的 `HighEqua1`。
- 現象：系數 `-2,0,3,1`（-2x³ + 3x + 1 = 0，-1 是根）、估根 -1，返回 -0.366…，而非 -1。另：報錯條件是「上端從未移動」，與「無解」不完全等價（如 f(0) = 0 的情形未測）。

### 34. 窮舉參數的實際搜索範圍很小（工程，待核）

- 位置：`src/Cal/congruence/exhaustion.mjs` 的 `ExhauConst`。
- 現象：只試 i = 1…20000；默認步長 0.0001 時分子只增加 2，遠小於界面所示 ±0.01 的範圍。說明中已照實寫「實際只試到分子增加 20000 × 步長」。

### 35. 歲實朔實消長的係數與基準（领域，待核）

- 位置：`src/Cal/astronomy/bind.mjs` 的 `BindSolarChange`；對照 `src/Cal/astronomy/astr_const.mjs` 的 `modernConsts`。
- 現象：
  - 「現代」歲實每年變化係數 6.16×10⁻⁸；`modernConsts` 的 −0.000061522/世紀約合 6.15×10⁻⁷/年，相差十倍。
  - 基準值 365.2422393296 與 `modernConsts` 在 1194 年的值不一致。
  - 聖壽萬年的累積用距 1281 年的年數，正負號卻按距 1194 年判斷。

### 36. 晷漏工具的緯度欄與提示文字（工程，待核）

- 位置：`src/Cal/astronomy/bind.mjs` 的 `bindLon2Lat`。
- 現象：「緯度°」欄顯示 `DialLat || RiseLat`；日出用 RiseLat、晷長用 DialLat，兩者不同時只顯示其一。距冬至日數越界時提示寫「度數」。

### 37. 周易筮法的機率分布（观察）

- 位置：`src/Cal/hexagram/sub.mjs` 的 `HexoSub2`。
- 現象：分堆點在 [0, 49] 均勻隨機，掛一取隨機一邊。20 萬次模擬得 6、7、8、9 約 4.2%、25.8%、45.6%、24.3%；傳統揲法爲 1/16、5/16、7/16、3/16。是否需要模擬傳統分布，待作者決定。

### 38. 辰刻工具的兩處細節（工程，待核）

- 位置：`src/Cal/time/decimal2clock.mjs`。
- 現象：
  - 戊寅曆按 Type 4 用通行的 `TwelveList`，`TwelveListWuyin`（初、末）從未用到；末段顯示當辰的「弱」而非下一辰。
  - 南北朝方位制在正午、卯正等整點顯示「午時弱」「卯時弱」，是 `+1e-10` 浮點偏移所致。
