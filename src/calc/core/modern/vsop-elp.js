// @ts-check
// 本倉庫 src/Cal/modern/vsop_elp.mjs 的等值移植（MPL-2.0，見 LICENSE）。
import { julianCenturies, SECONDS_PER_DAY } from "./epoch.js";
import { divide, multiply, subtract } from "./vector.js";
import { transpose } from "mathjs";
import { precessionMx } from "./precession.js";
import { nutaMx, Obliq2000 } from "./nutation.js";
import { vsop87XV } from "./vsop.js";
import { elp2000 } from "./elp2000.js";
import {
  Fbmx,
  lightAber,
  lightTimeCorr,
  radialV,
  xyz2lonlat,
  rr1
} from "../../../Cal/astronomy/pos_functions.mjs";
import { cDay, pi2 } from "../../../Cal/parameter/functions.mjs";

/** @typedef {Exclude<import("./vsop.js").VsopPlanet, "Earth"> | "Moon" | "Sun"} Planet */
const MOON_STEP_DAYS = 0.000001157407407; // R57 待核：舊版 0.1 秒的日數近似值
const TENTHS_PER_DAY = 10 * SECONDS_PER_DAY;

/**
 * 計算七政位置、速度。
 * @param {Planet} Planet
 * @param {number} Jd
 * @param {ReturnType<typeof vsop87XV>} [earth] 同一時刻的地球位置與速度
 */
export const calXV_vsop = (Planet, Jd, earth) => {
  if (Planet === "Moon") {
    const X = elp2000(Jd);
    const V = multiply(
      subtract(X, elp2000(Jd - MOON_STEP_DAYS)),
      TENTHS_PER_DAY
    );
    return { X, V };
  }
  const { X, V } = earth ?? vsop87XV("Earth", Jd);
  if (Planet === "Sun") return { X: multiply(X, -1), V: multiply(V, -1) };
  const target = vsop87XV(Planet, Jd);
  return { X: subtract(target.X, X), V: subtract(target.V, V) };
};

/**
 * Xeq = N(t)P(t)X2000 = N(t)P(t)B·XICRS
 * Xec = R1(ε(t))Xeq = R1(ε(t))N(t)P(t)B·XICRS
 * Xeq = R1(-Ep)Xec
 * @param {Planet} Planet
 * @param {number} Jd
 * @returns 赤道座標
 */
export const calPos_vsop = (Planet, Jd) => {
  const T = julianCenturies(Jd); // 儒略世紀
  const { X: Xreal, V: Vreal } = calXV_vsop(Planet, Jd); // 實際位置
  const Jdr = lightTimeCorr(Jd, Xreal); // 推遲時
  const X = /** @type {number[]} */ (lightAber(Xreal, Vreal)); // 光行差修正後的位置
  const { V: Vraw } = calXV_vsop(Planet, Jdr); // 視位置
  const RadialV = radialV(X, Vraw);
  const V = divide(Vraw, 1 + RadialV / cDay);
  const X2000 = multiply(Fbmx, X);
  const V2000 = multiply(Fbmx, V);
  const { N, Obliq } = nutaMx(T);
  const P = precessionMx(T); // 歲差矩陣 P(t)
  const NP = multiply(N, P);
  const R1Eps = rr1(Obliq);
  const R1Eps0 = rr1(Obliq2000);
  // ⚠️分析曆表的座標是黃道，所以必須要先轉成赤道，與廖育棟文檔上的順序不太相同。排查了一個下午終於找到問題了
  // J2000 黃道轉 J2000 赤道用 ε₀，不是當日黃赤交角（R45）
  const Equa = multiply(NP, multiply(transpose(R1Eps0), X2000)).toArray();
  const Equa1 = multiply(NP, multiply(transpose(R1Eps0), V2000)).toArray();
  const Eclp = multiply(R1Eps, Equa).toArray();
  const Eclp1 = multiply(R1Eps, Equa1).toArray();
  // X=[x, y, z]. Lon=atan2(y, x). derivativeLon =(xy'-yx')/(x^2+y^2). 欲求x', y', 求 X' ≈ R1(Ep t)N(t)P(t)Fbmx[v(tr)-vE(tr)]
  const Lon1 =
    (Eclp[0] * Eclp1[1] - Eclp[1] * Eclp1[0]) / (Eclp[0] ** 2 + Eclp[1] ** 2); // 經度的時間導數
  const equatorial = xyz2lonlat(Equa);
  const ecliptic = xyz2lonlat(Eclp);
  return {
    EquaLon: (equatorial.Lon + pi2) % pi2,
    EquaLat: equatorial.Lat,
    Lon: (ecliptic.Lon + pi2) % pi2,
    Lat: ecliptic.Lat,
    Lon1
  };
};
