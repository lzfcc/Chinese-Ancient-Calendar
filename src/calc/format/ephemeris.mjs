// 古曆和現代曆共用輸出格式，不在此處引入兩種計算各自的數據表。
// 將 CalEph 的各項月日數組轉爲按月、日排列的記錄，保留原來從 1 起算的月份。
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

export const formatEphemeris = (result) => {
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
