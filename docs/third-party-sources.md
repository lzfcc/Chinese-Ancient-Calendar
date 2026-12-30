# 第三方代碼與數據來源

本倉庫中移植自其他程序的代碼、取自外部的數據表，以及它們的許可。新增移植代碼或數據時，請在下表加一行，並在文件開頭註明來源、許可、改動。

「對照 commit」是 2026-12-13 與原始代碼逐行對照時所用的版本（不一定是當初移植時的版本）。對照方法與結果見 `docs/suspected-bugs.md` 第 57–62 條後的說明。

## 一、移植的代碼

| 本倉庫文件                                            | 來源                                                                                                                                                                                                                         | 許可                                          | 對照 commit | 移植方式與改動                                                                                                                                  | 對照結果                                                                          |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `src/Cal/time/jd2date.mjs`（`jd2Date`、`date2Jd`）    | 廖育棟 [ytliu0/ChineseCalendar](https://github.com/ytliu0/ChineseCalendar) `src/Julian.js`（原網址 `https://ytliu0.github.io/ChineseCalendar/Julian.js`）；算法出自 Montenbruck《Astronomy on the Personal Computer》p.15–16 | GPL-3.0                                       | `4380da4`   | 手工移植。2026-12 改按當日正午整數儒略日推算（第 39 條）；不存在的 1582-10-05 至 14 同原作加 10 天（R50-3）                                     | 一致（-10000 至 10000 年逐日）；第 60 條                                          |
| `src/Cal/time/delta-t.mjs`（`deltaT`、`deltaTError`） | 廖育棟 [ytliu0/DeltaT](https://github.com/ytliu0/DeltaT)（Stephenson 等 2016、Morrison 等 2021）                                                                                                                             | GPL-3.0                                       | `558de89`   | GPT 轉寫後手改；輸出單位由秒改爲日。2026-12 樣條、誤差表更新到 `558de89`（至 2025），誤差外推改回 1825（R50-1、2）                              | 等價（差 < 0.1 秒）；第 59、61 條                                                 |
| `src/Cal/time/delta-t.mjs`（`TT2UT1_Old`，未被調用）  | NASA [Polynomial Expressions for Delta T](https://eclipse.gsfc.nasa.gov/SEcat5/deltatpoly.html)（Espenak & Meeus；Morrison & Stephenson 2004）                                                                               | NASA 公開資料                                 | —           | 作者自寫                                                                                                                                        | 14 段係數一致                                                                     |
| `src/Cal/modern/precession.mjs`（Vondrák 部分）       | [tom-spalding/vondrak](https://github.com/tom-spalding/vondrak/blob/e093de4/vondrak/__init__.py)（原 dreamalligator/vondrak）；Vondrák, Capitaine & Wallace (2011)                                                           | MIT                                           | `e093de4`   | GPT 轉寫；輸入改爲儒略世紀；參考架偏差由調用方另乘                                                                                              | 201 個歷元矩陣元素最大差 5.55e-16                                                 |
| `src/Cal/modern/nutation.mjs`、`nutation_list1.mjs`   | [brandon-rhodes/python-novas](https://github.com/brandon-rhodes/python-novas/blob/ccce001/Cdist/nutation.c)（NOVAS C 3.1，美國海軍天文臺）；IAU 2000A                                                                        | 倉庫未標許可                                  | `ccce001`   | GPT 轉寫；基本輻角取值及求值順序略異                                                                                                            | 係數表 0 處不同；201 個歷元最大差約 0.144 微角秒                                  |
| `src/Cal/modern/vsop.mjs`、`vsop87a_list.mjs`         | [vsr83/orbits.js](https://github.com/vsr83/orbits.js)；VSOP87A（Bretagnon & Francou 1988，IMCCE）                                                                                                                            | MIT                                           | `0b485c0`   | 手工移植；單位改爲 km、km/日；刪去天王星、海王星；新引擎依 [VSOP87 Fortran](https://github.com/ctdk/vsop87/blob/faa1189/vsop87.f#L194) 補全速度 | `vsop87.chk` 位置差 ≤ 5e-11 AU；新引擎速度差 ≤ 5e-11 AU／日（R56）                |
| `src/Cal/modern/elp2000.mjs`、`elp2000-82b_list.mjs`  | [vsr83/orbits.js](https://github.com/vsr83/orbits.js)；ELP 2000-82B（Chapront-Touzé & Chapront 1985，IMCCE）；2026-12 起參數改用官方 `elp82b_2.f`（原用 Chapront 等 2002 年的擬合值，R50-4）                                 | MIT                                           | `0b485c0`   | 手工移植；單位改爲 km；參數、Δν、Δn′、a0/ath 按官方修正（R50-4）                                                                                | 係數 0 處不同（係數表已截去 \|A\| ≤ 0.001 的項）；與官方算法差 ≤ 0.14 m；第 62 條 |
| `src/Cal/modern/mans.mjs`（宿距星位置、自行）         | 廖育棟 [ytliu0/starCharts](https://github.com/ytliu0/starCharts) `brightStars.js`；原始星表 [AT-HYG v2.4](https://astronexus.com/hyg/)                                                                                       | GPL-3.0（starCharts）；CC BY-SA 4.0（AT-HYG） | `00a36de`   | 數值直接取用                                                                                                                                    | 未逐項對照                                                                        |
| `src/Cal/modern/de_ARCHIVE.mjs`（未被使用）           | [brandon-rhodes/python-jplephem](https://github.com/brandon-rhodes/python-jplephem) `spk.py`                                                                                                                                 | MIT                                           | —           | 部分轉寫後放棄（文件開頭註明）                                                                                                                  | —                                                                                 |

2026-12-18 複核新核心：儒略紀元 −2500 至 2500 每 25 年取一點。歲差直接運行 Python `ltp_pmat`；章動編譯 NOVAS `iau2000a` 和 [fund_args](https://github.com/brandon-rhodes/python-novas/blob/ccce001/Cdist/novas.c#L6806)，逐項比對四表。天王星、海王星平黃經分別與 ERFA 的 [faur03](https://github.com/liberfa/erfa/blob/1a8044c/src/faur03.c)、[fane03](https://github.com/liberfa/erfa/blob/1a8044c/src/fane03.c) 一致，但 [nut00a](https://github.com/liberfa/erfa/blob/1a8044c/src/nut00a.c) 的海王星另用 MHB2000，不能說兩者完全相同。`tests/diff/modern.test.js` 保留紀元 0 的獨立參考值。

## 二、數據與模型（非代碼）

| 本倉庫文件                                                                                               | 來源                                                                                                                   | 說明                                     |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `src/Cal/modern/newm_de44_list.mjs`、`syzygy_de44_list.mjs`、`term_de44_list.mjs`、`term1_de44_list.mjs` | JPL DE440、DE441 曆表，由作者用 [jplephem](https://pypi.org/project/jplephem/)（Python）在本地算出合朔、望、節氣的時刻 | 生成方法見下方「數據表的生成方法」       |
| `src/Cal/modern/nutation_list.mjs`（已不被使用）                                                         | IERS Conventions 2010 第 5 章 tab5.3a、tab5.3b（IAU 2000）                                                             | 作者自寫的舊章動所用                     |
| `src/Cal/astronomy/pos_functions.mjs` 的 `Fbmx`                                                          | IAU 2000 參考架偏差矩陣（SOFA `iauBp00`）                                                                              | 有兩個元素與 SOFA 差 6.8e-13 rad，可忽略 |
| `src/Cal/astronomy/astr_const.mjs:25`                                                                    | Meeus & Savoie (1992) 回歸年公式（據 VSOP87）                                                                          |                                          |
| `src/Cal/astronomy/astr_const.mjs:55`                                                                    | IMCCE [La2010a](http://vo.imcce.fr/insola/earth/online/earth/earth.html) 偏心率（4 千年內插）                          |                                          |

## 三、數據表的生成方法

作者在 R47 中要求把數據表的生成方法寫在這裏。生成腳本都不在倉庫中；以下是逐項檢查數據後確認的內容，將來把數據表外置（階段 4）時據此寫成可重跑的腳本。

- **VSOP87A**（`vsop87a_list.mjs`）：取自 orbits.js 的數據文件，與 IMCCE 官方 `VSOP87A.mer`、`.ven`、`.ear`、`.mar`、`.jup`、`.sat` 逐項相同（2026-12-13 全量比對）。結構爲「行星 → 坐標 X、Y、Z → T 的冪次 0–5 → 各項 [A, B, C]」，每項爲 A·cos(B + C·T)。天王星、海王星已刪去。重生成：逐行讀官方文件的 A、B、C 三欄，按坐標與冪次分組。
- **ELP2000-82B**（`elp2000-82b_list.mjs`）：取自 orbits.js，數據與 IMCCE 官方 `ELP1`–`ELP36` 相同，但刪去了振幅 \|A\| ≤ 0.001″（經緯）或 0.001 km（距離）的項（文件末尾的 `truncationArcSeconds`、`truncationKilometers`），約 3.8 萬項中留下約 3400 項。主問題（ELP01–03）每項爲 D、l′、l、F 的係數與 A、B1–B6；ELP04–09、22–36 爲 ζ、D、l′、l、F 的係數與相位 φ（度）、A、週期；ELP10–21 爲八大行星與 D、l′、l、F 的係數。重生成：讀官方文件，保留 \|A\| > 0.001 的項。截斷造成的位置誤差在 JD 0–5,000,000 內最大約 11 km。
- **DE 朔望節氣表**（`newm_de44_list.mjs`、`syzygy_de44_list.mjs`、`term_de44_list.mjs`、`term1_de44_list.mjs`）：作者用 jplephem 讀 JPL DE440、DE441 算出，保留 8 位小數。按數據檢查：
  - 時間爲 TT（地球時）儒略日，不是 UT；界面顯示前減 ΔT。
  - 朔、望爲月亮與太陽的地心視黃經（含光行差、章動）之差爲 0°、180° 的時刻；`term` 爲太陽視黃經 30° 的倍數（中氣），`term1` 爲 15° + 30° 的倍數（節氣）。用本倉庫的 VSOP87、ELP2000 在這些時刻驗算，2000 年前後誤差約 0.00002°。
  - 範圍：朔、望 61830 個，自前 2500 年至 2500 年；中氣 60073 個、節氣 60072 個，自前 2506 年至 2501 年。
  - `term1` 前 5 年有錯放的值（#63），界面碰不到。
  - 待作者確認：哪些年份用 DE440、哪些用 DE441；求根的方法與收斂條件。

## 四、算法參考

各文件註釋中的論文、知乎、維基百科等鏈接是算法或數據的出處，沒有直接移植代碼；曆法參數與復原依據見 `src/docs/markdown/document.md`。網頁「說明」中各工具說明的依據見 `docs/help-sources.md`。

## 五、許可問題

本倉庫 `LICENSE` 爲 MPL-2.0，`package.json` 寫 `ISC`。上表中 GPL-3.0 的來源（Julian.js、DeltaT、starCharts）放進 MPL-2.0 項目，整個項目分發時須滿足 GPL；python-novas 未標許可。如何處理由作者決定，見 `docs/author-review.md` R47。
