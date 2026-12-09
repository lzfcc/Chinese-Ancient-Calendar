// 琴律页的界面文字。计算结果（行名、音名、唱名等）来自 src/Cal，保持中文。
// 律名表头用 pitchHeader 组合：律名 + 西洋音名。
import { defineMessages } from "../ui/translate";

export default defineMessages("guqin", {
  "zh-Hant": {
    // 分组标题
    basics: "基礎",
    pitchGeneration: "生律",
    justTuning: "純律",
    temperedTuning: "調律",
    equalTemperament: "等程律",
    tuningMethod: "品弦法",
    huiPositions: "徽位",
    transcription: "打譜第一步",

    // 共用标签
    tuningMode: "弦法",
    temperament: "律制",
    gongString: "宮弦",
    zhiString: "徵弦",
    baseFrequency: "基準頻率",
    outputMode: "輸出",
    huangzhongInput: "黃鐘",
    startingPitch: "始發律",
    simple: "簡潔",
    strict: "嚴格",
    huiUnit: "{n} 徽",
    tablatureInput: "減字譜",
    gongStringMustBeInteger: "宮弦須爲 1 至 7 的整數。",
    zhiStringMustBeInteger: "徵弦須爲 1 至 7 的整數。",
    noSuchTemperament: "此弦法沒有「{temperament}」的資料。",
    mustBePositive: "{field}須爲正數，可寫作整數、小數或分數。",
    lengthOutOfRange: "弦長須爲 0 至 1 之間的小數或分數。",
    listSep: "、",

    // 按钮（作者的原文；英文一律用平实动词）
    btnCent: "frq2cent",
    btnFrequency: "cent2frq",
    btnFret2Leng: "fret2leng",
    btnLeng2Fret: "leng2fret",
    btnPythagorean: "三分損益",
    btnJingfang: "京房",
    btnJust: "幽蘭",
    btnHechengtian: "何承天",
    btnMeantone4: "1/4",
    btnMeantone3: "1/3",
    btnEqual12: "朱載堉",
    btnEqual19: "嚶嚶嚶",
    btnTuning: "算",
    btnFretPitch: "算算算",
    btnBetweenFret: "算算算",
    btnPosition2Pitch: "哇",

    // 頻率比 ⇌ 八度値、音分
    centTitle: "頻率比 ⇌ 八度値、音分",
    centNote: "可輸入整數、分數、小數",
    frequency: "頻率",
    denominator: "分母",
    cent: "音分",
    frequencyRatio: "頻率比",

    // 徽位 ⇌ 弦長
    fretTitle: "徽位 ⇌ 弦長",
    fretNote: "支持 13.111，13 1/9，118/9 等格式",
    huiPosition: "徽位",
    lengthNote: "輸入 0—1 之間的小數或分數",
    stringLength: "弦長",
    huiOutOfRange: "沒有這個徽位，請輸入 0 至 16 之間的數。",

    // 生律
    pythagoreanTitle: "五度相生律",
    jingfangTitle: "京房六十律",
    justTitle: "五限純律",
    hechengtianTitle: "新律",
    meantone4Title: "四分音差折中律",
    meantone3Title: "三分音差折中律",
    equal12Title: "十二等程律　新法密率",
    equal19Title: "十九等程律",
    pitchHeader: "{name}{note}",
    numbered: "{n}{name}",
    huangzhong: "黃鐘",
    dalu: "大呂",
    taicu: "太簇",
    jiazhong: "夾鐘",
    guxian: "姑洗",
    zhonglu: "仲呂",
    ruibin: "蕤賓",
    linzhong: "林鐘",
    yize: "夷則",
    nanlu: "南呂",
    wuyi: "无射",
    yingzhong: "應鐘",
    qingHuangzhong: "淸黃鐘",
    shaoHuangzhong: "少黃鐘",
    beiHuangzhong: "倍黃鐘",
    // 京房六十律第 13 至 60 律，以逗号分隔
    jingfangNames:
      "執始,去滅,時息,結躬,燮虞,遲內,盛燮,分否,解形,開時,閉掩,南中,丙盛,安度,屈齊,歸期,路時,未育,離宮,淩陰,去南,族嘉,鄰齊,內負,分動,歸嘉,隨期,未卯,形始,遲時,制時,少出,分積,爭南,期保,物應,質末,否與,形晉,夷汗,依行,色育,謙待,未知,白呂,南授,分鳥,南事",

    // 品弦法
    tuningTitle: "品弦法",
    zhunfa: "準法",
    huifa1: "徽一",
    huifa2: "徽二",
    huifa3: "徽三",
    huifa4: "徽四",
    xinfaMilu: "新法密率",
    pitchName: "音名",
    solfegeName: "唱名",
    adjacentCent: "鄰弦音分",

    // 徽位
    fretPitchTitle: "徽位音",
    betweenFretTitle: "律內音",
    stopped: "按音",
    harmonics: "泛音",
    sevenLimit: "七限純律",
    open: "散",

    // 打譜第一步
    position2PitchTitle: "減字譜 ⇒ 唱名、頻率比、頻率",
    helpFormat:
      "【格式】「類型，徽位，弦;」。s 散音 「s,6;」。f 泛音；長段泛音用 「[]」 包裹，如 「[7,6;9,3];」 = 「f,7,6;f,9,3;」。l 連音（上滑下滑）「7,7;l,7」，zh 撞，「7,7;zh;」。qi 起，「7,7;qi;」 空弦帶起；「7,7;qi,7.6;」 七徽六搯起。shang 上，xia 下 「9,1;shang」，（fenkai 分開。suo3 璅三聲，suo7 璅七聲，suo9 璅九聲 「s,7;suo7;」dayuan 打圓。）",
    helpGong:
      " 【宮弦】以幾弦爲宮音。大多數曲子都是以三弦爲宮的正調【徵弦】一些調沒有宮音散音，就填徵弦。如果填了徵弦，會覆蓋宮弦的輸入參數",
    helpBaseFrequency: " 【基準頻率】卽正調五弦頻率",
    helpStrict:
      "【嚴格模式】默認否，程序會自動將音準歸到標準音高，例如按音徽分大多是約值，程序將自動調整。如果勾選「嚴格」開啟嚴格模式，輸出模式 1、2 顯示 undefined，可以將輸出模式切換到 3，查看頻率比。",
    helpResultBefore:
      "【顯示結果】৹ 泛音；◠ 連音；^ 撞；· 在左表示高一個八度，· 在右表示低一個八度；",
    helpOverline: "上劃線",
    helpUnderline: "下劃線",
    helpOverlineMeaning: " 高一、兩個普通音差，",
    helpUnderlineMeaning:
      " 低一、兩個普通音差。普通音差＝ 大全音 ﹣ 小全音 ＝ 81/80 = 21.5 音分。",
    tablatureRequired: "請輸入減字譜。"
  },
  en: {
    basics: "Basics",
    pitchGeneration: "Pitch generation",
    justTuning: "Just intonation",
    temperedTuning: "Tempered tunings",
    equalTemperament: "Equal temperament",
    tuningMethod: "String tuning (pinxianfa)",
    huiPositions: "Hui positions",
    transcription: "Transcription, step one (dapu)",

    tuningMode: "Tuning",
    temperament: "Temperament",
    gongString: "Gong string",
    zhiString: "Zhi string",
    baseFrequency: "Reference frequency",
    outputMode: "Output",
    huangzhongInput: "Huangzhong",
    startingPitch: "Starting pitch",
    simple: "Compact",
    strict: "Strict",
    huiUnit: "hui {n}",
    tablatureInput: "Jianzi tablature",
    gongStringMustBeInteger: "The gong string must be an integer from 1 to 7.",
    zhiStringMustBeInteger: "The zhi string must be an integer from 1 to 7.",
    noSuchTemperament:
      "No data for “{temperament}” is available for this tuning.",
    mustBePositive: "{field} must be a positive integer, decimal or fraction.",
    lengthOutOfRange:
      "The string length must be a decimal or fraction between 0 and 1.",
    listSep: ", ",

    btnCent: "Convert",
    btnFrequency: "Convert",
    btnFret2Leng: "Convert",
    btnLeng2Fret: "Convert",
    btnPythagorean: "Compute",
    btnJingfang: "Compute",
    btnJust: "Compute",
    btnHechengtian: "Compute",
    btnMeantone4: "Compute",
    btnMeantone3: "Compute",
    btnEqual12: "Compute",
    btnEqual19: "Compute",
    btnTuning: "Compute",
    btnFretPitch: "Compute",
    btnBetweenFret: "Compute",
    btnPosition2Pitch: "Compute",

    centTitle: "Frequency ratio ⇌ octaves, cents",
    centNote: "Integers, fractions and decimals are accepted",
    frequency: "Frequency",
    denominator: "Denominator",
    cent: "Cents",
    frequencyRatio: "Frequency ratio",

    fretTitle: "Hui position ⇌ string length",
    fretNote: "Formats such as 13.111, 13 1/9 and 118/9 are accepted",
    huiPosition: "Hui position",
    lengthNote: "Enter a decimal or fraction between 0 and 1",
    stringLength: "String length",
    huiOutOfRange: "No such hui position. Enter a number from 0 to 16.",

    pythagoreanTitle: "Pythagorean tuning (cycle of fifths)",
    jingfangTitle: "Jing Fang’s 60 pitches",
    justTitle: "5-limit just intonation",
    hechengtianTitle: "He Chengtian’s new temperament (xinlü)",
    meantone4Title: "Quarter-comma meantone",
    meantone3Title: "Third-comma meantone",
    equal12Title:
      "12-tone equal temperament — Zhu Zaiyu’s new precise ratio (xinfa milü)",
    equal19Title: "19-tone equal temperament",
    pitchHeader: "{name} {note}",
    numbered: "{n} {name}",
    huangzhong: "Huangzhong",
    dalu: "Dalü",
    taicu: "Taicu",
    jiazhong: "Jiazhong",
    guxian: "Guxian",
    zhonglu: "Zhonglü",
    ruibin: "Ruibin",
    linzhong: "Linzhong",
    yize: "Yize",
    nanlu: "Nanlü",
    wuyi: "Wuyi",
    yingzhong: "Yingzhong",
    qingHuangzhong: "Qing Huangzhong",
    shaoHuangzhong: "Shao Huangzhong",
    beiHuangzhong: "Bei Huangzhong",
    jingfangNames:
      "Zhishi,Qumie,Shixi,Jiegong,Xieyu,Chinei,Shengxie,Fenpi,Jiexing,Kaishi,Biyan,Nanzhong,Bingsheng,Andu,Quqi,Guiqi,Lushi,Weiyu,Ligong,Lingyin,Qunan,Zujia,Linqi,Neifu,Fendong,Guijia,Suiqi,Weimao,Xingshi,Chishi,Zhishi,Shaochu,Fenji,Zhengnan,Qibao,Wuying,Zhimo,Piyu,Xingjin,Yihan,Yixing,Seyu,Qiandai,Weizhi,Bailü,Nanshou,Fenniao,Nanshi",

    tuningTitle: "String tuning (pinxianfa)",
    zhunfa: "Zhun method",
    huifa1: "Hui method 1",
    huifa2: "Hui method 2",
    huifa3: "Hui method 3",
    huifa4: "Hui method 4",
    xinfaMilu: "12-TET (xinfa milü)",
    pitchName: "Pitch name",
    solfegeName: "Solfège name",
    adjacentCent: "Cents from adjacent string",

    fretPitchTitle: "Pitches at the hui positions",
    betweenFretTitle: "Pitches between the hui",
    stopped: "Stopped notes",
    harmonics: "Harmonics",
    sevenLimit: "7-limit just intonation",
    open: "Open",

    position2PitchTitle:
      "Jianzi notation ⇒ solfège names, frequency ratios, frequencies",
    helpFormat:
      "[Format] “type,hui position,string;”. s = open string, e.g. “s,6;”. f = harmonic; wrap a long harmonic passage in “[]”, e.g. “[7,6;9,3];” = “f,7,6;f,9,3;”. l = slide (up or down), “7,7;l,7”; zh = zhuang (bump), “7,7;zh;”. qi = qi (pluck-off): “7,7;qi;” pluck off to the open string; “7,7;qi,7.6;” pluck off at hui 7.6. shang = slide up, xia = slide down, “9,1;shang” (fenkai = separate; suo3, suo7, suo9 = suo with three, seven, nine sounds, “s,7;suo7;”; dayuan = circling).",
    helpGong:
      " [Gong string] The string that sounds the gong degree. Most pieces use the standard tuning with the gong on string 3. [Zhi string] For tunings with no open-string gong, enter the zhi string instead. If the zhi string is given, it overrides the gong string.",
    helpBaseFrequency:
      " [Reference frequency] The frequency of string 5 in standard tuning.",
    helpStrict:
      "[Strict mode] Off by default: the program snaps intonation to standard pitches (for example, stopped-note hui positions are mostly approximate and are adjusted automatically). With “Strict” ticked, output modes 1 and 2 show undefined; switch to output mode 3 to see the frequency ratios.",
    helpResultBefore:
      "[Results] ৹ harmonic; ◠ slide; ^ zhuang; a dot · on the left means one octave higher, on the right one octave lower; ",
    helpOverline: "overline",
    helpUnderline: "underline",
    helpOverlineMeaning: ": one or two syntonic commas higher; ",
    helpUnderlineMeaning:
      ": one or two syntonic commas lower. Syntonic comma = major whole tone − minor whole tone = 81/80 = 21.5 cents.",
    tablatureRequired: "Please enter the jianzi tablature."
  }
});
