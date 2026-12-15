import CalNewm from "../../Cal/newmoon/index.mjs";
import CalNewm_DE from "../../Cal/newmoon/index_de.mjs";
import CalEph from "../../Cal/ephemeris/index.mjs";
import CalEph_Modern from "../../Cal/ephemeris/eph_modern.mjs";
import Para from "../../Cal/parameter/calendars.mjs";

const AutoCal = (year) => {
  if (year < -721 || year > 1913) {
    throw new Error("自動選擇的年份範圍：-721到1913");
  }
  const Cals = [];
  for (const [Cal, CalPara] of Object.entries(Para)) {
    const ApplyRange = CalPara.ApplyYear || []; // 兼容 ApplyRange 为空
    for (const [start, end] of ApplyRange) {
      if (year >= start && year <= end) {
        Cals.push(Cal);
        break;
      }
    }
  }
  return Cals;
};
// console.log (AutoCal(1150))

const PrintNewm = (result) => {
  const {
    YearInfo,
    MonthPrint,
    NewmAvgScPrint,
    NewmScPrint,
    NewmAvgDeciPrint,
    NewmNowlineDeciPrint,
    NewmAcrDeciPrint,
    NewmDeci3Print,
    NewmDeci2Print,
    NewmDeci1Print,
    NewmEquaPrint,
    NewmEclpPrint,
    SyzygyScPrint,
    SyzygyDeciPrint,
    TermDownNamePrint,
    TermDownAcrScPrint,
    TermDownAcrDeciPrint,
    TermDownScPrint,
    TermDownDeciPrint,
    TermDownEquaPrint,
    TermDownEclpPrint,
    TermUpAcrSc,
    TermUpAcrDeci
  } = result;
  // YearInfo 现为对象数组（网页端由 Newm.jsx 的 renderYearInfo 渲染），按同样方式拼成文字
  let Print = Array.isArray(YearInfo)
    ? YearInfo.filter(Boolean)
        .map((item) => Object.values(item).join(" "))
        .join(" ")
    : YearInfo;
  Print += "\n**月** " + MonthPrint.join(" ") + "\n";
  if (NewmScPrint.length > 0) {
    Print += "**定朔** " + NewmScPrint.join(" ") + "\n";
    NewmAcrDeciPrint;
    if (NewmAcrDeciPrint.length > 0) {
      Print += "注曆 " + NewmNowlineDeciPrint.join(" ") + "\n";
      Print += "交食 " + NewmAcrDeciPrint.join(" ") + "\n";
    }
    if (NewmDeci3Print.length > 0) {
      Print += "三次 " + NewmDeci3Print.join(" ") + "\n";
    }
    if (NewmDeci2Print.length > 0) {
      Print += "二次 " + NewmDeci2Print.join(" ") + "\n";
    }
    if (NewmDeci1Print.length > 0) {
      Print += "線性 " + NewmDeci1Print.join(" ") + "\n";
    }
    Print +=
      "**平朔** " +
      NewmAvgScPrint.join(" ") +
      "\n**分** " +
      NewmAvgDeciPrint.join(" ") +
      "\n";
  } else {
    Print +=
      "**平朔** " +
      NewmAvgScPrint.join(" ") +
      "\n**分** " +
      NewmAvgDeciPrint.join(" ") +
      "\n";
  }
  if ((NewmEquaPrint || []).length > 0) {
    Print += "**赤道** " + NewmEquaPrint.join(" ") + "\n";
  }
  if ((NewmEclpPrint || []).length > 0) {
    Print += "**黃道** " + NewmEclpPrint.join(" ") + "\n";
  }
  Print +=
    "**望** " +
    SyzygyScPrint.join(" ") +
    "\n**分** " +
    SyzygyDeciPrint.join(" ") +
    "\n**中氣** " +
    TermDownNamePrint.join(" ") +
    "\n";
  if ((TermUpAcrSc || []).length > 0) {
    Print += "**節氣** " + TermUpAcrSc.join(" ") + "\n";
    Print += "**分** " + TermUpAcrDeci.join(" ") + "\n";
  }
  if (NewmAcrDeciPrint.length > 0) {
    Print +=
      "平氣 " +
      TermDownScPrint.join(" ") +
      "\n**分** " +
      TermDownDeciPrint.join(" ") +
      "\n";
  } else {
    Print +=
      "**平氣** " +
      TermDownScPrint.join(" ") +
      "\n**分** " +
      TermDownDeciPrint.join(" ") +
      "\n";
  }
  if (TermDownAcrScPrint.length > 0) {
    Print +=
      "**定氣** " +
      TermDownAcrScPrint.join(" ") +
      "\n**分** " +
      TermDownAcrDeciPrint.join(" ") +
      "\n";
  }
  if ((TermDownEquaPrint || []).length > 0) {
    Print += "**赤道**" + TermDownEquaPrint.join(" ") + "\n";
  }
  if ((TermDownEclpPrint || []).length > 0) {
    Print += "**黃道**" + TermDownEclpPrint.join(" ") + "\n";
  }
  return Print + "\n";
};

/**
 * 格式化字符串，用于输入文件。只有模式 1（朔閏表）；曆書打印（模式 2）已刪除（author-review R15）
 * @param {*} mode
 * @param {*} start
 * @param {*} end
 * @param {*} isAuto
 * @param {*} list
 */
export const outputFile = (mode, start, end, isAuto, listRaw) => {
  if (mode !== 1) throw new Error("outputFile 只支持模式 1（朔閏表）");
  const printData = [];
  start = Math.trunc(start);
  end = Math.trunc(end);
  let k = 0;
  for (let Year = start; Year <= end; Year++) {
    const AutoCals = isAuto ? AutoCal(Year) : [];
    let list = listRaw.concat(AutoCals);
    list = Array.from(new Set(list));
    for (let i = 0; i < list.length; i++) {
      const result = CalNewm(list[i], Year);
      const Era = result[0].Era;
      printData[k] = printData[k] || [Era];
      printData[k].push(PrintNewm(result[0]));
      k++;
    }
  }
  return printData;
};
// console.log(outputFile(1, -666, -666, false, ["Jiazi"]));
/**
 * 格式化对象，用于前端解析
 * @param {*} start
 * @param {*} end
 * @param {*} isAuto
 * @param {*} list
 */

export const outputNewmWeb = (start, end, isAuto, listRaw) => {
  const data = [];
  start = Math.trunc(start);
  end = Math.trunc(end);
  listRaw = Array.isArray(listRaw) ? listRaw : [listRaw];
  listRaw = listRaw.filter((i) => i && i.trim()); // 去除空字符串
  let k = 0;
  for (let Year = start; Year <= end; Year++) {
    const AutoCals = isAuto ? AutoCal(Year) : [];
    let list = listRaw.concat(AutoCals);
    list = Array.from(new Set(list)); // 合併重複內容
    for (let i = 0; i < list.length; i++) {
      const result = CalNewm(list[i], Year)[0];
      result.id = list[i] + Year; // 给每个item一个唯一id在前端正确缓存高度
      result.Count = list.length;
      data[k] = data[k] || [];
      data[k].push(result);
      k++;
    }
  }
  return data;
};
// console.log(outputNewmWeb(982, 984, true, []))

export const outputNewmWeb_DE = (start, end, Longitude) => {
  const data = [];
  start = Math.trunc(start);
  end = Math.trunc(end);
  let k = 0;
  for (let Year = start; Year <= end; Year++) {
    const result = CalNewm_DE(Year, Year, Longitude)[0];
    result.id = Year; // 给每个item一个唯一id在前端正确缓存高度
    result.Count = 1;
    data[k] = data[k] || [];
    data[k].push(result);
    k++;
  }
  return data;
};

/**
 * 将 CalEph 输出转换成以月日维度的输出。lzfcc 2021清明節寫了整整一個下午
 * CalEph：{
        Equa: [Array(31), Array(30),...] (length = 13)
        Duskstar: [Array(31), Array(30),...] (length = 13)
    }
    =>
    Day: [
        [
            { Equa: ..., Duskstar: ..., ... }, (1 月 1 日)
            { Equa: ..., Duskstar: ..., ... }, (1 月 2 日)
            ...
        ],
        [
            { Equa: ..., Duskstar: ..., ... }, (2 月 1 日)
            { Equa: ..., Duskstar: ..., ... }, (2 月 2 日)
            ...
        ],
        ...,
        [...]
    ]
 * @param {*} CalInfo 
 * @returns 
 */
const ephView = (CalInfo) => {
  const Day = [];
  Object.entries(CalInfo).forEach(([key, monthValue]) => {
    for (let i = 1; i < CalInfo.Sc.length; i++) {
      Day[i] = Day[i] || [];
      if (
        Array.isArray(monthValue) &&
        Array.isArray(monthValue[i]) &&
        monthValue[i].length
      ) {
        const MonthList = monthValue[i];
        MonthList.forEach((dayValue, j) => {
          if (!dayValue) return;
          Day[i][j] = Day[i][j] || {};
          Day[i][j][key] = dayValue;
        });
      }
    }
  });
  return Day;
};
export const outputEphWeb = (year, Name) => {
  const [result] = CalEph(Name, year);
  const {
    Era,
    Title,
    YearColor,
    DayAccum,
    YearGod,
    MonName,
    MonInfo,
    MonColor,
    ...OtherResult
  } = result;
  return {
    Era,
    Title,
    YearColor,
    DayAccum,
    YearGod,
    MonName,
    MonInfo,
    MonColor,
    DayData: ephView(OtherResult)
  };
};

export const outputEphModernWeb = (
  year,
  Longitude,
  Latitude,
  h,
  MansSystem
) => {
  year = +year;
  Longitude = +Longitude;
  Latitude = +Latitude;
  h = +h;
  const [result] = CalEph_Modern(
    year,
    undefined,
    Longitude,
    Latitude,
    h,
    MansSystem
  );
  const {
    Era,
    Title,
    YearColor,
    DayAccum,
    YearGod,
    MonName,
    MonInfo,
    MonColor,
    ...OtherResult
  } = result;
  return {
    Era,
    Title,
    YearColor,
    DayAccum,
    YearGod,
    MonName,
    MonInfo,
    MonColor,
    DayData: ephView(OtherResult)
  };
};
