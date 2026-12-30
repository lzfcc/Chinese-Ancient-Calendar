// @ts-check
// 本倉庫 src/Cal/time/sidereal_time.mjs、src/Cal/astronomy/pos_convert_modern.mjs 的等值移植（MPL-2.0，見 LICENSE）。
import { J2000, julianCenturies } from "./epoch.js";
import { multiply, subtract } from "./vector.js";
import {
  D2R,
  S2R,
  big,
  fmod,
  sind,
  cosd,
  tand,
  asind,
  atand
} from "../../../Cal/parameter/functions.mjs";
import { deltaT } from "../../../Cal/time/delta-t.mjs";
import {
  FlatLon2FlatLat,
  LonFlat2High
} from "../../../Cal/astronomy/pos_convert.mjs";
import { xyz2lonlat } from "../../../Cal/astronomy/pos_functions.mjs";
import { modernConsts } from "../../../Cal/astronomy/astr_const.mjs";
import { nutation, obliqAvg } from "./nutation.js";
import { precessionMx } from "./precession.js";

const EARTH_EQUATORIAL_RADIUS_KM = 6378.1366;
const EARTH_FLATTENING = 1 / 298.25642;
const DEFAULT_HEIGHT_KM = 0.1;
const MAX_HEIGHT_KM = 8;
const EARTH_ROTATION_AT_J2000 = 0.779057273264;
const ROTATIONS_PER_UT1_DAY = "1.00273781191135448";
// 恆星時用 decimal.js 高精度運算，2π 與弧度換時的係數以字串給出。
const TWO_PI_DIGITS =
  "6.28318530717958647692528676655900576839433879875021164194988918";
const RADIANS_TO_HOURS_DIGITS =
  "3.81971863420548805845321032094034468882703149777095476994401626";
// 白道交周用的固定黃赤大距、黃白大距（度）
const SOLAR_OBLIQUITY = 23.5559844;
const LUNAR_OBLIQUITY = 5.91363627;

/**
 * 視恆星時 LAST（廖育棟《Calculations in Star Charts》）。
 * @param {number} Jd TT 儒略日
 * @param {number} Longitude 地理經度
 */
export function siderealTime(Jd, Longitude) {
  const T = julianCenturies(Jd);
  const Equinox = multiply(precessionMx(T), [1, 0, 0]).toArray();
  const Eprec = -xyz2lonlat(Equinox).Lon;
  const Jd2000_UT1 = Jd - deltaT(Jd) - J2000;
  const DeltaPsi = nutation(T).NutaEclp;
  const EpsAvg = obliqAvg(T) * S2R;
  const Ee = DeltaPsi * Math.cos(EpsAvg);
  const Theta = big(TWO_PI_DIGITS).mul(
    big(EARTH_ROTATION_AT_J2000).add(big(ROTATIONS_PER_UT1_DAY).mul(Jd2000_UT1))
  );
  const GAST = big(Theta).sub(Eprec).add(Ee);
  return fmod(
    big(GAST)
      .mul(RADIANS_TO_HOURS_DIGITS)
      .add(Longitude / 15)
      .toNumber(),
    24
  );
}

/**
 * 赤道經緯轉極黃經緯。
 * @param {number} Sobliq 黃赤大距
 * @param {number} EquaLon 赤經
 * @param {number} EquaLat 赤緯
 */
export function equa2Cec(Sobliq, EquaLon, EquaLat) {
  return {
    CecLon: LonFlat2High(Sobliq, EquaLon),
    CecLat: EquaLat - FlatLon2FlatLat(Sobliq, EquaLon)
  };
}

/**
 * 赤道轉九道（見《數理天文學》白道交周）。
 * @param {number} Jd
 */
export function whitePathFrame(Jd) {
  const WhEcLon = modernConsts(Jd).AvgWhEcLon;
  const WhEcLonRev = WhEcLon <= 180 ? WhEcLon : 360 - WhEcLon;
  const WhEcLonRev1 = WhEcLon <= 180 ? 180 - WhEcLon : WhEcLon - 180;
  const tanWhEqLonMax = tand(LUNAR_OBLIQUITY) / sind(SOLAR_OBLIQUITY);
  const tanWhEqLon =
    (tanWhEqLonMax * sind(WhEcLonRev1)) /
    (1 - tanWhEqLonMax * cosd(SOLAR_OBLIQUITY) * cosd(WhEcLonRev1));
  const WhEqLon = atand(tanWhEqLon);
  const WhEqObliq = asind(
    (sind(LUNAR_OBLIQUITY) * sind(WhEcLonRev)) / sind(WhEqLon)
  );
  return { WhEqLon, WhEqObliq };
}

/**
 * @param {ReturnType<typeof whitePathFrame>} frame
 * @param {number} EquaLon
 */
export function lonEqua2Cwh({ WhEqLon, WhEqObliq }, EquaLon) {
  if (!EquaLon) return 0;
  return LonFlat2High(WhEqObliq, (EquaLon - WhEqLon + 360) % 360);
}

/**
 * 以觀測者的位置改正地心座標，見廖育棟文檔第 8 節。
 * @param {number[]} X 地心座標
 * @param {number} LASTrad 恆星時（弧度）
 * @param {number} Latitude 地理緯度
 * @param {number} h 海拔 km
 */
function topocentric(X, LASTrad, Latitude, h) {
  const f = Latitude * D2R;
  h = h || DEFAULT_HEIGHT_KM; // R55 待核：舊版也把海拔 0 當作 0.1 km。
  if (h > MAX_HEIGHT_KM) throw new Error("altitude in km!");
  const a = EARTH_EQUATORIAL_RADIUS_KM;
  const Oblate = EARTH_FLATTENING;
  const C =
    (Math.cos(f) ** 2 + (1 - Oblate) ** 2 * Math.sin(f) ** 2) ** (-1 / 2);
  const S = (1 - Oblate) ** 2 * C;
  const c1 = Math.cos(f);
  const c2 = Math.cos(LASTrad);
  const s1 = Math.sin(f);
  const s2 = Math.sin(LASTrad);
  const x = (a * C + h) * c1 * c2;
  const y = (a * C + h) * c1 * s2;
  const z = (a * S + h) * s1;
  const X1 = subtract(X, [x, y, z]);
  const { Lon, Lat } = xyz2lonlat(X1);
  return { X1, Lon, Lat };
}

/**
 * 求站心赤經、赤緯及地平座標。
 * @param {number[]} X
 * @param {number} LASTrad 當地恆星時（弧度）
 * @param {number} Latitude
 * @param {number} h
 */
export function horizontal(X, LASTrad, Latitude, h) {
  const {
    Lon: TopoLon,
    Lat: TopoLat,
    X1
  } = topocentric(X, LASTrad, Latitude, h);
  const H = LASTrad - TopoLon;
  const f = Latitude * D2R;
  const s1 = Math.sin(TopoLat);
  const s2 = Math.sin(f);
  const s3 = Math.sin(H);
  const c1 = Math.cos(TopoLat);
  const c2 = Math.cos(f);
  const c3 = Math.cos(H);
  const x = s1 * c2 - c1 * c3 * s2;
  const y = -c1 * s3;
  const z = s1 * s2 + c1 * c3 * c2;
  const { Lon: HoriLon, Lat: HoriLat } = xyz2lonlat([x, y, z]);
  return { HoriLon, HoriLat, TopoLon, TopoLat, X1, LASTrad };
}
