/**
 * 來源：orbits.js（vsr83），https://github.com/vsr83/orbits.js ；ELP 2000-82B（Chapront-Touzé & Chapront）。
 * 許可：orbits.js 爲 MIT 許可。
 * 改動：移植爲本倉庫的函數接口。2026-12 作者審閱 R50-4：參數改用官方 ELP2000-82B（IMCCE elp82b_2.f），
 * 見下方 argumentPolynomialCoefficients 處的說明。
 */
import Elp2000List from "./elp2000-82b_list.mjs";
const S2R = 4.848136811095359935899141e-6;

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
export const elp2000 = (Jd) => {
  const argumentPolynomialCoefficients = [
    // W_1 : Polynomial coefficients for mean mean longitude of the Moon.
    [785939.95571, 1732559343.73604, -5.8883, 0.006604, -0.00003169],
    // W_2 : Polynomial coefficients for mean longitude of the lunar perigee
    [300071.67475, 14643420.2632, -38.2776, -0.045047, 0.00021301],
    // W_3 : Polynomial coefficients for the mean longitude of the lunar ascending node.
    [450160.39816, -6967919.3622, 6.3622, 0.007625, -0.00003586],
    // T : Polynomial coefficients for the mean longitude of the Earth-Moon barycenter.
    [361679.22059, 129597742.2758, -0.0202, 0.000009, 0.00000015],
    // ϖ' : Polynomial coefficients for the mean longitude of the perihelion of the
    // Earth-Moon barycenter.
    [370574.42753, 1161.2283, 0.5327, -0.000138, 0.0]
  ];

  // Table F - Planetary longitudes in J2000 and mean motions ("/cy) from VSOP82.
  const planetaryPolynomialCoefficients = [
    [908103.25986, 538101628.68898], // Mercury
    [655127.28305, 210664136.43355], // Venus
    [361679.22059, 129597742.2758], // Earth
    [1279559.78866, 68905077.59284], // Mars
    [123665.34212, 10925660.42861], // Jupiter
    [180278.89694, 4399609.65932], // Saturn
    [1130598.01841, 1542481.19393], // Uranus
    [1095655.19575, 786550.32074] // Neptune
  ];
  // Section 7 - Constants fitted to DE200/LE200:
  const corrections = {
    deltanu: 0.55604 / argumentPolynomialCoefficients[0][1], // 無量綱：0.55604″ ÷ W1 一次項（″/世紀）
    deltaE: 0.01789 * S2R,
    deltaGamma: -0.08066 * S2R,
    deltanp: -0.06424 / argumentPolynomialCoefficients[0][1],
    deltaep: -0.12879 * S2R
  };
  const dtasm = (2.0 * 0.002571881335) / (3.0 * 0.074801329518);
  const am = 0.074801329518;
  const precessionConstant = 5029.0966;
  const a0Ath = 384747.9806448954 / 384747.9806743165;
  /**
   * Evaluate polynomials for W_1, W_2, W_3, T and OBP.
   *
   * @param {*} t
   *      Julian centuries after epoch.
   * @param {*} n
   *      Polynomial degree.
   * @returns Object with values W1, W2, W3, T and OBP.
   */
  function evaluateArgumentPolynomials(t, n) {
    const elpArguments = [0.0, 0.0, 0.0, 0.0, 0.0];
    for (let i = 0; i < 5; i++) {
      let tn = 1.0;
      for (let j = 0; j < n; j++) {
        elpArguments[i] += argumentPolynomialCoefficients[i][j] * tn;
        tn *= t;
      }
    }
    return {
      W1: elpArguments[0],
      W2: elpArguments[1],
      W3: elpArguments[2],
      T: elpArguments[3],
      OBP: elpArguments[4]
    };
  }
  /**
   * Evaluate Delaunay arguments.
   *
   * @param {*} elpArguments
   *      The arguments computed by above routine.
   * @returns Object with values D, LP, L and F.
   */
  function evaluateDelaunayArguments(elpArguments) {
    const delArguments = {};
    delArguments.D = elpArguments.W1 - elpArguments.T + 648000.0;
    delArguments.LP = elpArguments.T - elpArguments.OBP;
    delArguments.L = elpArguments.W1 - elpArguments.W2;
    delArguments.F = elpArguments.W1 - elpArguments.W3;
    return delArguments;
  }
  function evaluatePlanetaryArguments(t) {
    const planetaryArguments = [];
    for (let i = 0; i < planetaryPolynomialCoefficients.length; i++) {
      planetaryArguments.push(
        planetaryPolynomialCoefficients[i][0] +
          planetaryPolynomialCoefficients[i][1] * t
      );
    }
    return planetaryArguments;
  }
  /**
   * Compute the sum involved in the longitude (ELP01) and latitude terms (ELP02)
   * of the main problem.
   *
   * @param {*} delArgs
   *      An object with the Delaunay arguments computed for the given point in time.
   * @param {*} data
   *      The ELP01/ELP02 data as an array of objects.
   * @returns The sum.
   */
  function computeMainFigureSin(delArgs, data) {
    let sum = 0.0;
    for (let i = 0; i < data.length; i++) {
      // Constants fitted to DE200/LE200.
      const A =
        data[i].A +
        (data[i].B1 + dtasm * data[i].B5) *
          (corrections.deltanp - am * corrections.deltanu) +
        data[i].B2 * corrections.deltaGamma +
        data[i].B3 * corrections.deltaE +
        data[i].B4 * corrections.deltaep;
      // A sind(i_1 D + i_2l' + i_3l + i_4F)
      sum +=
        A *
        Math.sin(
          ((data[i].i1 * delArgs.D +
            data[i].i2 * delArgs.LP +
            data[i].i3 * delArgs.L +
            data[i].i4 * delArgs.F) *
            Math.PI) /
            648000.0
        );
    }
    return sum;
  }

  /**
   * Compute the sum involved in the distance terms (ELP03) of the main problem.
   * @param {*} delArgs An object with the Delaunay arguments computed for the given point in time.
   * @param {*} data The ELP03 data as an array of objects.
   * @returns The sum.
   */
  function computeMainFigureCos(delArgs, data) {
    let sum = 0.0;
    for (let i = 0; i < data.length; i++) {
      // Constants fitted to DE200/LE200.
      const A =
        data[i].A -
        (2.0 / 3.0) * data[i].A * corrections.deltanu +
        (data[i].B1 + dtasm * data[i].B5) *
          (corrections.deltanp - am * corrections.deltanu) +
        data[i].B2 * corrections.deltaGamma +
        data[i].B3 * corrections.deltaE +
        data[i].B4 * corrections.deltaep;
      // A cosd(i_1 D + i_2l' + i_3l + i_4F)
      sum +=
        A *
        Math.cos(
          ((data[i].i1 * delArgs.D +
            data[i].i2 * delArgs.LP +
            data[i].i3 * delArgs.L +
            data[i].i4 * delArgs.F) *
            Math.PI) /
            648000.0
        );
    }
    return sum;
  }
  /**
   * Compute the sum involved in the non-planetary perturbations (ELP04-ELP09, ELP22-ELP36).
   *
   * @param {*} precession
   *      The precession term.
   * @param {*} delArgs
   *      An object with the Delaunay arguments computed for the given point in time.
   * @param {*} data
   *      The ELPXX data as an array of objects.
   * @returns The sum.
   */
  function computeNonPlanetary(precession, delArgs, data) {
    let sum = 0.0;
    for (let i = 0; i < data.length; i++) {
      // A sind(i_1\zeta + i_2 D + i_3 l' + i_4 l + i_5 F + \phi)
      sum +=
        data[i].A *
        Math.sin(
          ((data[i].i1 * precession +
            data[i].i2 * delArgs.D +
            data[i].i3 * delArgs.LP +
            data[i].i4 * delArgs.L +
            data[i].i5 * delArgs.F) *
            Math.PI) /
            648000.0 +
            (data[i].phi * Math.PI) / 180.0
        );
    }
    return sum;
  }
  /**
   * Compute the sum involved in the planetary perturbations Table 1 (ELP10-ELP15).
   *
   * @param {*} precession
   *      The precession term.
   * @param {*} delArgs
   *      An object with the Delaunay arguments computed for the given point in time.
   * @param {*} data
   *      The ELPXX data as an array of objects.
   * @returns The sum.
   */
  function computePlanetary1(planetaryArgs, delArgs, data) {
    let sum = 0.0;
    for (let i = 0; i < data.length; i++) {
      // A sind(i_1 Me + i_2 V + i_3 T + i_4 Ma + i_5 J + i_6 S + i_7 U + i_8 N
      //     + i_9 D + i_10 L + i_11 F + \phi)
      // Important : \phi is in degrees
      sum +=
        data[i].A *
        Math.sin(
          ((data[i].i1 * planetaryArgs[0] +
            data[i].i2 * planetaryArgs[1] +
            data[i].i3 * planetaryArgs[2] +
            data[i].i4 * planetaryArgs[3] +
            data[i].i5 * planetaryArgs[4] +
            data[i].i6 * planetaryArgs[5] +
            data[i].i7 * planetaryArgs[6] +
            data[i].i8 * planetaryArgs[7] +
            data[i].i9 * delArgs.D +
            data[i].i10 * delArgs.L +
            data[i].i11 * delArgs.F) *
            Math.PI) /
            648000.0 +
            (data[i].phi * Math.PI) / 180.0
        );
    }
    return sum;
  }
  /**
   * Compute the sum involved in the planetary perturbations Table 2 (ELP16-ELP21).
   *
   * @param {*} precession
   *      The precession term.
   * @param {*} delArgs
   *      An object with the Delaunay arguments computed for the given point in time.
   * @param {*} data
   *      The ELPXX data as an array of objects.
   * @returns The sum.
   */
  function computePlanetary2(planetaryArgs, delArgs, data) {
    let sum = 0.0;
    for (let i = 0; i < data.length; i++) {
      sum +=
        data[i].A *
        Math.sin(
          ((data[i].i1 * planetaryArgs[0] +
            data[i].i2 * planetaryArgs[1] +
            data[i].i3 * planetaryArgs[2] +
            data[i].i4 * planetaryArgs[3] +
            data[i].i5 * planetaryArgs[4] +
            data[i].i6 * planetaryArgs[5] +
            data[i].i7 * planetaryArgs[6] +
            data[i].i8 * delArgs.D +
            data[i].i9 * delArgs.LP +
            data[i].i10 * delArgs.L +
            data[i].i11 * delArgs.F) *
            Math.PI) /
            648000.0 +
            (data[i].phi * Math.PI) / 180.0
        );
    }
    return sum;
  }
  /**
   * Compute position of the Moon with ELP2000-82b in the ecliptic geocentric J2000 frame.
   *
   * @param {*} Jd
   *      Julian time (TDB).
   * @returns Position in meters.
   */
  const elp2000Main = (Jd) => {
    // Julian centuries after epoch.
    const T = (Jd - 2451545.0) / 36525.0;
    // Evaluate the Delaunay arguments D, l', l, F with 4th order polynomials.
    const elpArgumentsFull = evaluateArgumentPolynomials(T, 5);
    const delArgsFull = evaluateDelaunayArguments(elpArgumentsFull);

    // For ELP04 - ELP36, the Delaunay arguments D, l', l, F are reduced to their
    // linear parts:
    const elpArgumentsLin = evaluateArgumentPolynomials(T, 2);
    const delArgsLin = evaluateDelaunayArguments(elpArgumentsLin);
    const zeta =
      argumentPolynomialCoefficients[0][0] +
      T * (argumentPolynomialCoefficients[0][1] + precessionConstant);
    const planetaryArgs = evaluatePlanetaryArguments(T);
    // Main problem.
    let longitude = computeMainFigureSin(delArgsFull, Elp2000List.ELP01);
    let latitude = computeMainFigureSin(delArgsFull, Elp2000List.ELP02);
    let distance = computeMainFigureCos(delArgsFull, Elp2000List.ELP03);
    // Earth figure perturbations.
    longitude += computeNonPlanetary(zeta, delArgsLin, Elp2000List.ELP04);
    latitude += computeNonPlanetary(zeta, delArgsLin, Elp2000List.ELP05);
    distance += computeNonPlanetary(zeta, delArgsLin, Elp2000List.ELP06);
    longitude += computeNonPlanetary(zeta, delArgsLin, Elp2000List.ELP07) * T;
    latitude += computeNonPlanetary(zeta, delArgsLin, Elp2000List.ELP08) * T;
    distance += computeNonPlanetary(zeta, delArgsLin, Elp2000List.ELP09) * T;
    // Planetary perturbations. Table 1.
    longitude += computePlanetary1(
      planetaryArgs,
      delArgsLin,
      Elp2000List.ELP10
    );
    latitude += computePlanetary1(planetaryArgs, delArgsLin, Elp2000List.ELP11);
    distance += computePlanetary1(planetaryArgs, delArgsLin, Elp2000List.ELP12);
    longitude +=
      computePlanetary1(planetaryArgs, delArgsLin, Elp2000List.ELP13) * T;
    latitude +=
      computePlanetary1(planetaryArgs, delArgsLin, Elp2000List.ELP14) * T;
    distance +=
      computePlanetary1(planetaryArgs, delArgsLin, Elp2000List.ELP15) * T;
    // Planetary perturbations. Table 2.
    longitude += computePlanetary2(
      planetaryArgs,
      delArgsLin,
      Elp2000List.ELP16
    );
    latitude += computePlanetary2(planetaryArgs, delArgsLin, Elp2000List.ELP17);
    distance += computePlanetary2(planetaryArgs, delArgsLin, Elp2000List.ELP18);
    longitude +=
      computePlanetary2(planetaryArgs, delArgsLin, Elp2000List.ELP19) * T;
    latitude +=
      computePlanetary2(planetaryArgs, delArgsLin, Elp2000List.ELP20) * T;
    distance +=
      computePlanetary2(planetaryArgs, delArgsLin, Elp2000List.ELP21) * T;
    // Tidal effects.
    longitude += computeNonPlanetary(0.0, delArgsLin, Elp2000List.ELP22);
    latitude += computeNonPlanetary(0.0, delArgsLin, Elp2000List.ELP23);
    distance += computeNonPlanetary(0.0, delArgsLin, Elp2000List.ELP24);
    longitude += computeNonPlanetary(0.0, delArgsLin, Elp2000List.ELP25) * T;
    latitude += computeNonPlanetary(0.0, delArgsLin, Elp2000List.ELP26) * T;
    distance += computeNonPlanetary(0.0, delArgsLin, Elp2000List.ELP27) * T;
    // Moon figure perturbations.
    longitude += computeNonPlanetary(0.0, delArgsLin, Elp2000List.ELP28);
    latitude += computeNonPlanetary(0.0, delArgsLin, Elp2000List.ELP29);
    distance += computeNonPlanetary(0.0, delArgsLin, Elp2000List.ELP30);
    // Relativistic perturbation.
    longitude += computeNonPlanetary(0.0, delArgsLin, Elp2000List.ELP31);
    latitude += computeNonPlanetary(0.0, delArgsLin, Elp2000List.ELP32);
    distance += computeNonPlanetary(0.0, delArgsLin, Elp2000List.ELP33);
    // Planetary perturbations (solar eccentricity).
    longitude +=
      computeNonPlanetary(0.0, delArgsLin, Elp2000List.ELP34) * T * T;
    latitude += computeNonPlanetary(0.0, delArgsLin, Elp2000List.ELP35) * T * T;
    distance += computeNonPlanetary(0.0, delArgsLin, Elp2000List.ELP36) * T * T;
    longitude += elpArgumentsFull.W1;
    distance *= a0Ath;
    // Convert longitude and latitude from arcseconds to radians:
    longitude *= Math.PI / 648000.0;
    latitude *= Math.PI / 648000.0;
    const xMod = distance * Math.cos(longitude) * Math.cos(latitude);
    const yMod = distance * Math.sin(longitude) * Math.cos(latitude);
    const zMod = distance * Math.sin(latitude);
    // Laskar's series.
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
  };
  return elp2000Main(Jd);
};
// const startTime = performance.now();
// console.log(elp2000(2452545))
// const endTime = performance.now();
// console.log(endTime - startTime) // 計算一個3.5ms，一秒計算280個
