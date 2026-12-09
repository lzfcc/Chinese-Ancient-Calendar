// 首页简介。完整说明在 docs.html（只有中文）。
import { defineMessages } from "./ui/translate";

export default defineMessages("intro", {
  "zh-Hant": {
    title: "簡介",
    what: "依 60 餘部中國古代曆法的原術文全自動推算朔閏、節氣、交食與曆書，無手動干預；另附同餘、招差、天文、時間、琴律等數學工具。",
    audience:
      "面向古代天文曆法研究者。古人行用時未必完全依照術文，本工具與朔閏表工具書互爲補充；一般文史査詢可先用中研院「兩千年中西曆轉換」。",
    readFirst: "使用前請先閱讀已知問題及各部分的可靠性驗證。",
    docs: "說明文檔",
    knownIssues: "已知問題",
    links: "相關網站",
    source: "源碼",
    privacy:
      "運算均在本地瀏覽器進行。本站使用 Google Analytics 統計流量，評論由 Hyvor Talk 提供。"
  },
  en: {
    title: "About",
    what: "Computes new moons, leap months, solar terms, eclipses and almanacs fully automatically from the original texts of more than 60 historical Chinese calendar systems, with no manual adjustment. Also includes mathematical tools for congruences, interpolation, astronomy, time and qin tuning.",
    audience:
      "Intended for researchers of ancient Chinese astronomy and calendars. Historical calendars were not always computed strictly by the rules, so use this alongside printed new-moon tables. For general historical date lookup, try Academia Sinica's 2000-year calendar converter first.",
    readFirst:
      "Before use, please read the known issues and the reliability checks for each part.",
    docs: "Documentation (Chinese)",
    knownIssues: "Known issues",
    links: "Related sites",
    source: "Source code",
    privacy:
      "All calculations run locally in your browser. This site uses Google Analytics for traffic statistics; comments are provided by Hyvor Talk."
  }
});
