import { Pythagorean as pythagorean } from "engine/guqin.js";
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
  ["shaoHuangzhong", "𝄪B"]
];

export default function Pythagorean() {
  const { t } = useTranslation(messages);
  return (
    <GenerationTool
      title={t("pythagoreanTitle")}
      label={t("huangzhongInput")}
      initial={81}
      buttonText={t("btnPythagorean")}
      badges={["n/d"]}
      html
      compute={(a) => [
        { headers: pitchHeaders(t, HEADERS), rows: pythagorean(a) }
      ]}
    />
  );
}
