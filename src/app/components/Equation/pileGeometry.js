const TRIANGLE_ROW_DEPTH = Math.sqrt(3) / 2;

/**
 * @typedef {"triangular" | "square" | "rectangular"} PileKind
 * @typedef {{ x: number, y: number, z: number }} CubeCenter
 * @typedef {{ level: number, cubes: CubeCenter[] }} PileLayer
 */

/**
 * Build bottom-to-top layers of centered unit cubes.
 * @param {number} n
 * @param {PileKind} kind
 * @param {number} [width] Top layer width
 * @param {number} [length] Top layer length
 * @returns {PileLayer[]}
 */
export const createPileLayers = (n, kind, width = 1, length = 1) => {
  const layers = [];
  for (let level = 0; level < n; level++) {
    const depth = n - level - 1;
    const plane = [];
    for (let row = 0; row < width + depth; row++) {
      const columns = length + depth - (kind === "triangular" ? row : 0);
      for (let column = 0; column < columns; column++) {
        plane.push({
          x: kind === "triangular" ? column + row / 2 : column,
          z: kind === "triangular" ? row * TRIANGLE_ROW_DEPTH : row
        });
      }
    }

    const centerX =
      plane.reduce((sum, point) => sum + point.x, 0) / plane.length;
    const centerZ =
      plane.reduce((sum, point) => sum + point.z, 0) / plane.length;
    layers.push({
      level,
      cubes: plane.map(({ x, z }) => ({
        x: x - centerX,
        y: level,
        z: z - centerZ
      }))
    });
  }
  return layers;
};
