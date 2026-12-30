// @ts-check
// 本倉庫 src/Cal/modern/nutation.mjs 的等值移植（MPL-2.0，見 LICENSE）。
/**
 * 來源：IAU 2000A 章動模型；代碼由 python-novas（brandon-rhodes）的 Cdist/nutation.c（美國海軍天文臺 NOVAS）
 * 經 GPT 轉寫爲 JS。
 * 許可：python-novas 倉庫未標許可證，待作者確認（docs/author-review.md R47）。
 */
import { MMS2R, S2R, pi2, fmod } from "../../../Cal/parameter/functions.mjs";
import NutaList1 from "../../../Cal/modern/nutation_list1.mjs";
import { rr1, rr3 } from "../../../Cal/astronomy/pos_functions.mjs";
import { multiply } from "./vector.js";

const { nals_t, cls_t, napl_t, cpl_t } = NutaList1;
const OBLIQUITY_J2000_ARCSEC = 84381.406;
/** @param {number} T */
export const obliqAvg = (T) =>
  OBLIQUITY_J2000_ARCSEC -
  46.836769 * T -
  0.0001831 * T ** 2 +
  0.0020034 * T ** 3 -
  0.000000576 * T ** 4 -
  0.0000000434 * T ** 5;
// J2000 平黃赤交角 ε₀。VSOP87A、ELP2000 給出 J2000 黃道坐標，須先以 ε₀ 轉到 J2000 赤道，再乘歲差、章動（2026-12 作者審閱 R45）
export const Obliq2000 = obliqAvg(0) * S2R;

/**
 * 移植自 https://github.com/brandon-rhodes/python-novas/Cdist/nutation.c
 * @param {number} T
 * @returns 日月章動基本輻角（弧度）
 */
const luniSolarArguments = (T) => {
  // 單位秒
  const F = [
    134.96340251 * 3600 +
      1717915923.2178 * T +
      31.8792 * T ** 2 +
      0.051635 * T ** 3 -
      0.0002447 * T ** 4, // F1≡l月球平近點角
    357.52910918 * 3600 +
      129596581.0481 * T -
      0.5532 * T ** 2 +
      0.000136 * T ** 3 -
      0.00001149 * T ** 4, // F2≡l'太陽平近點角
    93.27209062 * 3600 +
      1739527262.8478 * T -
      12.7512 * T ** 2 -
      0.001037 * T ** 3 +
      0.00000417 * T ** 4, // F3≡F- omega 月球平黃經-月軌升交平黃經
    297.85019547 * 3600 +
      1602961601.209 * T -
      6.3706 * T ** 2 +
      0.006593 * T ** 3 -
      0.00003169 * T ** 4, // F4≡D 月日平距角
    125.04455501 * 3600 -
      6962890.5431 * T +
      7.4722 * T ** 2 +
      0.007702 * T ** 3 -
      0.00005939 * T ** 4 // F5≡omega月軌升交平黃經
  ];
  return F.map((value) => fmod(value * S2R, pi2));
};
/** @param {number} T */
const planetaryArguments = (T) => {
  // 單位弧度
  const F = [
    2.35555598 + 8328.6914269554 * T, //  Mean anomaly of the Moon. al
    6.24006013 + 628.301955 * T, // Mean anomaly of the Sun. alsu
    1.627905234 + 8433.466158131 * T, //   Mean argument of the latitude of the Moon. af
    5.198466741 + 7771.3771468121 * T, // Mean elongation of the Moon from the Sun. ad
    2.1824392 - 33.757045 * T, // Mean longitude of the ascending node of the Moon. aom
    4.402608842 + 2608.7903141574 * T, // F6≡LMercury
    3.176146697 + 1021.3285546211 * T, // F7≡LVenus
    1.753470314 + 628.3075849991 * T, // F8≡LEarth
    6.203480913 + 334.06124267 * T, // F9≡LMars
    0.599546497 + 52.9690962641 * T, // F10≡LJupiter
    0.874016757 + 21.329910496 * T, // F11≡LSaturn
    5.481293872 + 7.4781598567 * T, // F12≡LUranus
    5.311886287 + 3.8133035638 * T, // F13≡LNeptune
    0.02438175 * T + 0.00000538691 * T ** 2 // F14≡pAGeneral accumulated precession in longitude. apa
  ];
  // 末項 pA（累積歲差）同 NOVAS 原式不取模，其餘化到 0–2π。
  for (let i = 0; i < F.length - 1; i++) {
    F[i] = fmod(F[i], pi2);
  }
  return F;
};

/**
 * @param {number[]} coefficients
 * @param {number[]} angles
 */
function phase(coefficients, angles) {
  let sum = coefficients[0] * angles[0];
  for (let i = 1; i < angles.length; i++) sum += coefficients[i] * angles[i];
  return sum % pi2;
}

/** @param {number} T */
function luniSolarNutation(T) {
  const angles = luniSolarArguments(T);
  let longitude = 0,
    obliquity = 0;
  for (let i = nals_t.length - 1; i >= 0; i--) {
    const angle = phase(nals_t[i], angles);
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    const c = cls_t[i];
    longitude += (c[0] + c[1] * T) * sin + c[2] * cos;
    obliquity += (c[3] + c[4] * T) * cos + c[5] * sin;
  }
  return { longitude, obliquity };
}

/** @param {number} T */
function planetaryNutation(T) {
  const angles = planetaryArguments(T);
  let longitude = 0,
    obliquity = 0;
  for (let i = napl_t.length - 1; i >= 0; i--) {
    const angle = phase(napl_t[i], angles);
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    const c = cpl_t[i];
    longitude += c[0] * sin + c[1] * cos;
    obliquity += c[2] * sin + c[3] * cos;
  }
  return { longitude, obliquity };
}

/** @param {number} T 儒略世紀 */
export function nutation(T) {
  const lunar = luniSolarNutation(T);
  const planetary = planetaryNutation(T);
  return {
    NutaEclp: (planetary.longitude + lunar.longitude) * MMS2R,
    NutaObliq: (planetary.obliquity + lunar.obliquity) * MMS2R
  };
}

/**
 *
 * @param {number} T 儒略世紀
 * @returns 章動矩陣N
 */
export const nutaMx = (T) => {
  const { NutaEclp, NutaObliq } = nutation(T);
  const ObliqAvg = obliqAvg(T) * S2R;
  const Obliq = ObliqAvg + NutaObliq; // 黃赤交角，單位弧度
  // 章動矩陣 N = R1(−ε)R3(−∆ψ)R1(εA)
  const N = multiply(multiply(rr1(-Obliq), rr3(-NutaEclp)), rr1(ObliqAvg));
  return { N, Obliq };
};
