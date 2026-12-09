import { Meantone } from "engine/guqin.js";
import { useTranslation } from "../ui/i18n";
import { GenerationTool } from "./common";
import messages from "./messages";

const HEADERS_UP = [
  "",
  "C",
  "① G",
  "② D",
  "③ A",
  "④ E",
  "⑤ B",
  "⑥ ♯F",
  "⑦ ♯C",
  "⑧ ♯G",
  "⑨ ♯D",
  "⑩ ♯A",
  "⑪ ♯E",
  "⑫"
];
const HEADERS_DOWN = [
  "",
  "C",
  "① F",
  "② ♭B",
  "③ ♭E",
  "④ ♭A",
  "⑤ ♭D",
  "⑥ ♭G",
  "⑦ ♭C",
  "⑧ ♭F",
  "⑨ 𝄫B",
  "⑩ 𝄫E",
  "⑪ 𝄫A",
  "⑫ 𝄫D"
];

export default function Meantone4() {
  const { t } = useTranslation(messages);
  return (
    <GenerationTool
      title={t("meantone4Title")}
      label={t("startingPitch")}
      initial="1"
      buttonText={t("btnMeantone4")}
      badges={["n/d", ".64"]}
      compute={(a) => {
        const { Print1, Print2 } = Meantone(a);
        return [
          { headers: HEADERS_UP, rows: Print1 },
          { headers: HEADERS_DOWN, rows: Print2 }
        ];
      }}
    />
  );
}
