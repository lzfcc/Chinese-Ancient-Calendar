import { EqualTemp } from "engine/guqin.js";
import { useTranslation } from "../ui/i18n";
import { GenerationTool, pitchHeaders } from "./common";
import messages from "./messages";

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
  const { t } = useTranslation(messages);
  return (
    <GenerationTool
      title={t("equal12Title")}
      label={t("huangzhongInput")}
      initial={1}
      buttonText={t("btnEqual12")}
      badges={[".64"]}
      vertical
      compute={(a) => [
        { headers: pitchHeaders(t, HEADERS), rows: EqualTemp(a).Print }
      ]}
    />
  );
}
