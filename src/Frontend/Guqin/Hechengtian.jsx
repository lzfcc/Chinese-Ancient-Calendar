import { Hechengtian as hechengtian } from "engine/guqin.js";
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
  const { t } = useTranslation(messages);
  return (
    <GenerationTool
      title={t("hechengtianTitle")}
      label={t("huangzhongInput")}
      initial={177147}
      inputClass="width3"
      buttonText={t("btnHechengtian")}
      badges={["n/d"]}
      html
      compute={(a) => [
        { headers: pitchHeaders(t, HEADERS), rows: hechengtian(a) }
      ]}
    />
  );
}
