// @ts-check
// 本倉庫 src/Cal/modern/elp2000.mjs 的等值移植（MPL-2.0，見 LICENSE）。
/**
 * 來源：orbits.js（vsr83），https://github.com/vsr83/orbits.js ；ELP 2000-82B（Chapront-Touzé & Chapront）。
 * 許可：orbits.js 爲 MIT 許可。
 * 改動：移植爲本倉庫的函數接口。2026-12 作者審閱 R50-4：參數改用官方 ELP2000-82B（IMCCE elp82b_2.f），
 * 見下方基本輻角及振幅修正的說明。
 */
import { julianCenturies } from "./epoch.js";
import tables from "../../../Cal/modern/elp2000-82b_list.mjs";
import { S2R } from "../../../Cal/parameter/functions.mjs";

const HALF_TURN_DEGREES = 180;
const HALF_TURN_ARCSEC = HALF_TURN_DEGREES * 3600;

// 級數的相角先乘 π 再除，不能改爲乘 S2R（捨入次序不同）。
/** @param {number} arcsec */
const phaseRadians = (arcsec) => (arcsec * Math.PI) / HALF_TURN_ARCSEC;
/** @param {number} arcsec @param {number} degrees */
const perturbationAngle = (arcsec, degrees) =>
  phaseRadians(arcsec) + (degrees * Math.PI) / HALF_TURN_DEGREES;

// ELP2000代碼移植自orbit.js https://vsr83.github.io/orbits.js/
// This implementation is based on the document
// Cahpront-Touze, Chapront, Francou - LUNAR SOLUTION ELP version ELP 2000-82B, 1985,
// 2001 Reprint
// as well as the reference Fortran implementation available from:
// http://cdsarc.u-strasbg.fr/viz-bin/ftp-index?/ftp/pub/ftp/ftp/ftp/catv/6/79/example.f

// 算法（與官方 Fortran elp82b_2 逐項一致）：
// 1. 由 W1（月平黃經）、W2（近地點）、W3（升交點）、T（地月質心平黃經）、ϖ′（地月質心近日點）
//    的四次多項式得 Delaunay 角 D = W1 − T + 180°、l′ = T − ϖ′、l = W1 − W2、F = W1 − W3；
//    ELP04–36 只用一次項，ζ = W1 + (W1 的一次項 + 歲差常數 p)·t。
// 2. 主問題（ELP01–03）的振幅按 DE200/LE200 擬合常數修正：
//    A′ = A + (B1 + Δtasm·B5)(Δn′ − m·Δν) + B2·Δγ + B3·ΔE + B4·Δe′，距離另減 2A·Δν/3。
// 3. 36 個級數求和得平黃經、黃緯、距離（ELP07–09、13–15、19–21、25–27 乘 t，ELP34–36 乘 t²），
//    黃經加 W1；距離乘 a0/ath（官方：把擬合所用的 a0 換回理論值）。
// 4. 用 Laskar 的 P、Q 級數把當日黃道坐標轉到 J2000 平黃道、平春分點。
// orbits.js 原用 Chapront 2002 按激光測月擬合的 W1–ϖ′ 與 p − 0.0316，Δν、Δn′ 多除了一次弧秒換算，距離未乘 a0/ath；
// 1900–2100 年較準，但越往古代偏差越大（前 2000 年月亮位置差可達 0.47°），故改回官方值。
const MOON_LONGITUDE_J2000 = 785939.95571; // 角秒
const MOON_MEAN_MOTION = 1732559343.73604; // 角秒／儒略世紀
const PRECESSION_RATE = 5029.0966;
const FITTED_DISTANCE_KM = 384747.9806448954; // a₀
const THEORETICAL_DISTANCE_KM = 384747.9806743165; // a_th
const DISTANCE_SCALE = FITTED_DISTANCE_KM / THEORETICAL_DISTANCE_KM;

// ELP2000-82B §7：DE200/LE200 擬合改正。Δν、Δn′ 是無量綱比值。
const corrections = {
  deltaNu: 0.55604 / MOON_MEAN_MOTION,
  deltaE: 0.01789 * S2R,
  deltaGamma: -0.08066 * S2R,
  deltaNp: -0.06424 / MOON_MEAN_MOTION,
  deltaEp: -0.12879 * S2R
};
// elp82b_2.f 的 am（太陽與月球平均運動之比 n′/n）、alpha，及 dtasm = 2α/(3m)。
const MEAN_MOTION_RATIO = 0.074801329518;
const SEMI_MAJOR_AXIS_RATIO = 0.002571881335;
const DTASM = (2.0 * SEMI_MAJOR_AXIS_RATIO) / (3.0 * MEAN_MOTION_RATIO);
const motionCorrection =
  corrections.deltaNp - MEAN_MOTION_RATIO * corrections.deltaNu;

/** @param {{W1:number, W2:number, W3:number, earth:number, perihelion:number}} angles */
function delaunay({ W1, W2, W3, earth, perihelion }) {
  return {
    D: W1 - earth + HALF_TURN_ARCSEC,
    LP: earth - perihelion,
    L: W1 - W2,
    F: W1 - W3
  };
}

/** @param {number} t 自 J2000 起的儒略世紀 */
function fundamentalAngles(t) {
  const linear = {
    W1: MOON_LONGITUDE_J2000 + MOON_MEAN_MOTION * t,
    W2: 300071.67475 + 14643420.2632 * t,
    W3: 450160.39816 - 6967919.3622 * t,
    earth: 361679.22059 + 129597742.2758 * t,
    perihelion: 370574.42753 + 1161.2283 * t
  };
  // 與原表同樣按升冪累加；改用 Horner 法會改變末位。
  const t2 = t * t;
  const t3 = t2 * t;
  const t4 = t3 * t;
  const full = {
    W1: linear.W1 - 5.8883 * t2 + 0.006604 * t3 - 0.00003169 * t4,
    W2: linear.W2 - 38.2776 * t2 - 0.045047 * t3 + 0.00021301 * t4,
    W3: linear.W3 + 6.3622 * t2 + 0.007625 * t3 - 0.00003586 * t4,
    earth: linear.earth - 0.0202 * t2 + 0.000009 * t3 + 0.00000015 * t4,
    perihelion: linear.perihelion + 0.5327 * t2 - 0.000138 * t3
  };
  // VSOP82 表 F：行星平黃經（角秒）
  const planets = {
    mercury: 908103.25986 + 538101628.68898 * t,
    venus: 655127.28305 + 210664136.43355 * t,
    earth: linear.earth,
    mars: 1279559.78866 + 68905077.59284 * t,
    jupiter: 123665.34212 + 10925660.42861 * t,
    saturn: 180278.89694 + 4399609.65932 * t,
    uranus: 1130598.01841 + 1542481.19393 * t,
    neptune: 1095655.19575 + 786550.32074 * t
  };
  return {
    meanLongitude: full.W1,
    main: delaunay(full),
    perturbations: delaunay(linear),
    zeta: MOON_LONGITUDE_J2000 + t * (MOON_MEAN_MOTION + PRECESSION_RATE),
    planets
  };
}

/** @typedef {ReturnType<typeof delaunay>} DelaunayArguments */
/** @typedef {ReturnType<typeof fundamentalAngles>} Angles */
/**
 * 主問題：經緯度（ELP01、02）用正弦，距離（ELP03）另作振幅修正並用餘弦。
 * @param {DelaunayArguments} delArgs
 * @param {typeof tables.ELP01} data
 * @param {"angle"|"distance"} quantity
 */
function mainSeries(delArgs, data, quantity) {
  const distance = quantity === "distance";
  const trig = distance ? Math.cos : Math.sin;
  let sum = 0.0;
  for (const term of data) {
    const base = distance
      ? term.A - (2 / 3) * term.A * corrections.deltaNu
      : term.A;
    const amplitude =
      base +
      (term.B1 + DTASM * term.B5) * motionCorrection +
      term.B2 * corrections.deltaGamma +
      term.B3 * corrections.deltaE +
      term.B4 * corrections.deltaEp;
    const phase =
      term.i1 * delArgs.D +
      term.i2 * delArgs.LP +
      term.i3 * delArgs.L +
      term.i4 * delArgs.F;
    sum += amplitude * trig(phaseRadians(phase));
  }
  return sum;
}
/**
 * ELP04–09 的相角含 ζ，ELP22–36 則以 0 代入。
 * @param {DelaunayArguments} angles
 * @param {typeof tables.ELP04} data
 * @param {number} [zeta]
 */
function nonPlanetary({ D, LP, L, F }, data, zeta = 0) {
  let sum = 0;
  for (const { i1, i2, i3, i4, i5, A, phi } of data) {
    const phase = i1 * zeta + i2 * D + i3 * LP + i4 * L + i5 * F;
    sum += A * Math.sin(perturbationAngle(phase, phi));
  }
  return sum;
}

/**
 * ELP10–15 的第八、九項是海王星和 D；ELP16–21 則是 D 和 l′。
 * @param {Angles} angles
 * @param {typeof tables.ELP10} data
 * @param {"ELP10-15"|"ELP16-21"} group
 */
function planetary({ planets, perturbations: { D, LP, L, F } }, data, group) {
  const eighth = group === "ELP10-15" ? planets.neptune : D;
  const ninth = group === "ELP10-15" ? D : LP;
  let sum = 0;
  for (const term of data) {
    const phase =
      term.i1 * planets.mercury +
      term.i2 * planets.venus +
      term.i3 * planets.earth +
      term.i4 * planets.mars +
      term.i5 * planets.jupiter +
      term.i6 * planets.saturn +
      term.i7 * planets.uranus +
      term.i8 * eighth +
      term.i9 * ninth +
      term.i10 * L +
      term.i11 * F;
    sum += term.A * Math.sin(perturbationAngle(phase, term.phi));
  }
  return sum;
}

/**
 * 原表每三組依次爲黃經、黃緯、距離。
 * @template T
 * @param {T} longitude
 * @param {T} latitude
 * @param {T} distance
 */
const components = (longitude, latitude, distance) => ({
  longitude,
  latitude,
  distance
});

const mainProblem = components(tables.ELP01, tables.ELP02, tables.ELP03);
const earthFigure = components(tables.ELP04, tables.ELP05, tables.ELP06);
const earthFigureRate = components(tables.ELP07, tables.ELP08, tables.ELP09);
const planetary1 = components(tables.ELP10, tables.ELP11, tables.ELP12);
const planetary1Rate = components(tables.ELP13, tables.ELP14, tables.ELP15);
const planetary2 = components(tables.ELP16, tables.ELP17, tables.ELP18);
const planetary2Rate = components(tables.ELP19, tables.ELP20, tables.ELP21);
const tides = components(tables.ELP22, tables.ELP23, tables.ELP24);
const tideRate = components(tables.ELP25, tables.ELP26, tables.ELP27);
const moonFigure = components(tables.ELP28, tables.ELP29, tables.ELP30);
const relativity = components(tables.ELP31, tables.ELP32, tables.ELP33);
const solarEccentricity = components(tables.ELP34, tables.ELP35, tables.ELP36);

/**
 * 三個分量各自按表號升序累加。末項爲先乘 t、再乘 t，不預先合併成 t²。
 * @param {number} t
 * @param {Angles} angles
 * @param {keyof typeof mainProblem} coordinate
 */
function sumCoordinate(t, angles, coordinate) {
  const { main, perturbations, zeta } = angles;
  const quantity = coordinate === "distance" ? "distance" : "angle";
  return (
    mainSeries(main, mainProblem[coordinate], quantity) +
    nonPlanetary(perturbations, earthFigure[coordinate], zeta) +
    nonPlanetary(perturbations, earthFigureRate[coordinate], zeta) * t +
    planetary(angles, planetary1[coordinate], "ELP10-15") +
    planetary(angles, planetary1Rate[coordinate], "ELP10-15") * t +
    planetary(angles, planetary2[coordinate], "ELP16-21") +
    planetary(angles, planetary2Rate[coordinate], "ELP16-21") * t +
    nonPlanetary(perturbations, tides[coordinate]) +
    nonPlanetary(perturbations, tideRate[coordinate]) * t +
    nonPlanetary(perturbations, moonFigure[coordinate]) +
    nonPlanetary(perturbations, relativity[coordinate]) +
    nonPlanetary(perturbations, solarEccentricity[coordinate]) * t * t
  );
}

/**
 * ELP2000-82B 月球地心位置。
 * @param {number} jd 儒略日（TDB）
 * @returns {number[]} J2000 平黃道直角座標（公里）
 */
export function elp2000(jd) {
  const t = julianCenturies(jd);
  const angles = fundamentalAngles(t);
  const longitude =
    (sumCoordinate(t, angles, "longitude") + angles.meanLongitude) * S2R;
  const latitude = sumCoordinate(t, angles, "latitude") * S2R;
  const distance = sumCoordinate(t, angles, "distance") * DISTANCE_SCALE;
  const cosLatitude = Math.cos(latitude);
  const xMod = distance * Math.cos(longitude) * cosLatitude;
  const yMod = distance * Math.sin(longitude) * cosLatitude;
  const zMod = distance * Math.sin(latitude);
  return rotateToJ2000(t, xMod, yMod, zMod);
}

/**
 * Laskar 歲差級數：當日黃道轉 J2000 平黃道。
 * @param {number} T
 * @param {number} xMod
 * @param {number} yMod
 * @param {number} zMod
 */
function rotateToJ2000(T, xMod, yMod, zMod) {
  const P =
    0.10180391e-4 * T +
    0.47020439e-6 * T * T -
    0.5417367e-9 * T * T * T -
    0.2507948e-11 * T * T * T * T +
    0.463486e-14 * T * T * T * T * T;
  const Q =
    -0.113469002e-3 * T +
    0.12372674e-6 * T * T +
    0.1265417e-8 * T * T * T -
    0.1371808e-11 * T * T * T * T -
    0.320334e-14 * T * T * T * T * T;
  // Rectangular coordinates in inertial mean ecliptic and equinox of J2000:
  const sqrtTerm = Math.sqrt(1 - P * P - Q * Q);
  const xJ2000 =
    (1 - 2 * P * P) * xMod + 2 * P * Q * yMod + 2 * P * sqrtTerm * zMod;
  const yJ2000 =
    2 * P * Q * xMod + (1 - 2 * Q * Q) * yMod - 2 * Q * sqrtTerm * zMod;
  const zJ2000 =
    -2 * P * sqrtTerm * xMod +
    2 * Q * sqrtTerm * yMod +
    (1 - 2 * P * P - 2 * Q * Q) * zMod;
  return [xJ2000, yJ2000, zJ2000];
}
