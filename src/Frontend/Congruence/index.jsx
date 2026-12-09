import Qiuyi from "./Qiuyi";
import GcdLcm from "./GcdLcm";
import FracLcm from "./FracLcm";
import IndetermEqua1 from "./IndetermEqua1";
import IndetermEqua from "./IndetermEqua";
import Sunzi from "./Sunzi";
import ContinuedFrac from "./ContinuedFrac";
import ContinuedFrac1 from "./ContinuedFrac1";
import Denom from "./Denom";
import Zhang from "./Zhang";
import Origin from "./Origin";
import Origin2 from "./Origin2";
import ExhauDenom from "./ExhauDenom";
import ExhauOrigin from "./ExhauOrigin";
import ExhauConst from "./ExhauConst";
import { useTranslation } from "../ui/i18n";
import messages from "./messages";

export default function Congruence() {
  const { t } = useTranslation(messages);
  return (
    <section className="modulo">
      <h2>{t("groupDayan")}</h2>
      <Qiuyi />
      <IndetermEqua1 />
      <Sunzi />
      <h2>{t("groupTiaorifa")}</h2>
      <IndetermEqua />
      <Denom />
      <ContinuedFrac />
      <ContinuedFrac1 />
      <h2>{t("groupZhangbu")}</h2>
      <GcdLcm />
      <FracLcm />
      <Zhang />
      <h2>{t("groupOrigin")}</h2>
      <Origin2 />
      <Origin />
      <h2>{t("groupFromScratch")}</h2>
      <ExhauDenom />
      <ExhauOrigin />
      <ExhauConst />
    </section>
  );
}
