import { Pythagorean60 as pythagorean60 } from "engine/guqin.js";
import { useI18n } from "../ui/i18n";
import { GenerationTool, pitchHeaders } from "./common";

// 前 12 律沿用十二律名
const TWELVE = [
  ["huangzhong", "C"],
  ["linzhong", "G"],
  ["taicu", "D"],
  ["nanlu", "A"],
  ["guxian", "E"],
  ["yingzhong", "B"],
  ["ruibin", "♯F"],
  ["dalu", "♯C"],
  ["yize", "♯G"],
  ["jiazhong", "♯D"],
  ["wuyi", "♯A"],
  ["zhonglu", "♯E"]
];

// 京房六十律及其算出之法 www.360doc.com/document/13/0210/22/11311924_265092390.shtml
const headers = (i18n) => [
  "",
  ...pitchHeaders(i18n, TWELVE).map((name, i) =>
    i18n.translate("numbered", { n: i + 1, name })
  ),
  ...i18n
    .translate("jingfangNames")
    .split(",")
    .map((name, i) => i18n.translate("numbered", { n: i + 13, name }))
];

export default function Pythagorean60() {
  const i18n = useI18n();
  return (
    <GenerationTool
      title={i18n.translate("jingfangTitle")}
      help="jingfang"
      label={i18n.translate("huangzhongInput")}
      initial={81}
      buttonText={i18n.translate("btnJingfang")}
      badges={["n/d", ".64"]}
      precisionNote="precisionPythagorean60"
      compute={(a) => [{ headers: headers(i18n), rows: pythagorean60(a) }]}
    />
  );
}
