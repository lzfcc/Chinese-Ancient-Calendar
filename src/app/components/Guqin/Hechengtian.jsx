import { Hechengtian as hechengtian } from "calc/engine/guqin.js";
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
  ["beiHuangzhong", "𝄪B"]
];

export default function Hechengtian() {
  const i18n = useI18n();
  return (
    <GenerationTool
      title={i18n.translate("hechengtianTitle")}
      help="hechengtian"
      label={i18n.translate("huangzhongInput")}
      initial={177147}
      inputClass="width3"
      buttonText={i18n.translate("btnHechengtian")}
      badges={["n/d"]}
      precisionNote="precisionRatioCent"
      html
      compute={(a) => [
        { headers: (lang) => pitchHeaders(lang, HEADERS), rows: hechengtian(a) }
      ]}
    />
  );
}
