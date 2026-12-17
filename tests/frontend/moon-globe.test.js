import { describe, expect, it } from "vitest";
import {
  createMoonGlobeGrid,
  isMoonGlobePointVisible,
  parseMoonGlobeRows
} from "../../src/app/components/Astronomy/moonGlobe.js";

describe("月亮天球坐標", () => {
  it("把古度制的四分之一周投影到黃道與赤道交點", () => {
    const [moon] = parseMoonGlobeRows([
      {
        title: "授時",
        data: ["", "91.3125", "N0.0000", "", "", "0.0000", ""]
      }
    ]);

    expect(moon.coordinates.ecliptic.longitude).toBeCloseTo(90, 8);
    expect(moon.coordinates.equatorial.longitude).toBeCloseTo(90, 8);
    expect(moon.coordinates.equatorial.latitude).toBeCloseTo(0, 8);
    expect(moon.coordinates.white.longitude).toBeCloseTo(90, 8);
    expect(moon.coordinates.white.latitude).toBeCloseTo(-5.91363627, 6);
  });

  it("保留 N/S 緯度的南北方向", () => {
    const [north, south] = parseMoonGlobeRows([
      { title: "北", data: ["", "0", "N6.1720", "", "", "0", ""] },
      { title: "南", data: ["", "0", "S6.1720", "", "", "0", ""] }
    ]);

    expect(north.position.z).toBeGreaterThan(0);
    expect(south.position.z).toBeLessThan(0);
    expect(Math.abs(north.position.z)).toBeCloseTo(
      Math.abs(south.position.z),
      12
    );
  });

  it("一周古度回到冬至點", () => {
    const [zero, fullCycle] = parseMoonGlobeRows([
      { title: "零", data: ["", "0", "N0", "", "", "0", ""] },
      { title: "周", data: ["", "365.25", "N0", "", "", "0", ""] }
    ]);

    expect(fullCycle.position.x).toBeCloseTo(zero.position.x, 12);
    expect(fullCycle.position.y).toBeCloseTo(zero.position.y, 12);
    expect(fullCycle.position.z).toBeCloseTo(zero.position.z, 12);
  });

  it("為黃赤交點與白道升降交點提供三系坐標", () => {
    const [moon] = parseMoonGlobeRows([
      { title: "授時", data: ["", "0", "N0", "", "", "0", ""] }
    ]);

    expect(
      moon.intersections.equinoxes[0].coordinates.ecliptic.longitude
    ).toBeCloseTo(90, 8);
    expect(
      moon.intersections.equinoxes[0].coordinates.equatorial.latitude
    ).toBeCloseTo(0, 8);
    expect(
      moon.intersections.lunarNodes[0].coordinates.white.longitude
    ).toBeCloseTo(0, 8);
    expect(
      moon.intersections.lunarNodes[1].coordinates.white.longitude
    ).toBeCloseTo(180, 8);
  });

  it("createMoonGlobeGrid produces the selected frame's 30-degree graticule", () => {
    const ecliptic = createMoonGlobeGrid("ecliptic", 0);
    expect(ecliptic.meridians).toHaveLength(12);
    expect(ecliptic.parallels).toHaveLength(5);
    expect(ecliptic.meridians[0]).toHaveLength(73);
    expect(ecliptic.parallels[0]).toHaveLength(73);
    expect(ecliptic.meridians[0][36].x).toBeCloseTo(1, 12);
    expect(ecliptic.meridians[1][36].y).toBeCloseTo(0.5, 12);
    expect(ecliptic.parallels[2][12].y).toBeCloseTo(Math.sqrt(3) / 2, 12);

    const equatorial = createMoonGlobeGrid("equatorial", 0);
    expect(equatorial.meridians[0][36].x).toBeCloseTo(
      Math.cos((23.9 * Math.PI) / 180),
      12
    );
    expect(equatorial.meridians[0][36].z).toBeCloseTo(
      Math.sin((23.9 * Math.PI) / 180),
      12
    );

    const whiteAtZero = createMoonGlobeGrid("white", 0);
    const whiteAtQuarter = createMoonGlobeGrid("white", 90);
    expect(whiteAtZero.meridians[0][36].x).toBeCloseTo(1, 12);
    expect(whiteAtQuarter.meridians[0][36].y).toBeCloseTo(1, 12);
    for (const point of ecliptic.meridians.flat()) {
      expect(Math.hypot(point.x, point.y, point.z)).toBeCloseTo(1, 12);
    }
  });

  it("isMoonGlobePointVisible hides points on the far hemisphere", () => {
    const viewDirection = { x: 1, y: 0, z: 0 };

    expect(isMoonGlobePointVisible({ x: 1, y: 0, z: 0 }, viewDirection)).toBe(
      true
    );
    expect(isMoonGlobePointVisible({ x: -1, y: 0, z: 0 }, viewDirection)).toBe(
      false
    );
    expect(isMoonGlobePointVisible({ x: 0, y: 1, z: 0 }, viewDirection)).toBe(
      false
    );
  });

  it("略過缺少必要坐標或含非數值經度的曆法", () => {
    const rows = parseMoonGlobeRows([
      { title: "有效", data: ["", "10", "N1", "", "", "20", ""] },
      { title: "空經度", data: ["", "", "N1", "", "", "20", ""] },
      { title: "空緯度", data: ["", "10", null, "", "", "20", ""] },
      { title: "空交點", data: ["", "10", "N1", "", "", "", ""] },
      { title: "壞經度", data: ["", "not-a-number", "N1", "", "", "20", ""] }
    ]);

    expect(rows.map(({ title }) => title)).toEqual(["有效"]);
  });
});
