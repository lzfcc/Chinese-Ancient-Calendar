// 招差頁的界面文字。計算結果來自 src/Cal，保持中文。
// 說明中的 {formula} 由組件換成帶上下標的公式。
import { defineMessages } from "../ui/translate";

export default defineMessages("equation", {
  "zh-Hant": {
    pileHeading: "垛積",
    interpolationHeading: "內插",
    equationHeading: "方程",

    quoted: "「{name}」",
    mustBeNonNegativeInteger: "{field}須爲非負整數。",
    mustBePositiveInteger: "{field}須爲正整數。",
    emptyItem: "{field}中有空項，請檢查分隔符。",
    itemNotNumber: "{field}中的每一項都須爲數字。",
    tooFewItems: "{field}至少要有 {count} 個數。",

    sn1Title: "隙積術　芻童垛",
    topWidth: "頂層寬",
    topLength: "頂層長",
    layers: "層數",
    sn1Button: "沈括",

    sn3Title: "三角垛　落一形垛",
    sn4Title: "四角垛　方垛",
    solve: "解",

    interpolate1Title: "招差術",
    interpolate1Subtitle: "等間距高次內插",
    sequence: "數列",
    zhuShijie: "朱世傑",
    interpolate1Note:
      "在「數列」框中輸入一組離散値，數量 = 次數 + 1，以第一箇數爲起算點。「次數」爲進行幾次內插，卽幾次多項式。n 爲所求的數，第一箇離散値的 n 爲 1。內插公式的一般形式：{formula}。初始値爲大衍曆晷影五次差分表",

    differences: "差分",
    interpolate2Note:
      "已知差分（由低次到高次排列），求 y(n)。次數爲差分的箇數。第一箇數的 n 是 0，上面的是 1",

    interpolate3Title: "拉格朗日內插",
    interpolate3Subtitle: "不等間距高次內插",
    lagrange: "Lagrange",
    interpolate3Note:
      "數列中依次輸入各組 x, y 値。拉格朗日不等間距內插公式：y = Σ(n,1) yiLi, Li = Π(n,j=1,j≠i) (x-xj)/(xi-xj)",
    pointFormat: "請按「x,y;x,y;…」輸入，每個點兩個數",
    tooFewPoints: "至少要輸入兩個點。",
    duplicateX: "各點的 x 不能相同。",

    measureSolsTitle: "晷長 ⇒ 冬夏至時刻",
    measureSolsSubtitle: "不等間距二次內插求極值",
    daysAndShadows: "日數,影長",
    measureSolsButton: "不是線性插值",
    sixNumbers: "「日數,影長」須爲 6 個數：d1,l1,d2,l2,d3,l3。",

    equa1Title: "二分迭代法",
    equa1Note:
      "從高次到低次輸入系數，用逗號 , 隔開，如 -2,0,3,1 表示 -2x^3 + 3x + 1 = 0",
    coefficients: "系數",
    rootEstimate: "估根",

    sqrt1Title: "九章算術開方術",
    sqrt1Subtitle: "劉徽開方術",
    sqrt1NoteBook: "九章算術",
    sqrt1Note: "開方術。模式 2：開平方；模式 3：開立方",
    radicand: "被開方數",
    degree: "次數",
    extractRoot: "開方",

    sqrt3Title: "累減開方術",
    sqrt3Subtitle: "招差開方術　級數開方術　蟬聯法",
    sqrt3Note: "可選次數：2、3、5、7、9"
  },
  en: {
    pileHeading: "Pile sums (duoji)",
    interpolationHeading: "Interpolation",
    equationHeading: "Equations",

    quoted: "“{name}”",
    mustBeNonNegativeInteger: "{field} must be a non-negative integer.",
    mustBePositiveInteger: "{field} must be a positive integer.",
    emptyItem: "{field} contains an empty item; check the separators.",
    itemNotNumber: "Every item in {field} must be a number.",
    tooFewItems: {
      one: "{field} needs at least {count} number.",
      other: "{field} needs at least {count} numbers."
    },

    sn1Title:
      "Gap-volume method (xijishu): truncated rectangular pyramid pile (chutong duo)",
    topWidth: "Top layer width",
    topLength: "Top layer length",
    layers: "Number of layers",
    sn1Button: "Compute",

    sn3Title: "Triangular pile (sanjiao duo): luoyi pile",
    sn4Title: "Square pyramidal pile (sijiao duo): square pile (fang duo)",
    solve: "Solve",

    interpolate1Title: "Zhaocha (finite-difference) interpolation",
    interpolate1Subtitle: "Higher-order interpolation at equal intervals",
    sequence: "Sequence",
    zhuShijie: "Compute",
    interpolate1Note:
      "Enter a set of discrete values in the “Sequence” box; their count = order + 1, counting from the first value. The “order” is how many orders of differences are used, i.e. the degree of the polynomial. n is the point sought; the first discrete value has n = 1. General form of the interpolation formula: {formula}. The default values are the fifth-order difference table of gnomon shadow lengths in the 大衍 calendar.",

    differences: "Differences",
    interpolate2Note:
      "Given the differences (from lowest to highest order), find y(n). The order is the number of differences. Here the first value has n = 0; in the tool above it has n = 1.",

    interpolate3Title: "Lagrange interpolation",
    interpolate3Subtitle: "Higher-order interpolation at unequal intervals",
    lagrange: "Compute",
    interpolate3Note:
      "Enter the x, y pairs one after another in the sequence. Lagrange interpolation formula for unequal intervals: y = Σ(n,1) yiLi, Li = Π(n,j=1,j≠i) (x-xj)/(xi-xj)",
    pointFormat: "Enter points as “x,y;x,y;…”, two numbers per point.",
    tooFewPoints: "Enter at least two points.",
    duplicateX: "The points must all have different x values.",

    measureSolsTitle: "Gnomon shadow length ⇒ time of the solstices",
    measureSolsSubtitle:
      "Finding the extremum by quadratic interpolation at unequal intervals",
    daysAndShadows: "Days, shadow lengths",
    measureSolsButton: "Compute",
    sixNumbers:
      "“Days, shadow lengths” must be exactly 6 numbers: d1,l1,d2,l2,d3,l3.",

    equa1Title: "Bisection method",
    equa1Note:
      "Enter the coefficients from the highest to the lowest degree, separated by commas; e.g. -2,0,3,1 means -2x^3 + 3x + 1 = 0",
    coefficients: "Coefficients",
    rootEstimate: "Root estimate",

    sqrt1Title: "Root extraction in the Nine Chapters",
    sqrt1Subtitle: "Liu Hui’s root extraction method",
    sqrt1NoteBook: "Nine Chapters on the Mathematical Art",
    sqrt1Note:
      ": root extraction method. Mode 2: square root; mode 3: cube root",
    radicand: "Radicand",
    degree: "Degree",
    extractRoot: "Extract root",

    sqrt3Title: "Root extraction by repeated subtraction (leijian kaifang)",
    sqrt3Subtitle:
      "Root extraction by finite differences · by series · chanlian method",
    sqrt3Note: "Available degrees: 2, 3, 5, 7, 9"
  }
});
