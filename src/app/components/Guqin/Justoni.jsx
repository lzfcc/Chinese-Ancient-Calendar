import { Justoni as justoni } from "calc/engine/guqin.js";
import { useI18n } from "../ui/i18n";
import { GenerationTool, pitchHeaders } from "./common";

const HEADERS = [
  ["", ""],
  ["huangzhong", "C"],
  ["linzhong", "G"],
  ["taicu", "D"],
  ["nanlu", "A"],
  ["guxian", "E"],
  ["yingzhong", "B-"],
  ["ruibin", "♯F-"],
  ["dalu", "♯C-"],
  ["", "♭E+"],
  ["", "♭B+"],
  ["zhonglu", "F+"],
  ["qingHuangzhong", "C+"],
  ["", ""]
];

export default function Justoni() {
  const i18n = useI18n();
  return (
    <GenerationTool
      title={i18n.translate("justTitle")}
      help="just"
      label={i18n.translate("huangzhongInput")}
      initial={1}
      buttonText={i18n.translate("btnJust")}
      badges={["n/d"]}
      precisionNote="precisionRatioCent"
      vertical
      compute={(a) => [
        { headers: (lang) => pitchHeaders(lang, HEADERS), rows: justoni(a) }
      ]}
    />
  );
}
