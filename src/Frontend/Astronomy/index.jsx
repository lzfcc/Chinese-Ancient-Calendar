import BindTcorr from "./AcrV";
import BindCorrEllipse from "./Ellipse";
import BindEquaEclp from "./Equa2Eclp";
import MansAccumList from "./MansAccumList";
import MansAccumModernList from "./MansAccumModernList";
import WhiteAccumList from "./WhiteAccumList";
import BindLon2Lat from "./Lon2Lat";
import StarEqua from "./StarEqua";
import MoonLonLat from "./MoonLonLat";
import Const from "./Const";
import SunEclipse from "./SunEclipse";
import MoonEclipse from "./MoonEclipse";
import Node2Cycle from "./Node";
import Cycle2Node from "./EcliRange";
import Regression from "./Regression";
import Round from "./Round";
import Round1 from "./Round1";
import Round2 from "./Round2";
import Hushigeyuan from "./Hushigeyuan";
import SolarChange from "./SolarChange";
import { TabText, useI18n } from "../ui/i18n";

// Deg2Mans.jsx、Mans2Deg.jsx 已下线（docs/suspected-bugs.md 第 7 条），不在此引用
function AstronomyTools() {
  const i18n = useI18n();
  return (
    <section className="modulo">
      <h2>{i18n.translate("groupTcorr")}</h2>
      <BindTcorr />
      <BindCorrEllipse />
      <h2>{i18n.translate("groupSun")}</h2>
      <h3>{i18n.translate("groupMansTables")}</h3>
      <MansAccumList />
      <MansAccumModernList />
      <WhiteAccumList />
      <BindEquaEclp />
      <StarEqua />
      <h2>{i18n.translate("groupShadow")}</h2>
      <BindLon2Lat />
      <Round />
      <Round2 />
      <Round1 />
      <Hushigeyuan />
      <h2>{i18n.translate("groupMoon")}</h2>
      <MoonLonLat />
      <h2>{i18n.translate("groupEclipse")}</h2>
      <SunEclipse />
      <MoonEclipse />
      <Cycle2Node />
      <Node2Cycle />
      <Regression />
      <h2>{i18n.translate("groupConst")}</h2>
      <SolarChange />
      <Const />
    </section>
  );
}

// 本 tab 的命名空间：文字与说明在 src/locales/<语言>/astronomy.yaml
export default function Astronomy() {
  return (
    <TabText namespace="astronomy">
      <AstronomyTools />
    </TabText>
  );
}
