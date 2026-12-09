import { useTranslation } from "../ui/i18n";
import Equa1 from "./Equa1";
import Sn1 from "./Sn1";
import Sn4 from "./Sn4";
import Sn3 from "./Sn3";
import Interpolate1 from "./Interpolate1";
import Interpolate2 from "./Interpolate2";
import Interpolate3 from "./Interpolate3";
import MeasureSols from "./MeasureSols";
import messages from "./messages";

// 擬合（Polyfit）與開方（Sqrt1、Sqrt3）已下線，是否刪除待作者決定，見 docs/author-review.md R14
export default function Equation() {
  const { t } = useTranslation(messages);
  return (
    <section className="modulo">
      <h2>{t("pileHeading")}</h2>
      <Sn1 />
      <Sn3 />
      <Sn4 />
      <h2>{t("interpolationHeading")}</h2>
      <Interpolate1 />
      <p></p>
      <Interpolate2 />
      <Interpolate3 />
      <MeasureSols />
      <h2>{t("equationHeading")}</h2>
      <Equa1 />
    </section>
  );
}
