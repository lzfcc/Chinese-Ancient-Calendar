import { TabText, useI18n } from "../ui/i18n";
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

function TimeTools() {
  const i18n = useI18n();
  return (
    <section className="modulo">
      <h2>{i18n.translate("timeHeading")}</h2>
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
      <h2>{i18n.translate("divinationHeading")}</h2>
      <HexaZhuxi />
      <HexaZhuxiB />
      <HexaQinghua />
    </section>
  );
}

// 本 tab 的命名空间：文字与说明在 src/app/locales/<语言>/time.yaml
export default function Time() {
  return (
    <TabText namespace="time">
      <TimeTools />
    </TabText>
  );
}
