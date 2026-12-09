# 界面英文术语表（i18n glossary）

界面双语（繁體中文 / English）时英文译法以此为准，保证各 tab 一致。新增术语时追加到对应分组，不要另起译法。

原则：

- **翻译范围**：界面上由前端写出的文字全部双语：tab 名、分组标题、表单标签、按钮、单位、说明与提示、错误信息、表头与行名。`src/Cal` 算出的结果文字（干支、宿名、年号、曆名、数值单位等）保持中文。
- **曆名**（授時、大衍、景初……）保持汉字，不音译。
- **术语**：用通行英文学术译法；没有通行译法的，用"英文释义 (pinyin)"，如 `Day-divisor fitting (tiaorifa)`。同一页面中拼音只需在标题或首次出现时给出。
- **按钮**：动词开头，句首大写（`Compute`、`Convert`、`Search`）。作者的趣味按钮文字（如「天霝〻地霝〻」）英文统一译为 `Compute`。
- **大小写**：标题与标签用 sentence case（`Start year`，不是 `Start Year`）。
- 公元纪年：`CE`/`BCE`；年份输入的负数说明：`Use negative numbers for BCE (0 = 1 BCE)`。

## 历法基础

| 中文                       | English                                                                   |
| -------------------------- | ------------------------------------------------------------------------- |
| 曆法                       | calendar (system)                                                         |
| 朔 / 經朔、平朔 / 定朔     | new moon / mean new moon / true new moon                                  |
| 望 / 經望 / 定望           | full moon / mean full moon / true full moon                               |
| 閏月 / 閏餘                | leap month / leap remainder                                               |
| 節氣 / 中氣 / 節           | solar term / principal term / sectional term                              |
| 平氣 / 恆氣 / 定氣         | mean solar term / mean solar term (hengqi) / true solar term              |
| 冬至 / 夏至                | winter solstice / summer solstice                                         |
| 上元 / 上元積年 / 積年     | Grand Epoch (shangyuan) / years since the Grand Epoch / accumulated years |
| 大餘 / 小餘                | day count (dayu) / fraction (xiaoyu)                                      |
| 日法                       | day divisor (rifa)                                                        |
| 朔策 / 朔實                | synodic month / synodic month numerator                                   |
| 歲實 / 歲差                | tropical year length / precession                                         |
| 入轉                       | anomalistic phase (days into anomalistic month)                           |
| 入交                       | draconic phase (days into draconic month)                                 |
| 週天度 / 度                | degrees of the celestial circle / du                                      |
| 宿 / 二十八宿 / 宿度       | lodge / 28 lunar lodges / lodge degrees                                   |
| 黃道 / 赤道 / 白道 / 九道  | ecliptic / equator / lunar path / Nine Roads                              |
| 黃經 / 黃緯 / 赤經 / 赤緯  | ecliptic longitude / ecliptic latitude / right ascension / declination    |
| 進朔 / 退望                | new moon advanced / full moon delayed                                     |
| 注曆                       | as printed in the almanac                                                 |
| 線性 / 二次 / 三次（內插） | linear / quadratic / cubic (interpolation)                                |
| 迭代                       | iterative                                                                 |
| 交食 / 日食 / 月食         | eclipse / solar eclipse / lunar eclipse                                   |
| 食分 / 初虧 / 食甚 / 復圓  | magnitude / first contact / maximum / last contact                        |
| 日出入                     | sunrise/sunset                                                            |
| 晷長 / 晷漏                | gnomon shadow length / gnomon and clepsydra                               |
| 刻 / 辰 / 更點             | ke / double hour / night watches                                          |
| 干支                       | sexagenary (ganzhi)                                                       |
| 儒略日                     | Julian Day                                                                |
| 恆星時                     | sidereal time                                                             |

## 页面与功能

| 中文                        | English                                                            |
| --------------------------- | ------------------------------------------------------------------ |
| 朔閏表                      | New Moons & Leap Months                                            |
| 曆書 / 天文曆 / 具注曆      | Almanac / astronomical almanac / annotated almanac (juzhuli)       |
| 現代曆表                    | Modern Ephemeris                                                   |
| 同餘                        | Congruences                                                        |
| 招差                        | Interpolation                                                      |
| 時間                        | Time                                                               |
| 琴律                        | Qin Tuning                                                         |
| 筮占 / 筮法                 | Divination / yarrow-stalk divination                               |
| 大衍求一術                  | Dayan qiuyi (modular inverse)                                      |
| 一次同餘式                  | linear congruence                                                  |
| 調日法                      | Day-divisor fitting (tiaorifa)                                     |
| 連分數                      | continued fraction                                                 |
| 章蔀                        | Zhang–bu cycles                                                    |
| 上元演紀                    | Grand Epoch search                                                 |
| 招差術                      | zhaocha (finite-difference) interpolation                          |
| 垛積                        | pile sums (duoji)                                                  |
| 朓朒                        | tiao–nü correction                                                 |
| 日躔 / 月離                 | solar motion / lunar motion                                        |
| 中心差                      | equation of center                                                 |
| 會圓術 / 弧矢割圓術         | huiyuan method / arc–sagitta method                                |
| 徽位 / 生律 / 減字譜 / 唱名 | hui positions / pitch generation / jianzi notation / solfège names |
| 宿度體系                    | lodge-degree system                                                |

## 通用界面

| 中文                | English                        |
| ------------------- | ------------------------------ |
| 計算 / 天霝〻地霝〻 | Compute                        |
| 計算中……            | Computing…                     |
| 取消                | Cancel                         |
| 起始年 / 終止年     | Start year / End year          |
| 詳細信息            | Details                        |
| 保存爲.md文件       | Save as .md file               |
| 請選擇曆法          | Choose calendars               |
| 分子 / 分母         | numerator / denominator        |
| 精度 / 有效數字     | precision / significant digits |

## 各 tab 新增术语（2026-12-09 改写时补充）

| 中文                                   | English                                                                                               |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 辰刻加時 / 日分                        | double hours and ke / day fraction                                                                    |
| 夜籌更點 / 昏明刻                      | night watches (geng–dian) / twilight (ke)                                                             |
| 平太陽時 / 真太陽時 / 時差             | local mean solar time / local apparent solar time / equation of time                                  |
| 本卦 / 之卦 / 爻                       | primary hexagram / resulting hexagram / line                                                          |
| 隙積術 / 芻童垛 / 三角垛 / 四角垛      | gap-volume method (xijishu) / chutong pile / triangular pile / square pyramidal pile                  |
| 拉格朗日內插 / 二分迭代法 / 累減開方術 | Lagrange interpolation / bisection method / root extraction by repeated subtraction (leijian kaifang) |
| 弦法 / 律制 / 宮弦 / 徵弦              | tuning / temperament / gong string / zhi string                                                       |
| 音分 / 頻率比 / 基準頻率               | cents / frequency ratio / reference frequency                                                         |
| 五度相生律 / 京房六十律 / 十二等程律   | Pythagorean tuning / Jing Fang's 60 pitches / 12-tone equal temperament                               |
| 按音 / 泛音 / 散音                     | stopped notes / harmonics / open strings                                                              |
| 黃鐘…應鐘                              | Huangzhong, Dalü, Taicu, Jiazhong, Guxian, Zhonglü, Ruibin, Linzhong, Yize, Nanlü, Wuyi, Yingzhong    |
| 大衍總數術                             | Dayan zongshu (Chinese remainder theorem)                                                             |
| 二元一次不定方程                       | linear Diophantine equation in two unknowns                                                           |
| 漸進分數 / 窮舉                        | convergents / exhaustive search                                                                       |
| 天正朔                                 | Tianzheng new moon                                                                                    |
| 盈縮積 / 遲疾積                        | solar equation (yingsuo) / lunar equation (chiji)                                                     |
| 均數 / 引數                            | equation / anomaly                                                                                    |
| 極黃經 / 黃赤交角                      | quasi-ecliptic longitude (jihuang) / obliquity                                                        |
| 弧 / 弦 / 矢                           | arc / chord / sagitta                                                                                 |
| 交點月 / 蒙氣差                        | draconic month / atmospheric refraction                                                               |
| 視赤經 / 地平經 / 地平緯               | apparent RA / azimuth / altitude                                                                      |
| 納音 / 建除 / 黃道黑道                 | nayin / jianchu (twelve day officers) / yellow-road and black-road days                               |
| 七十二候 / 卦用事 / 土王用事           | 72 pentads (hou) / ruling hexagrams / earth-ruling periods (tuwang yongshi)                           |
| 人神 / 日遊神 / 血支血忌               | body spirit (renshen) / wandering day spirit (riyoushen) / xuezhi and xueji days                      |
| 羅㬋 / 月孛                            | Luohou (ascending node) / Yuebei (lunar apogee)                                                       |
