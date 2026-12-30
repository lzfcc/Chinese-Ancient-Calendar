// @ts-check
// 本倉庫 src/Cal/time/sidereal_time.mjs 的 solarTime、eot、eotPrint（MPL-2.0，見 LICENSE）。
// 廖育棟《Calculations in Star Charts》：真太陽時 t⊙ = 12h + H⊙，太陽時角 H⊙ = LAST − α⊙；
// 時差 EOT = t⊙ − tm，平太陽時 tm = UT1 + λ。用地心赤經時，時差與觀測地無關。
import { siderealTime } from "../modern/sky-frame.js";
import { calPos_vsop } from "../modern/vsop-elp.js";
import { R2H, deci } from "../../../Cal/parameter/functions.mjs";
import { deci2hms } from "../../../Cal/time/decimal2clock.mjs";
import { deltaT, deltaTError } from "../../../Cal/time/delta-t.mjs";
import { jd2Date } from "../../../Cal/time/jd2date.mjs";
import { deg2Hms } from "../../../Cal/astronomy/pos_convert.mjs";

const HOURS_PER_DAY = 24;
const NOON_HOUR = 12;
const DEGREES_PER_HOUR = 15;
const SECONDS_PER_DAY = 86400;

/**
 * 視恆星時與真太陽時（時）。原 solarTime。
 * @param {number} jd TT
 * @param {number} longitude 地理經度
 */
function apparentSolarTime(jd, longitude) {
  const sidereal = siderealTime(jd, longitude);
  const raw = sidereal - calPos_vsop("Sun", jd).EquaLon * R2H;
  const hourAngle = raw < -NOON_HOUR ? raw + HOURS_PER_DAY : raw;
  return {
    sidereal,
    solar: (NOON_HOUR + hourAngle) % HOURS_PER_DAY
  };
}

/**
 * 時差（真太陽時減平太陽時，單位：時）。
 * @param {number|string} Jd_UT10 0 時區 UT1
 * @param {number|string} Longitude 地理經度
 */
export function eot(Jd_UT10, Longitude) {
  const ut = +Jd_UT10;
  const longitude = +Longitude || 0;
  const DeltaT = deltaT(ut);
  const Jd = ut + DeltaT; // TT
  const { sidereal, solar } = apparentSolarTime(Jd, longitude);
  const LMSolar =
    (NOON_HOUR + deci(ut) * HOURS_PER_DAY + longitude / DEGREES_PER_HOUR) %
    HOURS_PER_DAY;
  let EOT = solar - LMSolar;
  if (EOT > HOURS_PER_DAY - 1) EOT -= HOURS_PER_DAY;
  else if (EOT < 1 - HOURS_PER_DAY) EOT += HOURS_PER_DAY;
  return { LAST: sidereal, EOT, LASolar: solar, LMSolar, Jd, DeltaT };
}

/**
 * 時差工具的輸出。
 * @param {number|string} Jd_UT10 0 時區 UT1
 * @param {number|string} Longitude 地理經度
 */
export function eotPrint(Jd_UT10, Longitude) {
  const { LAST, EOT, LASolar, LMSolar, Jd, DeltaT } = eot(Jd_UT10, Longitude);
  return {
    LASTPrint: deci2hms(LAST / HOURS_PER_DAY).hmsms,
    LASTPrint1: deg2Hms(LAST * DEGREES_PER_HOUR),
    LASolarPrint: deci2hms(LASolar / HOURS_PER_DAY).hmsms,
    LMSolarPrint: deci2hms(LMSolar / HOURS_PER_DAY).hmsms,
    DeltaT: Math.trunc(DeltaT * SECONDS_PER_DAY),
    DeltaTErr: deltaTError(jd2Date(Jd).year),
    Jd: Jd.toFixed(6),
    // 舊版此處的經度未經 `|| 0`：未填或非數字時得 NaN，與上面時差所用的 0 不同。
    TThms: deci2hms(Jd - Math.round(Jd) + 0.5 + +Longitude / 360).hmsms,
    EOTPrint: (EOT > 0 ? "+" : "-") + deci2hms(EOT / HOURS_PER_DAY).hmsms
  };
}
