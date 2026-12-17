# 界面文字與工具說明

網頁上的界面文字（按鈕、標籤、提示、表頭）與工具說明都在這個目錄。每個命名空間、每種語言一個 YAML 文件：

```
src/app/locales/
  zh-Hant/            繁體中文（源語言）
    common.yaml       全站共用文字
    equation.yaml     「招差」tab：text 爲界面文字，help 爲各工具說明
    …
  en/                 英文，文件名、鍵名須與 zh-Hant 一一對應
```

只有計算結果（來自 `src/Cal`）保持中文，不在這裏。YAML 在構建時轉成 JS（`vite.config.js` 的 `yamlModules`），網頁中不需要 YAML 解析器。

## 命名空間

一個文件名就是一個命名空間，對應一個 tab：

| 命名空間                                                         | 用在                                             |
| ---------------------------------------------------------------- | ------------------------------------------------ |
| `common`                                                         | 全站共用（tab 名、計算中、輸入校驗提示等）       |
| `newm`、`ephemeris`                                              | 朔閏表、曆書（`src/app/components/Newm.jsx` 等） |
| `modern`、`astronomy`、`congruence`、`equation`、`time`、`guqin` | `src/app/components/<同名目錄>/` 下的各工具      |
| `intro`                                                          | 首頁簡介（`src/app/components/Intro.jsx`）       |

組件中這樣取用（命名空間由 tab 入口的 `<TabText namespace="equation">` 決定，不必每次寫）：

```js
const i18n = useI18n();
i18n.translate("sn1Title"); // 先查本 tab，再查 common
i18n.translate("calcError", { message }); // 插值
```

## 文件寫法

```yaml
# 文件開頭與各組之前可以寫註釋（# 開頭）
text:
  sn1Title: 隙積術　芻童垛
  calcError: "計算出錯：{message}" # 以 { 開頭或含「: 」的值要加引號
  yearUnit: "年\u00a0\u00a0" # 首尾的空格一律加引號，用 \u3000、\u00a0 等轉義寫出
  items: # 英文複數：按 Intl.PluralRules 取用，必須有 other
    one: "{count} item"
    other: "{count} items"
help:
  sn1: |
    求長方形堆垛（芻童垛）的總數：……

    - 頂層寬 a、頂層長 b：……
    - 層數 n：……

    公式（沈括隙積術）：S = n/6 × [a(2b + d) + c(2d + b)] + n/6 × (c − a)
```

- 縮進用兩個空格，不能用 Tab（寫錯時構建會報錯並指出行號）。
- **要加引號的值**：以 `{`、`[`、`*`、`&`、`!`、`#`、`|`、`>`、`@`、`` ` ``、`"`、`'`、`%` 開頭；含「`: `」或「` #`」；首尾有空格（含全角空格、不換行空格）。拿不準時加雙引號即可。首尾的空格用於排版（與前一個輸入框之間的空隙），不加引號時編輯器或 Prettier 會刪掉行尾的，測試會檢查。
- 插值寫成 `{名稱}`，各語言的插值名稱須一致。
- 本 tab 的鍵不能與 `common` 重名（否則會蓋住共用文字）。
- 約定：
  - `field*` 鍵是字段名，用於讀屏軟件標籤與校驗提示；英文用小寫，出現在句首時由 `ui/checks.js` 自動大寫。
  - `equation` 的 `interpolate1Note` 中的 `{formula}` 由組件換成帶上下標的公式。
  - `guqin` 的律名表頭用 `pitchHeader` 組合「律名 + 西洋音名」；`jingfangNames` 是京房六十律第 13 至 60 律，以逗號分隔。
  - 按鈕文字保留作者原文（如「天霝〻地霝〻」）；英文一律用平實動詞（Compute、Convert、Solve）。英文譯法見 `docs/i18n-glossary.md`。

## 工具說明（`help` 段）

- 每個工具一個鍵（組件中寫作 `help="sn1"`），值用 `|` 文字塊，塊內照常書寫，不必轉義。
- 空行分段；一段中**每一行**都以「- 」開頭時顯示爲列表，否則按原樣換行顯示。不支持其他格式（粗體、連結等會原樣顯示）。
- 內容分用途、輸入、方法/公式、例、出處：公式取自計算代碼，例子須實際運行驗證，出處須可查。每條說明的依據記在 `docs/help-sources.md`，改說明時一併更新。

## 檢查

`npm test` 中的 `tests/frontend/i18n.test.js` 會檢查：每個文件只有 `text`、`help` 兩段；兩種語言的文件、鍵、說明一一對應；插值一致；代碼中用到的鍵與說明都存在；沒有用不到的鍵；本 tab 的鍵不與 `common` 重名；首尾有空白的值加了引號。
