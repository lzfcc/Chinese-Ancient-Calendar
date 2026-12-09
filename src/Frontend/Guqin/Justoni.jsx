import { Justoni as justoni } from "engine/guqin.js";
import { useTranslation } from "../ui/i18n";
import { GenerationTool, pitchHeaders } from "./common";
import messages from "./messages";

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
  const { t } = useTranslation(messages);
  return (
    <GenerationTool
      title={t("justTitle")}
      label={t("huangzhongInput")}
      initial={1}
      buttonText={t("btnJust")}
      badges={["n/d"]}
      vertical
      compute={(a) => [{ headers: pitchHeaders(t, HEADERS), rows: justoni(a) }]}
    />
  );
}
