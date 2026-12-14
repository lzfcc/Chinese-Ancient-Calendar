# 第三方代碼與數據來源

本倉庫中移植自其他程序的代碼、取自外部的數據表，以及它們的許可。新增移植代碼或數據時，請在下表加一行，並在文件開頭註明來源、許可、改動。

「對照 commit」是 2026-12-13 與原始代碼逐行對照時所用的版本（不一定是當初移植時的版本）。對照方法與結果見 `docs/suspected-bugs.md` 第 57–62 條後的說明。

## 一、移植的代碼

| 本倉庫文件                                            | 來源                                                                                                                                                                                                                         | 許可                                          | 對照 commit | 移植方式與改動                                                  | 對照結果                                                   |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ----------- | --------------------------------------------------------------- | ---------------------------------------------------------- |
| `src/Cal/time/jd2date.mjs`（`jd2Date`、`date2Jd`）    | 廖育棟 [ytliu0/ChineseCalendar](https://github.com/ytliu0/ChineseCalendar) `src/Julian.js`（原網址 `https://ytliu0.github.io/ChineseCalendar/Julian.js`）；算法出自 Montenbruck《Astronomy on the Personal Computer》p.15–16 | GPL-3.0                                       | `4380da4`   | 手工移植。2026-12 改按當日正午整數儒略日推算（第 39 條）        | 一致（-10000 至 10000 年逐日）；第 60 條                   |
| `src/Cal/time/delta-t.mjs`（`deltaT`、`deltaTError`） | 廖育棟 [ytliu0/DeltaT](https://github.com/ytliu0/DeltaT)（Stephenson 等 2016、Morrison 等 2021）                                                                                                                             | GPL-3.0                                       | `558de89`   | GPT 轉寫後手改；據 2022 年版（樣條至 2022）；輸出單位由秒改爲日 | 等價（差 < 0.1 秒）；第 59、61 條                          |
| `src/Cal/time/delta-t.mjs`（`TT2UT1_Old`，未被調用）  | NASA [Polynomial Expressions for Delta T](https://eclipse.gsfc.nasa.gov/SEcat5/deltatpoly.html)（Espenak & Meeus；Morrison & Stephenson 2004）                                                                               | NASA 公開資料                                 | —           | 作者自寫                                                        | 14 段係數一致                                              |
| `src/Cal/modern/precession.mjs`（Vondrák 部分）       | [tom-spalding/vondrak](https://github.com/tom-spalding/vondrak)（原 dreamalligator/vondrak）`vondrak/__init__.py`；Vondrák, Capitaine & Wallace (2011)                                                                       | MIT                                           | `e093de4`   | GPT 轉寫；輸入改爲儒略世紀；參考架偏差由調用方另乘              | 一致（矩陣差 ≤ 4e-16）                                     |
| `src/Cal/modern/nutation.mjs`、`nutation_list1.mjs`   | [brandon-rhodes/python-novas](https://github.com/brandon-rhodes/python-novas) `Cdist/nutation.c`（NOVAS C 3.1，美國海軍天文臺）；IAU 2000A                                                                                   | 倉庫未標許可                                  | `ccce001`   | GPT 轉寫；天王星、海王星平黃經改用 SOFA 的 Souchay 1999 值      | 係數表 0 處不同；結果差 ≤ 1.4e-7″                          |
| `src/Cal/modern/vsop.mjs`、`vsop87a_list.mjs`         | [vsr83/orbits.js](https://github.com/vsr83/orbits.js)；VSOP87A（Bretagnon & Francou 1988，IMCCE）                                                                                                                            | MIT                                           | `0b485c0`   | 手工移植；單位改爲 km、km/日；刪去天王星、海王星                | 係數 0 處不同；與官方 `vsop87.chk` 差 ≤ 5e-11 AU           |
| `src/Cal/modern/elp2000.mjs`、`elp2000-82b_list.mjs`  | [vsr83/orbits.js](https://github.com/vsr83/orbits.js)；ELP 2000-82B（Chapront-Touzé & Chapront 1985，IMCCE），參數用 Chapront 等 2002 年的擬合值                                                                             | MIT                                           | `0b485c0`   | 手工移植；單位改爲 km                                           | 係數 0 處不同（係數表已截去 \|A\| ≤ 0.001 的項）；第 62 條 |
| `src/Cal/modern/mans.mjs`（宿距星位置、自行）         | 廖育棟 [ytliu0/starCharts](https://github.com/ytliu0/starCharts) `brightStars.js`；原始星表 [AT-HYG v2.4](https://astronexus.com/hyg/)                                                                                       | GPL-3.0（starCharts）；CC BY-SA 4.0（AT-HYG） | `00a36de`   | 數值直接取用                                                    | 未逐項對照                                                 |
| `src/Cal/modern/de_ARCHIVE.mjs`（未被使用）           | [brandon-rhodes/python-jplephem](https://github.com/brandon-rhodes/python-jplephem) `spk.py`                                                                                                                                 | MIT                                           | —           | 部分轉寫後放棄（文件開頭註明）                                  | —                                                          |

## 二、數據與模型（非代碼）

| 本倉庫文件                                                                                               | 來源                                                                                                                   | 說明                                          |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `src/Cal/modern/newm_de44_list.mjs`、`syzygy_de44_list.mjs`、`term_de44_list.mjs`、`term1_de44_list.mjs` | JPL DE440、DE441 曆表，由作者用 [jplephem](https://pypi.org/project/jplephem/)（Python）在本地算出合朔、望、節氣的時刻 | 生成腳本不在倉庫中，所用參數待作者補充（R47） |
| `src/Cal/modern/nutation_list.mjs`（已不被使用）                                                         | IERS Conventions 2010 第 5 章 tab5.3a、tab5.3b（IAU 2000）                                                             | 作者自寫的舊章動所用                          |
| `src/Cal/astronomy/pos_functions.mjs` 的 `Fbmx`                                                          | IAU 2000 參考架偏差矩陣（SOFA `iauBp00`）                                                                              | 有兩個元素與 SOFA 差 6.8e-13 rad，可忽略      |
| `src/Cal/astronomy/astr_const.mjs:25`                                                                    | Meeus & Savoie (1992) 回歸年公式（據 VSOP87）                                                                          |                                               |
| `src/Cal/astronomy/astr_const.mjs:55`                                                                    | IMCCE [La2010a](http://vo.imcce.fr/insola/earth/online/earth/earth.html) 偏心率（4 千年內插）                          |                                               |

## 三、算法參考

各文件註釋中的論文、知乎、維基百科等鏈接是算法或數據的出處，沒有直接移植代碼；曆法參數與復原依據見 `src/documents/markdown/document.md`。網頁「說明」中各工具說明的依據見 `docs/help-sources.md`。

## 四、許可問題

本倉庫 `LICENSE` 爲 MPL-2.0，`package.json` 寫 `ISC`。上表中 GPL-3.0 的來源（Julian.js、DeltaT、starCharts）放進 MPL-2.0 項目，整個項目分發時須滿足 GPL；python-novas 未標許可。如何處理由作者決定，見 `docs/author-review.md` R47。
