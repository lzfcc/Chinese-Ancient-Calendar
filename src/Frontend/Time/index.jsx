import { useTranslation } from "../ui/i18n";
import Deci2Clock from "./Deci2Clock";
import Clock2Deci from "./Clock2Deci";
import NightClock from "./NightClock";
import Deci2Stage from "./Deci2Stage";
import DateToJd from "./Date";
import JD from "./JD";
import SC from "./SC";
import Year from "./Year";
import HexaZhuxi from "./HexaZhuxi";
import HexaZhuxiB from "./HexaZhuxiB";
import HexaQinghua from "./HexaQinghua";
import messages from "./messages";

export default function Time() {
  const { t } = useTranslation(messages);
  return (
    <section className="modulo">
      <h2>{t("timeHeading")}</h2>
      <Deci2Clock />
      <br />
      <Clock2Deci />
      <NightClock />
      <Deci2Stage />
      <JD />
      <br />
      <DateToJd />
      <Year />
      <br />
      <SC />
      <h2>{t("divinationHeading")}</h2>
      <HexaZhuxi />
      <HexaZhuxiB />
      <HexaQinghua />
    </section>
  );
}
