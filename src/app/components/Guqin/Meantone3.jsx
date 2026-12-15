import { Meantone } from "calc/engine/guqin.js";
import { useI18n } from "../ui/i18n";
import { GenerationTool } from "./common";

const HEADERS = [
  "",
  "1",
  "① 4",
  "② ♭7",
  "③ ♭3",
  "④ ♭6",
  "⑤ ♭2",
  "⑥ ♭5",
  "⑦ ♯7 ♭8",
  "⑧ ♯3 ♭4",
  "⑨ ♯6 𝄫7",
  "⑩ ♯2 𝄫3",
  "⑪ ♯5 𝄫6",
  "⑫ ♯1 𝄫2",
  "⑬ ♯4",
  "⑭ 7",
  "⑮ 3",
  "⑯ 6",
  "⑰ 2",
  "⑱ 5",
  "⑲ 8"
];

export default function Meantone3() {
  const i18n = useI18n();
  return (
    <GenerationTool
      title={i18n.translate("meantone3Title")}
      help="meantone3"
      label={i18n.translate("startingPitch")}
      initial="1"
      buttonText={i18n.translate("btnMeantone3")}
      badges={["n/d", ".64"]}
      precisionNote="precisionMeantone"
      exponent
      compute={(a) => [{ headers: HEADERS, rows: Meantone(a, 3).Print2 }]}
    />
  );
}
