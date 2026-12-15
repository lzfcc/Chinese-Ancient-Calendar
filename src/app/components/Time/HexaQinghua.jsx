import { HexoQinghuaPrint } from "calc/engine/hexagram.js";
import { useI18n } from "../ui/i18n";
import { HexaTool } from "./HexaTool";

export default function HexaQinghua() {
  const i18n = useI18n();
  return (
    <HexaTool
      title={i18n.translate("qinghuaTitle")}
      help="qinghua"
      button={i18n.translate("qinghuaButton")}
      headers={[
        i18n.translate("leftHexagram"),
        i18n.translate("rightHexagram")
      ]}
      cast={HexoQinghuaPrint}
    />
  );
}
