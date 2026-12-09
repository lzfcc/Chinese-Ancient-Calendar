import { HexoQinghuaPrint } from "engine/hexagram.js";
import { useT } from "../ui/i18n";
import { HexaTool } from "./shared";
import messages from "./messages";

export default function HexaQinghua() {
  const t = useT(messages);
  return (
    <HexaTool
      title={t("qinghuaTitle")}
      button={t("qinghuaButton")}
      headers={[t("leftHexagram"), t("rightHexagram")]}
      cast={HexoQinghuaPrint}
    />
  );
}
