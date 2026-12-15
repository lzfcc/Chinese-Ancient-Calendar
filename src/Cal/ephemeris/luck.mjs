import { fmod } from "../parameter/functions.mjs";
import {
  ColorList,
  ClassColorList,
  ScList,
  FiveList1,
  FiveList2,
  NayinList,
  BranchList,
  MoonGodList,
  MonSindhuNameList,
  MonHexagramNameList,
  MonScaleNameList,
  StemList,
  Hexagram8List,
  FourauspiciousList,
  NumList
} from "../parameter/constants.mjs";

// 1 起算的循環序號：cycle(13, 12) = 1，cycle(0, 12) = 12（地支、月份等從 1 數起的列表用）。
// 原寫法 Math.round(x % 12.1) 在 x ≥ 73 時出錯，這裏的參數都在 1–40 以內，結果相同。
const cycle = (x, n) => ((((x - 1) % n) + n) % n) + 1;

// 歲刑：子刑卯、丑刑戌、寅刑巳、卯刑子、辰刑辰、巳刑申、午刑午、未刑丑、申刑寅、酉刑酉、戌刑未、亥刑亥（下標爲年支序號）
const SuixingList = [null, 4, 11, 6, 1, 5, 9, 7, 2, 3, 10, 8, 12];
// 奏書、博士、力士、蠶室所在八卦序號，按年支所屬三合局（Three = 1…4）
const ZoushuBoshiList = [
  null,
  { Zoushu: 1, Boshi: 5, Lishi: 7, Canshi: 8 },
  { Zoushu: 7, Boshi: 8, Lishi: 5, Canshi: 1 },
  { Zoushu: 5, Boshi: 1, Lishi: 8, Canshi: 7 },
  { Zoushu: 8, Boshi: 7, Lishi: 1, Canshi: 5 }
];
// 大煞，按年支序號除以 4 的餘數（Four = 1…4）
const DashaList = [null, 1, 10, 7, 4];

export const YearGodConvert = (a, b, YearScOrder, YuanYear) => {
  // 干，支，干支
  const MaleGong = cycle(7 - YuanYear, 9); // 男女九宮算法用《象吉通書》，見《黑水城出土元代曆日研究》
  const FemaleGong = cycle(5 + YuanYear, 9);
  const MaleFemale =
    "男" + NumList[MaleGong] + "宮女" + NumList[FemaleGong] + "宮";
  const Suixing = BranchList[SuixingList[b] ?? 4];
  const Sangmen = BranchList[cycle(b + 2, 12)];
  const Guanfu = BranchList[cycle(b + 4, 12)];
  const Suide = BranchList[cycle(b + 5, 12)];
  const Suipo = BranchList[cycle(b + 6, 12)];
  const Baihu = BranchList[cycle(b + 8, 12)];
  const Taiyin = BranchList[cycle(b + 10, 12)];
  ///////
  //  const    FeiluOrder = ( (13 - b) / 3 - 1) * 3 + Math.round(b % 3.1) - 1
  ///////
  const YearStemFive = FiveList1[Math.ceil(a / 2)];
  const PrevBranch = cycle(b + 11, 12); // 向左移動一位
  const tmp2 = 2 * Math.ceil(PrevBranch / 3); // 以3爲一單元，在那個單元，並且對應FiveList2
  const YearBranchFive =
    cycle(PrevBranch, 3) / 3 > 0.5 ? FiveList2[tmp2 - 1] : FiveList2[tmp2];
  const Three = cycle(Math.ceil((b + 1) / 3), 4);
  const Jiangjun = BranchList[cycle(Three * 3 + 7, 12)];
  const Canming = BranchList[cycle(Three * 3 + 6, 12)];
  const Canguan = BranchList[cycle(Three * 3 + 5, 12)];
  const Zoushu = Hexagram8List[ZoushuBoshiList[Three].Zoushu];
  const Boshi = Hexagram8List[ZoushuBoshiList[Three].Boshi];
  const Lishi = Hexagram8List[ZoushuBoshiList[Three].Lishi];
  const Canshi = Hexagram8List[ZoushuBoshiList[Three].Canshi];
  ///////
  const Four = cycle(b, 4); // 4個爲一單元
  let HuangfanOrder = Four * 3 - 1;
  HuangfanOrder = Four % 2 ? HuangfanOrder + 3 : HuangfanOrder - 3;
  const Huangfan = BranchList[HuangfanOrder];
  const Baowei = BranchList[(5 - Four) * 3 - 1];
  let BoshiOrder1 = Math.ceil(Four / 2) * 6 - 3;
  BoshiOrder1 = Four % 2 ? BoshiOrder1 : BoshiOrder1 - 2;
  const Fubing = StemList[BoshiOrder1];
  let JieshaOrder = Math.ceil(Four / 2) * 6;
  JieshaOrder = Four % 2 ? JieshaOrder : JieshaOrder - 3;
  const Jiesha = BranchList[JieshaOrder];
  const SuishaOrder = cycle(cycle(6 - Four, 4) + 2, 4) * 3 - 1;
  const Zaisha = BranchList[SuishaOrder - 1];
  const Suisha = BranchList[SuishaOrder];
  const Dasha = BranchList[DashaList[Four]];
  const Bingfu = BranchList[PrevBranch];
  const Sifu = Suide;
  const KuiMon = (YuanYear % 6) + 2;
  const GangMon = KuiMon + 6;
  const YearGod =
    "干" +
    YearStemFive +
    "支" +
    YearBranchFive +
    "，納音" +
    NayinList[Math.ceil(YearScOrder / 2)] +
    "。" +
    MaleFemale +
    "。魁" +
    NumList[KuiMon] +
    "月罡" +
    NumList[GangMon] +
    "月。\n太陰在" +
    Taiyin +
    "，歲德在" +
    Suide +
    "，歲刑在" +
    Suixing +
    "，歲破在" +
    Suipo +
    "；劫煞在" +
    Jiesha +
    "，災煞在" +
    Zaisha +
    "，歲煞在" +
    Suisha +
    "；將軍在" +
    Jiangjun +
    "；白虎在" +
    Baihu +
    "，黃幡在" +
    Huangfan +
    "，豹尾在" +
    Baowei +
    "；奏書在" +
    Zoushu +
    "，博士在" +
    Boshi +
    "，力士在" +
    Lishi +
    "，蠶室在" +
    Canshi +
    "；蠶官在" +
    Canguan +
    "，蠶命在" +
    Canming +
    "；官符在" +
    Guanfu +
    "，大煞在" +
    Dasha +
    "，喪門在" +
    Sangmen +
    "，病符在" +
    Bingfu +
    "，死符在" +
    Sifu +
    "；伏兵在" +
    Fubing;
  // 太歲、大將軍、太陰、歲刑、歲破、黃幡、豹尾
  return YearGod;
};
// console.log(YearGodConvert(1, 6, 51))

// 第一個年九宮                第一個月九宮
// 9   5   7                 7   3   5
// 8   1   3                 6   8   1
// 4   6   2                 2   4   9
const YearColorConvert_BACKUP = (YuanYear) => {
  const YearColor = [];
  if (YuanYear > 0) {
    const row1an = fmod(8 - YuanYear, 9);
    const row1bn = fmod(4 - YuanYear, 9);
    const row1cn = fmod(6 - YuanYear, 9);
    const row2an = fmod(7 - YuanYear, 9);
    const row2bn = fmod(0 - YuanYear, 9);
    const row2cn = fmod(2 - YuanYear, 9);
    const row3an = fmod(3 - YuanYear, 9);
    const row3bn = fmod(5 - YuanYear, 9);
    const row3cn = fmod(1 - YuanYear, 9);
    const row1a =
      `<span class='${ClassColorList[row1an]}'>` +
      ColorList[row1an] +
      NumList[row1an + 1] +
      "</span>";
    const row1b =
      `<span class='${ClassColorList[row1bn]}'>` +
      ColorList[row1bn] +
      NumList[row1bn + 1] +
      "</span>";
    const row1c =
      `<span class='${ClassColorList[row1cn]}'>` +
      ColorList[row1cn] +
      NumList[row1cn + 1] +
      "</span>";
    const row2a =
      `<span class='${ClassColorList[row2an]}'>` +
      ColorList[row2an] +
      NumList[row2an + 1] +
      "</span>";
    const row2b =
      `<span class='${ClassColorList[row2bn]}'>` +
      ColorList[row2bn] +
      NumList[row2bn + 1] +
      "</span>";
    const row2c =
      `<span class='${ClassColorList[row2cn]}'>` +
      ColorList[row2cn] +
      NumList[row2cn + 1] +
      "</span>";
    const row3a =
      `<span class='${ClassColorList[row3an]}'>` +
      ColorList[row3an] +
      NumList[row3an + 1] +
      "</span>";
    const row3b =
      `<span class='${ClassColorList[row3bn]}'>` +
      ColorList[row3bn] +
      NumList[row3bn + 1] +
      "</span>";
    const row3c =
      `<span class='${ClassColorList[row3cn]}'>` +
      ColorList[row3cn] +
      NumList[row3cn + 1] +
      "</span>";
    YearColor.push([row1a, row1b, row1c]);
    YearColor.push([row2a, row2b, row2c]);
    YearColor.push([row3a, row3b, row3c]);
  }
  return YearColor;
};
const generateColor = (formula) => {
  // 辅助函数用于生成对象
  const YearColor = [];
  const generateColorObject = (num) => {
    const index = fmod(num, 9);
    return { [ClassColorList[index]]: ColorList[index] + NumList[index + 1] };
  };
  // 计算每个位置的值，并构造对象
  for (let i = 0; i < formula.length; i++) {
    const row = Math.floor(i / 3);
    if (!YearColor[row]) {
      YearColor[row] = [];
    }
    YearColor[row].push(generateColorObject(formula[i]));
  }
  return YearColor;
};
export const YearColorConvert = (YuanYear) => {
  const formula = [
    8 - YuanYear, // row 1, column a
    4 - YuanYear, // row 1, column b
    6 - YuanYear, // row 1, column c
    7 - YuanYear, // row 2, column a
    0 - YuanYear, // row 2, column b
    2 - YuanYear, // row 2, column c
    3 - YuanYear, // row 3, column a
    5 - YuanYear, // row 3, column b
    1 - YuanYear // row 3, column c
  ];
  return generateColor(formula);
};

export const MonColorConvert = (YuanYear, i, ZhengMonScOrder) => {
  const formula = [
    7 - YuanYear * 3 - i,
    3 - YuanYear * 3 - i,
    5 - YuanYear * 3 - i,
    6 - YuanYear * 3 - i,
    8 - YuanYear * 3 - i,
    1 - YuanYear * 3 - i,
    2 - YuanYear * 3 - i,
    4 - YuanYear * 3 - i,
    9 - YuanYear * 3 - i
  ];
  const MonColor = generateColor(formula);
  const MonSc = ScList[(ZhengMonScOrder + i - 1) % 60];
  const MonSindhuName = MonSindhuNameList[i];
  const MonScaleName = MonScaleNameList[i];
  const MonHexagramName = MonHexagramNameList[i];
  const MonGod = MoonGodList[i];
  const Fourauspicious = FourauspiciousList[(i - 1) % 3];
  const MonInfo =
    "〔月建〕" +
    MonSc +
    "〔宿音卦〕" +
    MonSindhuName +
    MonScaleName +
    MonHexagramName +
    "〔吉時〕" +
    Fourauspicious +
    "〔月神〕" +
    MonGod;
  return {
    MonInfo,
    MonColor
  };
};
// console.log(MonColorConvert(111, 3))

// 大時，按月份所屬的季（Three2 = 1…4）
const DashiList = [null, 4, 1, 10, 7];

export const WangwangConvert = (i, Stem, Branch, JieNum, JieDifInt) => {
  const Four = cycle(i, 4);
  const First1 = 3 + Math.floor((i - 0.1) / 4);
  const End1 = cycle((Four - 1) * 3 + First1, 12);
  const Three1 = cycle(JieNum, 3);
  const First2 = 7 + Math.floor((JieNum - 0.1) / 3);
  const End2 = Three1 * First2;
  const Three2 = Math.ceil(i / 3);
  const Dashi = DashiList[Three2] === Branch;
  const Xiaoshi = cycle(i + 2, 12) === Branch;
  const Three3 = cycle(i + 1, 3);
  const Guiji = Stem === Three3 || Branch === Three3;
  return (
    (Branch === End1 ? "往亡" : "") +
    (JieDifInt === End2 ? "氣亡" : "") +
    (Dashi ? "大時" : "") +
    (Xiaoshi ? "小時" : "") +
    (Guiji ? "歸忌" : "") +
    (Stem === 1 + (Four - 1) * 3 ? "天李" : "") +
    (Branch % 6 === 0 ? "重日" : "")
  );
};

export const FubaoConvert = (iRaw, Stem) => {
  // 復日（報日、重日）
  const i = cycle(iRaw, 6);
  let Fu1 = 0;
  let Fu2 = 0;
  if (iRaw % 3 === 0 && (Stem === 5 || Stem === 6)) {
    Fu1 = 1;
  } else {
    if (i < 3 && (Stem === i || Stem === i + 6)) Fu1 = 1;
    else if (Stem === i - 1 || Stem === i + 5) Fu1 = 1;
  }
  if (i <= 2 && Stem === iRaw) Fu2 = 1;
  else if (i === 6 && Stem === 6) Fu2 = 1;
  else if (i === 3 && Stem === 5) Fu2 = 1;
  else if (Stem === iRaw - 1) Fu2 = 1;
  return (Fu1 ? "復一" : "") + (Fu2 ? "復二" : "");
};

// 長星、短星所在日（下標爲月份，可有兩日）
const LongStarList = [null, [7], [4], [1], [9], [15], [10], [8], [2, 5], [3, 4], [1], [11], [9]];
const ShortStarList = [null, [21], [19], [16], [25], [25], [20], [22], [18, 19], [16, 17], [14], [22], [25]];

export const LsStarConvert = (i, k) => {
  const LsStar1 = LongStarList[i]?.includes(k);
  const LsStar2 = !LsStar1 && ShortStarList[i]?.includes(k);
  const Fanzhi = cycle(13 - Math.ceil((i + 2) / 2), 6);
  return (
    (LsStar1 ? "長星" : "") +
    (LsStar2 ? "短星" : "") +
    (k === Fanzhi ? "反支" : "")
  );
};

// 每月血支：正月丑．二月寅．三月卯．四月辰．五月巳．六月午．七月未．八月申．九月酉．十月戌．十一月亥．十二月子．
// 每月血忌：正月丑2．二月未8．三月寅3．四月申9．五月卯4．六月酉10．七月辰5．八月戌11．九月巳6．十月亥12．十一月午7．十二月子1．
// 血忌、臨日所在地支（下標爲月份）；血支是月份的下一支
const BloodJiList = [null, 2, 8, 3, 9, 4, 10, 5, 11, 6, 12, 7, 1];
const LinList = [null, 7, 12, 9, 2, 11, 4, 1, 6, 3, 8, 5, 10];

export const BloodConvert = (i, Branch, k) => {
  const isZhi = Branch === cycle(i + 1, 12);
  const isJi = Branch === BloodJiList[i];
  let Blood = 0;
  if (isZhi && isJi) Blood = "血支血忌";
  else if (isZhi) Blood = "血支";
  else if (isJi) Blood = "血忌";
  const Lin = !Blood && Branch === LinList[i] && k <= 10;
  return {
    Blood,
    Lin: Lin ? "臨日" : ""
  };
};

// 日遊神
export const TouringGodConvert = (ScOrder) => {
  let TouringGod = "";
  if (ScOrder % 10 === 5 || ScOrder % 10 === 6) TouringGod = "房內中";
  else if (ScOrder >= 30 && ScOrder <= 34) TouringGod = "房內北";
  else if (ScOrder >= 37 && ScOrder <= 39) TouringGod = "房內南";
  else if (ScOrder === 40) TouringGod = "房內西";
  else if (ScOrder >= 41 && ScOrder <= 44) TouringGod = "房內東";
  return TouringGod;
};
