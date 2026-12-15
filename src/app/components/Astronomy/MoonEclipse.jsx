import { bindMoonEclipse } from "calc/engine/astronomy.js";
import EclipseTool from "./EclipseTool";

export default function MoonEclipse() {
  return (
    <EclipseTool
      bind={bindMoonEclipse}
      defaultNode={0.1}
      titleKey="moonEclipseTitle"
      nodeKey="moonEclipseNode"
      buttonKey="moonEclipseButton"
      help="moonEclipse"
      syzygyKey="eclipseAcrSyzygy"
    />
  );
}
