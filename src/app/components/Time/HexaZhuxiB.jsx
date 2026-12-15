import { HexoZhuxiBPrint } from "calc/engine/hexagram.js";
import { useI18n } from "../ui/i18n";
import { HexaTool } from "./HexaTool";

export default function HexaZhuxiB() {
  const i18n = useI18n();
  return (
    <HexaTool
      title={i18n.translate("zhuxiBTitle")}
      help="zhuxiB"
      button={i18n.translate("zhuxiBButton")}
      note={i18n.translate("zhuxiBNote")}
      headers={[
        i18n.translate("line"),
        i18n.translate("primaryHexagram"),
        i18n.translate("resultingHexagram")
      ]}
      cast={HexoZhuxiBPrint}
      withRowTitle
    />
  );
}
