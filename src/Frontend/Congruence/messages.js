// 同餘页的界面文字。计算结果来自 src/Cal，保持中文。
// 字段名（field*）用于无障碍标签与校验提示；英文用小写，出现在句首时由 ui/checks.js 的 capitalize 自动大写。
import { defineMessages } from "../ui/translate";

export default defineMessages("congruence", {
  "zh-Hant": {
    // 分组标题
    groupDayan: "大衍",
    groupTiaorifa: "調日法",
    groupZhangbu: "章蔀",
    groupOrigin: "上元演紀",
    groupFromScratch: "從零開始造唐宋曆",

    // 大衍求一術
    qiuyiTitle: "大衍求一術",
    qiuyiLabelPre: "泛用",
    qiuyiLabelSmall: "用數",
    qiuyiLabelPost: " = 衍數",
    qiuyiMiddle: " × 乘率 ≡ 1 (mod 定母",
    qiuyiButton: "秦九韶",
    fieldYanshu: "衍數",
    fieldDingmu: "定母",

    // 一次同餘式
    indeterm1Title: "一次同餘式　二元一次不定方程",
    indeterm1Note:
      "ax - by = c 等價於 ax ≡ c (mod b)，有解的充要條件：(a,b)|c，卽 c 能被 a、b 的最大公因數整除",
    indeterm1Button: "●○●○",
    fieldA: "係數 a",
    fieldB: "係數 b",
    fieldC: "常數 c",

    // 大衍總數術
    sunziTitle: "大衍總數術",
    sunziButton: "孫子",
    fieldSunzi: "各組餘數、元數",
    pairsRequired: "請成對輸入餘數、元數",

    // 擬秦九韶調日法
    indetermTitle: "擬秦九韶調日法",
    indetermButton: "解同餘式",
    bigDenom: "彊母",
    smallDenomLabel: " 弱母",
    denomLabel: " 日法",
    fieldBigDenom: "彊母",
    fieldSmallDenom: "弱母",
    fieldDenom: "日法",

    // 淸人調日法三種
    denomTitle: "淸人調日法三種",
    denomSubtitle: "有日法求彊弱　累彊弱之數　顧觀光-陳久金",
    denomNote:
      "李銳「有日法求彊弱」法無需朔餘，可與秦九韶法配合使用；「累彊弱之數」法可與分數的連分數逼近配合使用",
    bigNumerLabel: " 彊子",
    bigDenomLabel: " 彊母",
    lunarFracLabel: "朔餘",
    denomButton: "李銳",
    headLunarFrac: "朔餘",
    headDenom: "日法",
    headReduced: "約餘",
    fieldBigNumer: "彊子",
    fieldLunarFrac: "朔餘",

    // 連分數
    contFracTitle: "連分數　漸進分數",
    numerLabel: "分子",
    denomOfFracLabel: " 分母",
    contFracButton: "●○●○",
    fieldNumer: "分子",
    fieldDenomOfFrac: "分母",
    denominatorZero: "分母不能爲 0。",
    deciLabel: "小數",
    contFrac1Button: "○●○●",
    fieldDeci: "小數",

    // 最大公因數、最小公倍數
    gcdTitle: "最大公因數　最小公倍數",
    gcdNote: "求多個整數或小數的最大公因數 gcd、最小公倍數 lcm",
    gcdButton: "try",
    fieldGcd: "整數或小數",

    // 分數最小公倍數
    fracLcmTitle: "分數最小公倍數",
    fracLcmNote:
      "求多組分數的最小公倍數 lcm，依次輸入各組分子、分母（整數分母用 1 表示）",
    fracLcmButton: "try",
    fieldFracLcm: "各組分子、分母",
    fracPairsRequired: "請成對輸入分子、分母",

    // 章蔀紀元法
    zhangTitle: "章蔀紀元法",
    zhangNote:
      "依次輸入斗分、歲實分母、朔餘、日法，計算相應的章法、蔀法、紀法、元法，可以用來復原一些失傳魏晉南北曆法的參數",
    zhangButton: "祖沖之變法",
    year365: "年 365+",
    month29: "　月 29+",
    slash: "/",
    fieldSolarFrac: "斗分",
    fieldSolarDenom: "歲實分母",

    // 古曆入元
    origin2Title: "古曆入元",
    origin2Button: "新造",
    month29Short: " 月 29+",
    solsticeLabel: " 冬至",
    firstLabel: " 天正朔",
    fieldSolstice: "冬至",
    fieldFirst: "天正朔",

    // 唐宋演紀
    originTitle: "唐宋演紀",
    originButton: "太史曰",
    solarFracLabel: " 斗分",
    denomPlainLabel: "日法",
    solsticeNumerLabel: " 冬至分子",
    firstNumerLabel: " 天正朔分子",
    fieldSolsticeNumer: "冬至分子",
    fieldFirstNumer: "天正朔分子",

    // 窮舉
    exhauButton: "暴力",
    lowerGreater: "{lower}不能大於{upper}。",
    exhauDenomTitle: "第一步、窮舉日法",
    exhauDenomRange: "日法 ∈ (",
    comma: ",",
    exhauDenomEnd: ") 結尾",
    noDenom: "沒有符合條件的日法",
    fieldDenomLower: "日法下限",
    fieldDenomUpper: "日法上限",
    fieldEnd: "結尾",
    endChoices: "結尾須爲 1、10、100 或 1000。",
    exhauOriginTitle: "第二步、窮舉演紀",
    year365Dot: "年 365.",
    solsticeRange: "　冬至 ∈ (",
    firstRange: ")　天正經朔 ∈ (",
    closeParen: ")",
    fieldSolarDigits: "歲實小數部分",
    solarDigitsOnly: "歲實小數部分只填小數點後的數字，如 2427762。",
    fieldSolsticeLower: "冬至下限",
    fieldSolsticeUpper: "冬至上限",
    fieldFirstLower: "天正經朔下限",
    fieldFirstUpper: "天正經朔上限",
    exhauConstTitle: "第三步、窮舉參數",
    accumYearsLabel: " 積年",
    referenceLabel: " 參照參數",
    plusMinus: "±",
    accumRange: " 參數積日 ∈ (",
    stepLabel: " 步長",
    fieldAccumYears: "積年",
    fieldReference: "參照參數",
    referenceNeedsDecimal: "參照參數須爲帶小數的數，如 27.21222。",
    fieldRange: "參照參數範圍",
    fieldAccumLower: "參數積日下限",
    fieldAccumUpper: "參數積日上限",
    fieldStep: "步長"
  },
  en: {
    groupDayan: "Great Extension methods (dayan)",
    groupTiaorifa: "Day-divisor fitting (tiaorifa)",
    groupZhangbu: "Zhang–bu cycles",
    groupOrigin: "Grand Epoch search",
    groupFromScratch: "Building a Tang–Song calendar from scratch",

    qiuyiTitle: "Dayan qiuyi (modular inverse)",
    qiuyiLabelPre: "Raw number (fanyong)",
    qiuyiLabelSmall: "reduced (yongshu)",
    qiuyiLabelPost: " = multiplicand (yanshu)",
    qiuyiMiddle: " × multiplier (chenglü) ≡ 1 (mod modulus (dingmu)",
    qiuyiButton: "Compute",
    fieldYanshu: "multiplicand (yanshu)",
    fieldDingmu: "modulus (dingmu)",

    indeterm1Title:
      "Linear congruence / linear Diophantine equation in two unknowns",
    indeterm1Note:
      "ax - by = c is equivalent to ax ≡ c (mod b). It has a solution if and only if (a,b)|c, i.e. c is divisible by the greatest common divisor of a and b",
    indeterm1Button: "Solve",
    fieldA: "coefficient a",
    fieldB: "coefficient b",
    fieldC: "constant c",

    sunziTitle: "Dayan zongshu (Chinese remainder theorem)",
    sunziButton: "Compute",
    fieldSunzi: "remainder and modulus (yuanshu) pairs",
    pairsRequired: "Enter remainders and moduli in pairs",

    indetermTitle: "Day-divisor fitting after Qin Jiushao",
    indetermButton: "Solve",
    bigDenom: "Strong denominator",
    smallDenomLabel: " Weak denominator",
    denomLabel: " Day divisor (rifa)",
    fieldBigDenom: "strong denominator",
    fieldSmallDenom: "weak denominator",
    fieldDenom: "day divisor (rifa)",

    denomTitle: "Three Qing-dynasty methods of day-divisor fitting",
    denomSubtitle:
      "Strong and weak ratios from the day divisor / Accumulating strong and weak counts / Gu Guanguang–Chen Jiujin",
    denomNote:
      "Li Rui's method of finding strong and weak ratios from the day divisor needs no synodic remainder and can be combined with Qin Jiushao's method; the method of accumulating strong and weak counts can be combined with continued-fraction approximation",
    bigNumerLabel: " Strong numerator",
    bigDenomLabel: " Strong denominator",
    lunarFracLabel: " Synodic remainder (shuoyu)",
    denomButton: "Compute",
    headLunarFrac: "Synodic remainder",
    headDenom: "Day divisor",
    headReduced: "Reduced remainder",
    fieldBigNumer: "strong numerator",
    fieldLunarFrac: "synodic remainder (shuoyu)",

    contFracTitle: "Continued fraction / convergents",
    numerLabel: "Numerator",
    denomOfFracLabel: " Denominator",
    contFracButton: "Compute",
    fieldNumer: "numerator",
    fieldDenomOfFrac: "denominator",
    denominatorZero: "The denominator cannot be 0.",
    deciLabel: "Decimal",
    contFrac1Button: "Compute",
    fieldDeci: "decimal",

    gcdTitle: "Greatest common divisor / least common multiple",
    gcdNote:
      "Greatest common divisor (gcd) and least common multiple (lcm) of several integers or decimals",
    gcdButton: "Compute",
    fieldGcd: "integers or decimals",

    fracLcmTitle: "Least common multiple of fractions",
    fracLcmNote:
      "Least common multiple (lcm) of several fractions. Enter the numerator and denominator of each fraction in turn (use 1 as the denominator of an integer)",
    fracLcmButton: "Compute",
    fieldFracLcm: "numerator and denominator pairs",
    fracPairsRequired: "Enter numerators and denominators in pairs",

    zhangTitle: "Zhang, bu, ji and yuan cycles",
    zhangNote:
      "Enter the year fraction (doufen), the year denominator, the synodic remainder (shuoyu) and the day divisor (rifa) in turn to compute the corresponding zhang, bu, ji and yuan cycles. This can be used to reconstruct the parameters of some lost calendars of the Wei, Jin and Northern and Southern dynasties",
    zhangButton: "Compute",
    year365: "Year 365+",
    month29: " Month 29+",
    slash: "/",
    fieldSolarFrac: "year fraction (doufen)",
    fieldSolarDenom: "year denominator",

    origin2Title: "Years into the epoch cycle (ancient calendars)",
    origin2Button: "Compute",
    month29Short: " Month 29+",
    solsticeLabel: " Winter solstice",
    firstLabel: " Tianzheng new moon",
    fieldSolstice: "winter solstice",
    fieldFirst: "Tianzheng new moon",

    originTitle: "Grand Epoch search (Tang–Song calendars)",
    originButton: "Compute",
    solarFracLabel: " Year fraction (doufen)",
    denomPlainLabel: " Day divisor (rifa)",
    solsticeNumerLabel: " Winter solstice numerator",
    firstNumerLabel: " Tianzheng new moon numerator",
    fieldSolsticeNumer: "winter solstice numerator",
    fieldFirstNumer: "Tianzheng new moon numerator",

    exhauButton: "Search",
    lowerGreater: "{lower} cannot be greater than {upper}.",
    exhauDenomTitle: "Step 1: exhaustive search for the day divisor",
    exhauDenomRange: "Day divisor ∈ (",
    comma: ",",
    exhauDenomEnd: ") multiple of",
    noDenom: "No day divisor matches the conditions",
    fieldDenomLower: "day divisor lower bound",
    fieldDenomUpper: "day divisor upper bound",
    fieldEnd: "multiple of",
    endChoices: "“Multiple of” must be 1, 10, 100 or 1000.",
    exhauOriginTitle: "Step 2: exhaustive search for the epoch",
    year365Dot: "Year 365.",
    solsticeRange: " Winter solstice ∈ (",
    firstRange: ") Tianzheng mean new moon ∈ (",
    closeParen: ")",
    fieldSolarDigits: "decimal digits of the year length",
    solarDigitsOnly:
      "For the year length, enter only the digits after the decimal point, e.g. 2427762.",
    fieldSolsticeLower: "winter solstice lower bound",
    fieldSolsticeUpper: "winter solstice upper bound",
    fieldFirstLower: "Tianzheng mean new moon lower bound",
    fieldFirstUpper: "Tianzheng mean new moon upper bound",
    exhauConstTitle: "Step 3: exhaustive search for the parameter",
    accumYearsLabel: " Accumulated years",
    referenceLabel: " Reference value",
    plusMinus: "±",
    accumRange: " Days into parameter cycle ∈ (",
    stepLabel: " Step",
    fieldAccumYears: "accumulated years",
    fieldReference: "reference value",
    referenceNeedsDecimal:
      "The reference value must have a decimal part, e.g. 27.21222.",
    fieldRange: "reference value tolerance",
    fieldAccumLower: "days into parameter cycle lower bound",
    fieldAccumUpper: "days into parameter cycle upper bound",
    fieldStep: "step"
  }
});
