import { EqualTemp } from "calc/engine/guqin.js";
import { useI18n } from "../ui/i18n";
import { GenerationTool } from "./common";

const HEADERS = [
  "",
  "",
  "① ♯1 𝄫2",
  "② ♭2",
  "③ 2",
  "④ ♯2 𝄫3",
  "⑤ ♭3",
  "⑥ 3",
  "⑦ ♯3 ♭4",
  "⑧ 4",
  "⑨ ♯4",
  "⑩ ♭5",
  "⑪ 5",
  "⑫ ♯5 𝄫6",
  "⑬ ♭6",
  "⑭ 6",
  "⑮ ♯6 𝄫7",
  "⑯ ♭7",
  "⑰ 7",
  "⑱ ♯7 ♭1",
  "⑲ 1"
];

export default function Equal19() {
  const i18n = useI18n();
  return (
    <GenerationTool
      title={i18n.translate("equal19Title")}
      help="equal19"
      label={i18n.translate("startingPitch")}
      initial={1}
      buttonText={i18n.translate("btnEqual19")}
      badges={[".64"]}
      precisionNote="precisionEqual"
      exponent
      vertical
      compute={(a) => [{ headers: HEADERS, rows: EqualTemp(a, 19).Print }]}
    />
  );
}
