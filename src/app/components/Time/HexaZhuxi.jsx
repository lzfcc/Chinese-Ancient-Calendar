import { HexoZhuxiPrint } from "calc/engine/hexagram.js";
import { useI18n } from "../ui/i18n";
import { HexaTool } from "./HexaTool";

export default function HexaZhuxi() {
  const i18n = useI18n();
  return (
    <HexaTool
      title={i18n.translate("zhuxiTitle")}
      help="zhuxi"
      button={i18n.translate("zhuxiButton")}
      note={i18n.translate("zhuxiNote")}
      headers={[
        i18n.translate("line"),
        i18n.translate("primaryHexagram"),
        i18n.translate("resultingHexagram")
      ]}
      cast={HexoZhuxiPrint}
      withRowTitle
    />
  );
}
