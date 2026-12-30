// @ts-check
// 本倉庫 src/Cal/modern/precession.mjs 的等值移植（MPL-2.0，見 LICENSE）。
/**
 * 來源：Vondrák, Capitaine & Wallace (2011) 長期歲差模型；代碼由 https://github.com/dreamalligator/vondrak
 * （現爲 tom-spalding/vondrak，MIT 許可）經 GPT 轉寫爲 JS。
 * 改動：轉寫時的改動待作者確認（docs/author-review.md R47）。
 */
import { matrix } from "mathjs";
import { S2R, pi2 } from "../../../Cal/parameter/functions.mjs";
import { Obliq2000 } from "./nutation.js";
// 以下為移植自 https://dreamalligator.github.io/vondrak/。源碼 https://github.com/dreamalligator/vondrak，/vondrak/__init__.py 文件
/**
 * @param {number[]} a
 * @param {number[]} b
 */
function cross([xa, ya, za], [xb, yb, zb]) {
  return [ya * zb - za * yb, za * xb - xa * zb, xa * yb - ya * xb];
}

// 黃道極 P、Q 和赤道極 X、Y 的多項式及週期項係數
const pqpol = [
  [+5851.607687, -1600.8863],
  [-0.1189, +1.1689818],
  [-0.00028913, -0.0000002],
  [+0.000000101, -0.000000437]
];
// Periodic coefficients
const pqper = [
  [708.15, -5486.751211, -684.66156, 667.66673, -5523.863691],
  [2309.0, -17.127623, 2446.28388, -2354.886252, -549.74745],
  [1620.0, -617.517403, 399.671049, -428.152441, -310.998056],
  [492.2, 413.44294, -356.652376, 376.202861, 421.535876],
  [1183.0, 78.614193, -186.387003, 184.778874, -36.776172],
  [622.0, -180.732815, -316.80007, 335.321713, -145.278396],
  // corrected coefficient per erratum
  [882.0, -87.676083, 198.296701, -185.138669, -34.74445],
  [547.0, 46.140315, 101.135679, -120.97283, 22.885731]
];
// Polynomial coefficients
const xypol = [
  [+5453.282155, -73750.93035],
  [+0.4252841, -0.7675452],
  [-0.00037173, -0.00018725],
  [-0.000000152, +0.000000231]
];
// Periodic coefficients
const xyper = [
  [256.75, -819.940624, 75004.344875, 81491.287984, 1558.515853],
  [708.15, -8444.676815, 624.033993, 787.163481, 7774.939698],
  [274.2, 2600.009459, 1251.136893, 1251.296102, -2219.534038],
  [241.45, 2755.17563, -1102.212834, -1257.950837, -2523.969396],
  [2309.0, -167.659835, -2660.66498, -2966.79973, 247.850422],
  [492.2, 871.855056, 699.291817, 639.744522, -846.485643],
  [396.1, 44.769698, 153.16722, 131.600209, -1393.124055],
  [288.9, -512.313065, -950.865637, -445.040117, 368.526116],
  [231.1, -819.415595, 499.754645, 584.522874, 749.045012],
  [1610.0, -538.071099, -145.18821, -89.756563, 444.704518],
  [620.0, -189.793622, 558.116553, 524.42963, 235.934465],
  [157.87, -402.922932, -23.923029, -13.549067, 374.049623],
  [220.3, 179.516345, -165.405086, -210.157124, -171.33018],
  [1200.0, -9.814756, 9.344131, -44.919798, -22.899655]
];

/**
 * @param {number} T
 * @param {number[][]} periodic
 * @param {number[][]} polynomial
 */
function poleSeries(T, periodic, polynomial) {
  let x = 0,
    y = 0;
  const phase = pi2 * T;
  for (const [period, cx, cy, sx, sy] of periodic) {
    const angle = phase / period;
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    x += cos * cx + sin * sx;
    y += cos * cy + sin * sy;
  }
  let power = 1;
  for (const [a, b] of polynomial) {
    x += a * power;
    y += b * power;
    power *= T;
  }
  return [x * S2R, y * S2R];
}

/** @param {number} T */
function eclipticPole(T) {
  const [P, Q] = poleSeries(T, pqper, pqpol);
  const Z = Math.sqrt(Math.max(1 - P * P - Q * Q, 0));
  const sin = Math.sin(Obliq2000);
  const cos = Math.cos(Obliq2000);
  return [P, -Q * cos - Z * sin, -Q * sin + Z * cos];
}

/** @param {number} T */
function equatorPole(T) {
  const [X, Y] = poleSeries(T, xyper, xypol);
  const squared = X * X + Y * Y;
  return [X, Y, squared < 1 ? Math.sqrt(1 - squared) : 0];
}

/** @param {number[]} p */
function unitVector([x, y, z]) {
  const length = Math.sqrt(x * x + y * y + z * z);
  if (length === 0) return [0, 0, 0];
  const scale = 1 / length;
  return [scale * x, scale * y, scale * z];
}

/** @param {number} T 儒略世紀 */
export const precessionMx = (T) => {
  const pole = equatorPole(T);
  const equinox = unitVector(cross(pole, eclipticPole(T)));
  return matrix([equinox, cross(pole, equinox), pole]);
};
