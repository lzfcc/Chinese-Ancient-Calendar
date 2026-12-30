// 現代曆表：DE 朔望、现代天文曆、VSOP87/ELP2000 位置。
import { CORE } from "./registry.js";
import * as core from "../core/modern/index.js";
import * as legacy from "../format/modern.mjs";
import { bindPos_vsop_Print as legacyPositions } from "../../Cal/modern/vsop_elp_bind.mjs";

const modern = CORE.modern;
export const outputNewmWeb_DE = modern
  ? core.outputNewmWeb_DE
  : legacy.outputNewmWeb_DE;
export const outputEphModernWeb = modern
  ? core.outputEphModernWeb
  : legacy.outputEphModernWeb;
export const bindPos_vsop_Print = modern
  ? core.bindPos_vsop_Print
  : legacyPositions;
