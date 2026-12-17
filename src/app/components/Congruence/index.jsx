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
import { TabText, useI18n } from "../ui/i18n";

function CongruenceTools() {
  const i18n = useI18n();
  return (
    <section className="modulo">
      <h2>{i18n.translate("groupDayan")}</h2>
      <Qiuyi />
      <IndetermEqua1 />
      <Sunzi />
      <h2>{i18n.translate("groupTiaorifa")}</h2>
      <IndetermEqua />
      <Denom />
      <ContinuedFrac />
      <ContinuedFrac1 />
      <h2>{i18n.translate("groupZhangbu")}</h2>
      <GcdLcm />
      <FracLcm />
      <Zhang />
      <h2>{i18n.translate("groupOrigin")}</h2>
      <Origin2 />
      <Origin />
      <h2>{i18n.translate("groupFromScratch")}</h2>
      <ExhauDenom />
      <ExhauOrigin />
      <ExhauConst />
    </section>
  );
}

// 本 tab 的命名空间：文字与说明在 src/app/locales/<语言>/congruence.yaml
export default function Congruence() {
  return (
    <TabText namespace="congruence">
      <CongruenceTools />
    </TabText>
  );
}
