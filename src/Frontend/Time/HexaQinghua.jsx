import { HexoQinghuaPrint } from "engine/hexagram.js";
import { useTranslation } from "../ui/i18n";
import { HexaTool } from "./HexaTool";
import messages from "./messages";

export default function HexaQinghua() {
  const { t } = useTranslation(messages);
  return (
    <HexaTool
      title={t("qinghuaTitle")}
      button={t("qinghuaButton")}
      headers={[t("leftHexagram"), t("rightHexagram")]}
      cast={HexoQinghuaPrint}
    />
  );
}
