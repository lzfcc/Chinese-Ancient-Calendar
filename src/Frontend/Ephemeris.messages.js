// 曆書页的界面文字。计算结果（干支、宿名、神煞等）来自 src/Cal，保持中文。
import { defineMessages } from "./ui/translate";

export default defineMessages("ephemeris", {
  "zh-Hant": {
    calendarPlaceholder: "請選擇",
    year: "年份",
    yearUnit: "年",
    compute: "㤂〻如勑令",
    yearRequired: "請輸入年份。",
    yearMustBeInteger: "年份須爲整數，公元前用負數表示（0 爲公元前 1 年）。",
    yearRange: "年份範圍爲 -3807 至 9999。",
    sideSun: "日",
    sideMoon: "月",
    sideDawn: "旦",
    sideDusk: "昏",
    sideGods: "神",
    legendJd: "灰色：儒略日、儒略曆或格利高里曆日期",
    legendNayin:
      "黑色：納音、建除、黃道黑道；七曜值日、二十八宿值日、二十八禽值日",
    legendEqua: "紅色：赤道經緯宿度",
    legendCec: "黑色：極黃經緯宿度",
    legendEclp: "黃色：黃道經緯宿度",
    legendWhite: "【月】藍色：九道經度",
    legendMoonRise: "【月】綠色：出入時刻",
    legendMapo: "【月】灰色：羅㬋（正交）、月孛（月遠地點）",
    legendRise: "綠色：民用曚影時刻、日出入刻度、昏旦中星",
    legendHou: "黑色：沒滅、二十四節氣、七十二候、卦用事、土王用事",
    legendManGod: "灰色：人神、血支血忌、日遊神",
    legendLuck: "紅色：各種日神"
  },
  en: {
    calendarPlaceholder: "Choose a calendar",
    year: "Year",
    yearUnit: "",
    compute: "Compute",
    yearRequired: "Please enter a year.",
    yearMustBeInteger:
      "The year must be an integer. Use negative numbers for BCE (0 = 1 BCE).",
    yearRange: "The year must be between -3807 and 9999.",
    sideSun: "Sun",
    sideMoon: "Moon",
    sideDawn: "Dawn",
    sideDusk: "Dusk",
    sideGods: "Spirits",
    legendJd: "Grey: Julian Day; Julian or Gregorian calendar date",
    legendNayin:
      "Black: nayin (sound of the sexagenary pair), jianchu (twelve day officers), yellow-road and black-road days; ruling luminary of the day (seven luminaries), ruling lodge of the day (28 lunar lodges), ruling animal of the day (28 lodge animals)",
    legendEqua: "Red: equatorial longitude and latitude in lodge degrees",
    legendCec:
      "Black: quasi-ecliptic (jihuang) longitude and latitude in lodge degrees",
    legendEclp: "Yellow: ecliptic longitude and latitude in lodge degrees",
    legendWhite: "[Moon] Blue: Nine Roads longitude",
    legendMoonRise: "[Moon] Green: moonrise and moonset times",
    legendMapo: "[Moon] Grey: Luohou (ascending node), Yuebei (lunar apogee)",
    legendRise:
      "Green: civil twilight times, sunrise/sunset in ke, culminating stars at dusk and dawn",
    legendHou:
      "Black: mo and mie days, 24 solar terms, 72 pentads (hou), ruling hexagrams, earth-ruling periods (tuwang yongshi)",
    legendManGod:
      "Grey: body spirit (renshen), xuezhi and xueji days, wandering day spirit (riyoushen)",
    legendLuck: "Red: various day spirits"
  }
});
