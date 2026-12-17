import { TabText, useI18n } from "../ui/i18n";
import Cent from "./Cent";
import Frequency from "./Frequency";
import Justoni from "./Justoni";
import Pythagorean from "./Pythagorean";
import Pythagorean60 from "./Pythagorean60";
import Hechengtian from "./Hechengtian";
import Meantone4 from "./Meantone4";
import Meantone3 from "./Meantone3";
import Fret2Leng from "./Fret2Leng";
import Leng2Fret from "./Leng2Fret";
import Equal12 from "./Equal12";
import Equal19 from "./Equal19";
import Tuning from "./Tuning";
import FretPitch from "./FretPitch";
import BetweenFret from "./BetweenFret";
import Position2Pitch from "./Position2Pitch";

function GuqinTools() {
  const i18n = useI18n();
  return (
    <section className="modulo">
      <h2>{i18n.translate("basics")}</h2>
      <Cent />
      <br />
      <Frequency />
      <Fret2Leng />
      <br />
      <Leng2Fret />
      <h2>{i18n.translate("pitchGeneration")}</h2>
      <h3>{i18n.translate("justTuning")}</h3>
      <Pythagorean />
      <Pythagorean60 />
      <Justoni />
      <h3>{i18n.translate("temperedTuning")}</h3>
      <Hechengtian />
      <Meantone4 />
      <Meantone3 />
      <h3>{i18n.translate("equalTemperament")}</h3>
      <Equal12 />
      <Equal19 />
      <h2>{i18n.translate("tuningMethod")}</h2>
      <Tuning />
      <h2>{i18n.translate("huiPositions")}</h2>
      <FretPitch />
      <BetweenFret />
      <h2>{i18n.translate("transcription")}</h2>
      <Position2Pitch />
    </section>
  );
}

// 本 tab 的命名空间：文字与说明在 src/app/locales/<语言>/guqin.yaml
export default function Guqin() {
  return (
    <TabText namespace="guqin">
      <GuqinTools />
    </TabText>
  );
}
