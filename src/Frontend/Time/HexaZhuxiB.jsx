import { HexoZhuxiBPrint } from "engine/hexagram.js";
import { useTranslation } from "../ui/i18n";
import { HexaTool } from "./HexaTool";
import messages from "./messages";

export default function HexaZhuxiB() {
  const { t } = useTranslation(messages);
  return (
    <HexaTool
      title={t("zhuxiBTitle")}
      button={t("zhuxiBButton")}
      note={t("zhuxiBNote")}
      headers={[t("line"), t("primaryHexagram"), t("resultingHexagram")]}
      cast={HexoZhuxiBPrint}
      withRowTitle
    />
  );
}
