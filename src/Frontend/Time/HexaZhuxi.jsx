import { HexoZhuxiPrint } from "engine/hexagram.js";
import { useTranslation } from "../ui/i18n";
import { HexaTool } from "./HexaTool";
import messages from "./messages";

export default function HexaZhuxi() {
  const { t } = useTranslation(messages);
  return (
    <HexaTool
      title={t("zhuxiTitle")}
      button={t("zhuxiButton")}
      note={t("zhuxiNote")}
      headers={[t("line"), t("primaryHexagram"), t("resultingHexagram")]}
      cast={HexoZhuxiPrint}
      withRowTitle
    />
  );
}
