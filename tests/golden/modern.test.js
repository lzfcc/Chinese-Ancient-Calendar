import * as api from "../../src/calc/engine/index.js";
import { CORE } from "../../src/calc/engine/registry.js";
import { runGolden } from "./run.js";

// R56 只修正新引擎。旧引擎仍须精确匹配修正前的火星极黄纬。
// 只改内存中的期望值；旧引擎不能重新生成快照（见 scripts/golden-update.js）。
runGolden("modern", api, (expected, id) => {
  if (
    !CORE.modern &&
    id === 'outputEphModernWeb(1600,116.428,39.906,0.06,"Chongzhen")'
  ) {
    expected.DayData[10][19].Pos[22].MarsCecLat = "S0.8321";
  }
});
