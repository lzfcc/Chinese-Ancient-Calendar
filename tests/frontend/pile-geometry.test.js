import { describe, expect, it } from "vitest";
import { createPileLayers } from "../../src/app/components/Equation/pileGeometry.js";

describe("3D 垛積幾何", () => {
  it("芻童垛由頂層 2 × 3 增至底層 4 × 5，寬長各增一", () => {
    const layers = createPileLayers(3, "rectangular", 2, 3);
    expect(layers.map(({ cubes }) => cubes.length)).toEqual([20, 12, 6]);
    for (const { level, cubes } of layers) {
      expect(new Set(cubes.map(({ x }) => x)).size).toBe(5 - level);
      expect(new Set(cubes.map(({ z }) => z)).size).toBe(4 - level);
    }
  });

  it("三角垛 n=4 各層由底至頂有 10、6、3、1 個方塊", () => {
    const layers = createPileLayers(4, "triangular");
    expect(layers.map(({ cubes }) => cubes.length)).toEqual([10, 6, 3, 1]);
  });

  it("四角垛 n=4 各層由底至頂有 16、9、4、1 個方塊", () => {
    const layers = createPileLayers(4, "square");
    expect(layers.map(({ cubes }) => cubes.length)).toEqual([16, 9, 4, 1]);
  });

  it("n=8 時方塊總數仍符合三角垛與四角垛的級數", () => {
    const triangular = createPileLayers(8, "triangular");
    const square = createPileLayers(8, "square");
    expect(triangular.reduce((sum, { cubes }) => sum + cubes.length, 0)).toBe(
      120
    );
    expect(square.reduce((sum, { cubes }) => sum + cubes.length, 0)).toBe(204);
  });

  it("每層在水平面置中，層間高度相差一個方塊", () => {
    for (const kind of ["triangular", "square"]) {
      const layers = createPileLayers(4, kind);
      for (const { cubes } of layers) {
        expect(
          cubes.reduce((sum, cube) => sum + cube.x, 0) / cubes.length
        ).toBeCloseTo(0, 12);
        expect(
          cubes.reduce((sum, cube) => sum + cube.z, 0) / cubes.length
        ).toBeCloseTo(0, 12);
      }
      for (let index = 1; index < layers.length; index++) {
        expect(layers[index].cubes[0].y - layers[index - 1].cubes[0].y).toBe(1);
      }
    }
  });
});
