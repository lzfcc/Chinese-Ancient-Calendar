import { EqualTemp } from "calc/engine/guqin.js";
import { useI18n } from "../ui/i18n";
import { GenerationTool, pitchHeaders } from "./common";

const HEADERS = [
  ["", ""],
  ["huangzhong", "C"],
  ["dalu", "♯C"],
  ["taicu", "D"],
  ["jiazhong", "♯D"],
  ["guxian", "E"],
  ["zhonglu", "F"],
  ["ruibin", "♯F"],
  ["linzhong", "G"],
  ["yize", "♯G"],
  ["nanlu", "A"],
  ["wuyi", "♯A"],
  ["yingzhong", "B"],
  ["qingHuangzhong", "C"]
];

export default function Equal12() {
  const i18n = useI18n();
  return (
    <GenerationTool
      title={i18n.translate("equal12Title")}
      help="equal12"
      label={i18n.translate("huangzhongInput")}
      initial={1}
      buttonText={i18n.translate("btnEqual12")}
      badges={[".64"]}
      precisionNote="precisionEqual"
      exponent
      vertical
      compute={(a) => [
        {
          headers: (lang) => pitchHeaders(lang, HEADERS),
          rows: EqualTemp(a).Print
        }
      ]}
    />
  );
}
