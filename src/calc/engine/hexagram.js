// 筮法。
import { CORE } from "./registry.js";
import * as legacy from "../../Cal/hexagram/print.mjs";
import * as core from "../core/hexagram/print.js";

const hexagram = CORE.hexagram;
export const HexoQinghuaPrint = hexagram
  ? core.HexoQinghuaPrint
  : legacy.HexoQinghuaPrint;
export const HexoZhuxiPrint = hexagram
  ? core.HexoZhuxiPrint
  : legacy.HexoZhuxiPrint;
export const HexoZhuxiBPrint = hexagram
  ? core.HexoZhuxiBPrint
  : legacy.HexoZhuxiBPrint;
