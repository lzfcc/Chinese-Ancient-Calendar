import { Pythagorean as pythagorean } from "calc/engine/guqin.js";
import { useI18n } from "../ui/i18n";
import { GenerationTool, pitchHeaders } from "./common";

const HEADERS = [
  ["", ""],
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
  ["zhonglu", "♯E"],
  ["shaoHuangzhong", "𝄪B"]
];

export default function Pythagorean() {
  const i18n = useI18n();
  return (
    <GenerationTool
      title={i18n.translate("pythagoreanTitle")}
      help="pythagorean"
      label={i18n.translate("huangzhongInput")}
      initial={81}
      buttonText={i18n.translate("btnPythagorean")}
      badges={["n/d"]}
      precisionNote="precisionRatioCent"
      html
      compute={(a) => [
        { headers: (lang) => pitchHeaders(lang, HEADERS), rows: pythagorean(a) }
      ]}
    />
  );
}
