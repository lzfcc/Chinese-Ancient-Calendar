import { bindSunEclipse } from "calc/engine/astronomy.js";
import EclipseTool from "./EclipseTool";

export default function SunEclipse() {
  return (
    <EclipseTool
      bind={bindSunEclipse}
      defaultNode={14}
      titleKey="sunEclipseTitle"
      nodeKey="sunEclipseNode"
      buttonKey="sunEclipseButton"
      help="sunEclipse"
      syzygyKey="eclipseAcrNewm"
    />
  );
}
