import { Meantone } from "engine/guqin.js";
import { useTranslation } from "../ui/i18n";
import { GenerationTool } from "./common";
import messages from "./messages";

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
  const { t } = useTranslation(messages);
  return (
    <GenerationTool
      title={t("meantone3Title")}
      label={t("startingPitch")}
      initial="1"
      buttonText={t("btnMeantone3")}
      badges={["n/d", ".64"]}
      compute={(a) => [{ headers: HEADERS, rows: Meantone(a, 3).Print2 }]}
    />
  );
}
