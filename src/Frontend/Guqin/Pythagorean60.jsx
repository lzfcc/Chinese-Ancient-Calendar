import { Pythagorean60 as pythagorean60 } from "engine/guqin.js";
import { useTranslation } from "../ui/i18n";
import { GenerationTool, pitchHeaders } from "./common";
import messages from "./messages";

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
const headers = (t) => [
  "",
  ...pitchHeaders(t, TWELVE).map((name, i) =>
    t("numbered", { n: i + 1, name })
  ),
  ...t("jingfangNames")
    .split(",")
    .map((name, i) => t("numbered", { n: i + 13, name }))
];

export default function Pythagorean60() {
  const { t } = useTranslation(messages);
  return (
    <GenerationTool
      title={t("jingfangTitle")}
      label={t("huangzhongInput")}
      initial={81}
      buttonText={t("btnJingfang")}
      badges={["n/d", ".64"]}
      compute={(a) => [{ headers: headers(t), rows: pythagorean60(a) }]}
    />
  );
}
