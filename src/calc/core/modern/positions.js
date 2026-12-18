// @ts-check
// 本倉庫 src/Cal/modern/vsop_elp_bind.mjs（MPL-2.0）：按星體記錄站心座標。
import { transpose } from "mathjs";
import { PlanetList } from "../../../Cal/parameter/constants.mjs";
import { H2R, R2D, lat2NS, pi2 } from "../../../Cal/parameter/functions.mjs";
import { deg2Hms } from "../../../Cal/astronomy/pos_convert.mjs";
import {
  Fbmx,
  lightAber,
  xyz2lonlat,
  rr1
} from "../../../Cal/astronomy/pos_functions.mjs";
import { deltaT } from "../../../Cal/time/delta-t.mjs";
import { julianCenturies } from "./epoch.js";
import { multiply } from "./vector.js";
import { precessionMx } from "./precession.js";
import { nutaMx, Obliq2000 } from "./nutation.js";
import { equa2Cec, horizontal, siderealTime } from "./sky-frame.js";
import { vsop87XV } from "./vsop.js";
import { calXV_vsop } from "./vsop-elp.js";

const planets = /** @type {import("./vsop-elp.js").Planet[]} */ (PlanetList);

/**
 * 七政站心位置。極黃經緯以度計，其他角度以弧度計。
 * @param {number} jd TT
 * @param {number} longitude
 * @param {number} latitude
 * @param {number} height 海拔 km
 */
export function bindTopo_vsop(jd, longitude, latitude, height) {
  const T = julianCenturies(jd);
  const { N, Obliq } = nutaMx(T);
  const NP = multiply(N, precessionMx(T));
  const toEcliptic = rr1(Obliq);
  const toEquator2000 = transpose(rr1(Obliq2000));
  const earth = vsop87XV("Earth", jd);
  const localAngle = siderealTime(jd, longitude) * H2R;
  const positions = planets.map((planet) => {
    const { X, V } = calXV_vsop(planet, jd, earth);
    const apparent = /** @type {number[]} */ (lightAber(X, V));
    const equatorial = multiply(
      NP,
      multiply(toEquator2000, multiply(Fbmx, apparent))
    );
    const { TopoLon, TopoLat, HoriLon, HoriLat, X1 } = horizontal(
      equatorial.toArray(),
      localAngle,
      latitude,
      height
    );
    const EquaLon = (TopoLon + pi2) % pi2;
    const { Lon, Lat } = xyz2lonlat(multiply(toEcliptic, X1).toArray());
    const { CecLon, CecLat } = equa2Cec(
      Obliq * R2D,
      EquaLon * R2D,
      TopoLat * R2D
    );
    return {
      planet,
      EquaLon,
      EquaLat: TopoLat,
      EclpLon: (Lon + pi2) % pi2,
      EclpLat: Lat,
      CecLon,
      CecLat,
      HoriLon,
      HoriLat
    };
  });
  return { Obliq, positions };
}

/** @typedef {ReturnType<typeof bindTopo_vsop>["positions"][number]} Position */

/**
 * 輸出七政經緯度表。
 * @param {number|string} Jd_UT10 0時區 UT1
 * @param {number|string} Longitude
 * @param {number|string} Latitude
 * @param {number|string} h
 */
export function bindPos_vsop_Print(Jd_UT10, Longitude, Latitude, h) {
  const longitude = +Longitude;
  const latitude = +Latitude;
  const height = +h;
  const ut = +Jd_UT10;
  const { positions } = bindTopo_vsop(
    ut + deltaT(ut),
    longitude,
    latitude,
    height
  );
  return positions.map((p) => ({
    title: p.planet,
    data: [
      deg2Hms(p.EquaLon * R2D),
      lat2NS(p.EquaLat * R2D),
      deg2Hms(p.CecLon),
      lat2NS(p.CecLat),
      deg2Hms(p.EclpLon * R2D),
      lat2NS(p.EclpLat * R2D),
      deg2Hms(p.HoriLon * R2D),
      lat2NS(p.HoriLat * R2D)
    ]
  }));
}
