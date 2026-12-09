// 朔閏表页的界面文字。表头、行名与计算结果来自 src/Cal 或属历法术语，保持中文。
export default {
  "zh-Hant": {
    calendarPlaceholder: "請選擇曆法",
    autoCalendar: "自動選擇當年曆法",
    detail: "詳細信息",
    startYear: "起始年",
    endYear: "終止年",
    yearUnit: "年",
    compute: "天霝〻地霝〻",
    saveMarkdown: "保存爲.md文件",
    chooseCalendarOrAuto: "請選擇曆法，或勾選「自動選擇當年曆法」。",
    autoRange: "自動選擇曆法時，年份範圍爲 -721 至 1913。",
    yearRange: "年份範圍爲 -3807 至 9999。",
    yearsMustBeIntegers: "年份須爲整數，公元前用負數表示（0 爲公元前 1 年）。",
    startMustBeInteger: "起始年須爲整數。",
    endMustBeInteger: "終止年須爲整數。",
    tooMany: "內容過多，爲避免瀏覽器卡頓，請勾選「保存爲.md文件」後再計算。"
  },
  en: {
    calendarPlaceholder: "Choose calendars",
    autoCalendar: "Auto-select the calendar in use each year",
    detail: "Details",
    startYear: "Start year",
    endYear: "End year",
    yearUnit: "",
    compute: "Compute",
    saveMarkdown: "Save as .md file",
    chooseCalendarOrAuto:
      'Choose a calendar, or tick "Auto-select the calendar in use each year".',
    autoRange: "With auto-select, years must be between -721 and 1913.",
    yearRange: "Years must be between -3807 and 9999.",
    yearsMustBeIntegers:
      "Years must be integers. Use negative numbers for BCE (0 = 1 BCE).",
    startMustBeInteger: "The start year must be an integer.",
    endMustBeInteger: "The end year must be an integer.",
    tooMany:
      'Too much to display at once. Tick "Save as .md file" and compute again.'
  }
};
