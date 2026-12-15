import { Meantone } from "calc/engine/guqin.js";
import { useI18n } from "../ui/i18n";
import { GenerationTool } from "./common";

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
  const i18n = useI18n();
  return (
    <GenerationTool
      title={i18n.translate("meantone4Title")}
      help="meantone4"
      label={i18n.translate("startingPitch")}
      initial="1"
      buttonText={i18n.translate("btnMeantone4")}
      badges={["n/d", ".64"]}
      precisionNote="precisionMeantone"
      exponent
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
