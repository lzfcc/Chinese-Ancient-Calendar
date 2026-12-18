const ANCIENT_CIRCLE = 365.25;
const OBLIQUITY = (23.9 * Math.PI) / 180;
const LUNAR_INCLINATION = (5.91363627 * Math.PI) / 180;
const GRID_SUBDIVISIONS = 72;

const radians = (degrees) => (degrees * Math.PI) / 180;
const degrees = (radiansValue) => (radiansValue * 180) / Math.PI;
const wrap = (value) => ((value % 360) + 360) % 360;
const clamp = (value) => Math.min(1, Math.max(-1, value));

function parseLongitude(value) {
  if (value === null || value === undefined || String(value).trim() === "")
    return null;
  const longitude = Number(value);
  return Number.isFinite(longitude) ? longitude : null;
}

function parseLatitude(value) {
  if (typeof value !== "string") return null;
  const match = value.trim().match(/^([NS])\s*(\d+(?:\.\d+)?)$/i);
  if (!match) return null;
  const magnitude = Number(match[2]);
  if (!Number.isFinite(magnitude)) return null;
  return match[1].toUpperCase() === "S" ? -magnitude : magnitude;
}

function dot(a, b) {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function spherical(longitude, latitude) {
  const lon = radians(longitude);
  const lat = radians(latitude);
  const radius = Math.cos(lat);
  return {
    x: radius * Math.cos(lon),
    y: radius * Math.sin(lon),
    z: Math.sin(lat)
  };
}

function angles(vector) {
  return {
    longitude: wrap(degrees(Math.atan2(vector.y, vector.x))),
    latitude: degrees(Math.asin(clamp(vector.z)))
  };
}

function projectFrames(position, nodeLongitude) {
  const obliquityCos = Math.cos(OBLIQUITY);
  const obliquitySin = Math.sin(OBLIQUITY);
  const equatorial = {
    x: obliquityCos * position.x + obliquitySin * position.z,
    y: position.y,
    z: -obliquitySin * position.x + obliquityCos * position.z
  };

  const node = radians(nodeLongitude);
  const inclinationCos = Math.cos(LUNAR_INCLINATION);
  const inclinationSin = Math.sin(LUNAR_INCLINATION);
  const ascending = { x: Math.cos(node), y: Math.sin(node), z: 0 };
  const alongOrbit = {
    x: -Math.sin(node) * inclinationCos,
    y: Math.cos(node) * inclinationCos,
    z: inclinationSin
  };
  const orbitNormal = {
    x: Math.sin(node) * inclinationSin,
    y: -Math.cos(node) * inclinationSin,
    z: inclinationCos
  };
  const white = {
    x: dot(position, ascending),
    y: dot(position, alongOrbit),
    z: dot(position, orbitNormal)
  };

  return {
    ecliptic: angles(position),
    equatorial: angles(equatorial),
    white: angles(white)
  };
}

export function projectMoonGlobePosition(position, nodeLongitude) {
  return projectFrames(position, nodeLongitude);
}

function toEclipticFrame(position, frame, nodeLongitude) {
  if (frame === "ecliptic") return position;

  if (frame === "equatorial") {
    const obliquityCos = Math.cos(OBLIQUITY);
    const obliquitySin = Math.sin(OBLIQUITY);
    return {
      x: obliquityCos * position.x - obliquitySin * position.z,
      y: position.y,
      z: obliquitySin * position.x + obliquityCos * position.z
    };
  }

  if (frame === "white") {
    const node = radians(nodeLongitude);
    const inclinationCos = Math.cos(LUNAR_INCLINATION);
    const inclinationSin = Math.sin(LUNAR_INCLINATION);
    const ascending = { x: Math.cos(node), y: Math.sin(node), z: 0 };
    const alongOrbit = {
      x: -Math.sin(node) * inclinationCos,
      y: Math.cos(node) * inclinationCos,
      z: inclinationSin
    };
    const orbitNormal = {
      x: Math.sin(node) * inclinationSin,
      y: -Math.cos(node) * inclinationSin,
      z: inclinationCos
    };
    return {
      x:
        position.x * ascending.x +
        position.y * alongOrbit.x +
        position.z * orbitNormal.x,
      y:
        position.x * ascending.y +
        position.y * alongOrbit.y +
        position.z * orbitNormal.y,
      z:
        position.x * ascending.z +
        position.y * alongOrbit.z +
        position.z * orbitNormal.z
    };
  }

  throw new RangeError(`Unknown Moon-globe coordinate frame: ${frame}`);
}

function sampleGridLine(pointAt) {
  return Array.from({ length: GRID_SUBDIVISIONS + 1 }, (_, index) =>
    pointAt((index / GRID_SUBDIVISIONS) * Math.PI * 2)
  );
}

export function createMoonGlobeGrid(frame, nodeLongitude) {
  const meridians = Array.from({ length: 12 }, (_, index) => {
    const longitude = radians(index * 30);
    return Array.from({ length: GRID_SUBDIVISIONS + 1 }, (_, sample) => {
      const latitude = radians(-90 + (180 * sample) / GRID_SUBDIVISIONS);
      return toEclipticFrame(
        {
          x: Math.cos(latitude) * Math.cos(longitude),
          y: Math.cos(latitude) * Math.sin(longitude),
          z: Math.sin(latitude)
        },
        frame,
        nodeLongitude
      );
    });
  });
  const parallels = [-60, -30, 0, 30, 60].map((latitude) =>
    sampleGridLine((longitude) =>
      toEclipticFrame(
        spherical(degrees(longitude), latitude),
        frame,
        nodeLongitude
      )
    )
  );

  return { meridians, parallels };
}

export function isMoonGlobePointVisible(position, viewDirection) {
  return dot(position, viewDirection) > 0;
}

function intersectionPoint(longitude, nodeLongitude) {
  const position = spherical(longitude, 0);
  return {
    position,
    coordinates: projectFrames(position, nodeLongitude)
  };
}

export function parseMoonGlobeRows(rows) {
  return rows.flatMap(({ title, data }) => {
    const longitude = parseLongitude(data[1]);
    const latitude = parseLatitude(data[2]);
    const nodeLongitude = parseLongitude(data[5]);
    if (longitude === null || latitude === null || nodeLongitude === null)
      return [];

    const eclipticLongitude = wrap((longitude * 360) / ANCIENT_CIRCLE);
    const eclipticLatitude = (latitude * 360) / ANCIENT_CIRCLE;
    const nodeInDegrees = wrap((nodeLongitude * 360) / ANCIENT_CIRCLE);
    const position = spherical(eclipticLongitude, eclipticLatitude);
    const coordinates = projectMoonGlobePosition(position, nodeInDegrees);
    const intersections = {
      equinoxes: [90, 270].map((pointLongitude) =>
        intersectionPoint(pointLongitude, nodeInDegrees)
      ),
      lunarNodes: [nodeInDegrees, wrap(nodeInDegrees + 180)].map(
        (pointLongitude) => intersectionPoint(pointLongitude, nodeInDegrees)
      )
    };

    return [
      {
        title,
        position,
        nodeLongitude: nodeInDegrees,
        coordinates,
        intersections
      }
    ];
  });
}
