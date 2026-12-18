import { useEffect, useId, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useI18n } from "../ui/i18n";
import {
  createMoonGlobeGrid,
  isMoonGlobePointVisible,
  parseMoonGlobeRows,
  projectMoonGlobePosition
} from "./moonGlobe.js";

const RADIUS = 2;
const INITIAL_POSITION = new THREE.Vector3(3.2, 2.1, 4.2);
const OUTSIDE_DISTANCE = INITIAL_POSITION.length();
const OBLIQUITY = (23.9 * Math.PI) / 180;
const INCLINATION = (5.91363627 * Math.PI) / 180;
const FRAME_COLORS = {
  ecliptic: "#2188b5",
  equatorial: "#bf5a69",
  white: "#568f86"
};
const NODE_COLOR = "#9275b5";
const EQUINOX_COLOR = "#d5e6ee";
const GRID_COLOR = "#9bb0ba";
const FRAMES = ["ecliptic", "equatorial", "white"];
const MARKER_LABELS = {
  moon: "moonGlobeMoon",
  vernal: "moonGlobeVernalPoint",
  autumnal: "moonGlobeAutumnalPoint",
  ascending: "moonGlobeAscendingNode",
  descending: "moonGlobeDescendingNode"
};
const GRID_VERTEX_SHADER = `
  uniform vec3 uViewDirection;
  varying float vFacing;

  void main() {
    vFacing = dot(normalize(position), normalize(uViewDirection));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const GRID_FRAGMENT_SHADER = `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uFadeStart;
  uniform float uFadeEnd;
  uniform float uFarOpacity;
  varying float vFacing;

  void main() {
    float visibility = smoothstep(uFadeStart, uFadeEnd, vFacing);
    float alpha = uOpacity * mix(uFarOpacity, 1.0, visibility);
    gl_FragColor = vec4(uColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function circlePoints(pointAt) {
  return Array.from({ length: 181 }, (_, index) =>
    pointAt((index / 180) * Math.PI * 2)
  );
}

function lineFromPoints(
  points,
  color,
  viewDirection,
  opacity = 0.65,
  closed = true
) {
  const geometry = new THREE.BufferGeometry().setFromPoints(
    points.map(({ x, y, z }) => new THREE.Vector3(x, y, z))
  );
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
      uViewDirection: { value: viewDirection },
      uFadeStart: { value: -0.25 },
      uFadeEnd: { value: 0.65 },
      uFarOpacity: { value: 0.08 }
    },
    vertexShader: GRID_VERTEX_SHADER,
    fragmentShader: GRID_FRAGMENT_SHADER,
    transparent: true,
    depthTest: false,
    depthWrite: false
  });
  return closed
    ? new THREE.LineLoop(geometry, material)
    : new THREE.Line(geometry, material);
}

function createMoonTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const surface = context.createLinearGradient(0, 0, 512, 256);
  surface.addColorStop(0, "#c8cdd1");
  surface.addColorStop(0.5, "#aeb4b9");
  surface.addColorStop(1, "#d5d9dc");
  context.fillStyle = surface;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const craters = [
    [42, 44, 18],
    [104, 132, 28],
    [160, 63, 12],
    [208, 190, 22],
    [263, 103, 34],
    [322, 48, 16],
    [369, 161, 24],
    [433, 91, 29],
    [478, 203, 13],
    [67, 225, 11],
    [184, 116, 9],
    [292, 220, 12],
    [390, 34, 8],
    [452, 226, 18]
  ];
  for (const [x, y, radius] of craters) {
    const crater = context.createRadialGradient(
      x - radius * 0.25,
      y - radius * 0.3,
      radius * 0.1,
      x,
      y,
      radius
    );
    crater.addColorStop(0, "rgba(70, 76, 82, .72)");
    crater.addColorStop(0.68, "rgba(113, 120, 126, .42)");
    crater.addColorStop(0.88, "rgba(238, 241, 243, .65)");
    crater.addColorStop(1, "rgba(94, 100, 105, .18)");
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = crater;
    context.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createPoleSprite(label) {
  const canvas = document.createElement("canvas");
  canvas.width = 96;
  canvas.height = 48;
  const context = canvas.getContext("2d");
  if (!context) return null;

  context.fillStyle = "rgba(22, 32, 40, .88)";
  context.beginPath();
  context.roundRect(8, 4, 80, 40, 12);
  context.fill();
  context.fillStyle = "#f4f6f7";
  context.font = "bold 30px sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(label, 48, 25);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: true,
    depthWrite: false
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(0.34, 0.17, 1);
  sprite.renderOrder = 2;
  return { sprite, material, texture };
}

function lunarPathPoints(nodeLongitude) {
  const node = (nodeLongitude * Math.PI) / 180;
  const cosInclination = Math.cos(INCLINATION);
  const sinInclination = Math.sin(INCLINATION);
  const ascending = { x: Math.cos(node), y: Math.sin(node), z: 0 };
  const alongOrbit = {
    x: -Math.sin(node) * cosInclination,
    y: Math.cos(node) * cosInclination,
    z: sinInclination
  };
  return circlePoints((angle) => ({
    x:
      RADIUS * (ascending.x * Math.cos(angle) + alongOrbit.x * Math.sin(angle)),
    y:
      RADIUS * (ascending.y * Math.cos(angle) + alongOrbit.y * Math.sin(angle)),
    z: RADIUS * (ascending.z * Math.cos(angle) + alongOrbit.z * Math.sin(angle))
  }));
}

function positionText(position) {
  return [position.x, position.y, position.z]
    .map((value) => value.toFixed(8))
    .join(",");
}

function viewDirection(camera, mode = "outside") {
  return mode === "inside"
    ? camera.getWorldDirection(new THREE.Vector3())
    : camera.position.clone().normalize();
}

function outsideGrabPoint(ray) {
  const center = new THREE.Vector3(0, 0, -OUTSIDE_DISTANCE);
  const hit = new THREE.Ray(new THREE.Vector3(), ray).intersectSphere(
    new THREE.Sphere(center, RADIUS),
    new THREE.Vector3()
  );
  if (hit) return hit.sub(center).normalize();

  // Continue rotating beyond the silhouette instead of sticking to the rim.
  const tangent = Math.asin(RADIUS / OUTSIDE_DISTANCE);
  const offset = Math.hypot(ray.x, ray.y) / -ray.z;
  const angle =
    Math.acos(RADIUS / OUTSIDE_DISTANCE) +
    Math.atan(offset / Math.tan(tangent) - 1);
  return ray.setZ(0).setLength(Math.sin(angle)).setZ(Math.cos(angle));
}

function bindGlobeDrag(canvas, camera, inside, onChange) {
  let drag;
  const grabPoint = ({ clientX, clientY }) => {
    const { left, top, width, height } = canvas.getBoundingClientRect();
    const ray = new THREE.Vector3(
      (2 * (clientX - left)) / width - 1,
      1 - (2 * (clientY - top)) / height,
      0
    )
      .applyMatrix4(camera.projectionMatrixInverse)
      .normalize();
    return inside ? ray : outsideGrabPoint(ray);
  };
  const start = (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    drag = {
      id: event.pointerId,
      point: grabPoint(event),
      orientation: camera.quaternion.clone()
    };
  };
  const move = (event) => {
    if (event.pointerId !== drag?.id) return;
    // Keep the grabbed sky direction under the pointer, even across a pole.
    const rotation = new THREE.Quaternion().setFromUnitVectors(
      grabPoint(event),
      drag.point
    );
    camera.quaternion.multiplyQuaternions(drag.orientation, rotation);
    if (!inside) {
      camera.position
        .set(0, 0, OUTSIDE_DISTANCE)
        .applyQuaternion(camera.quaternion);
    }
    onChange();
  };
  const end = (event) => {
    if (event.pointerId === drag?.id) drag = null;
  };
  canvas.addEventListener("pointerdown", start);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("lostpointercapture", end);
  return () => {
    canvas.removeEventListener("pointerdown", start);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("lostpointercapture", end);
  };
}

function projectGridLabels(grid, frame, nodeLongitude, direction, camera) {
  const viewLongitude = projectMoonGlobePosition(direction, nodeLongitude)[
    frame
  ].longitude;
  const meridianIndex = Math.round(viewLongitude / 30) % 12;
  const labelPoints = Array.from({ length: 6 }, (_, index) => ({
    text: `${index * 60}°`,
    point: grid.meridians[index * 2][36]
  }));
  const latitudeLabels = [
    { latitude: -60, index: 0 },
    { latitude: -30, index: 1 },
    { latitude: 30, index: 3 },
    { latitude: 60, index: 4 }
  ];
  for (const { latitude, index } of latitudeLabels) {
    labelPoints.push({
      text: `${latitude > 0 ? "+" : ""}${latitude}°`,
      point: grid.parallels[index][meridianIndex * 6]
    });
  }

  return labelPoints.flatMap(({ text, point }) => {
    if (!isMoonGlobePointVisible(point, direction)) return [];
    const projected = new THREE.Vector3(
      point.x * RADIUS * 1.02,
      point.y * RADIUS * 1.02,
      point.z * RADIUS * 1.02
    ).project(camera);
    if (
      projected.z < -1 ||
      projected.z > 1 ||
      Math.abs(projected.x) > 1 ||
      Math.abs(projected.y) > 1
    )
      return [];
    return [
      {
        text,
        x: ((projected.x + 1) / 2) * 100,
        y: ((1 - projected.y) / 2) * 100
      }
    ];
  });
}

function ChoiceRow({ id, label, options, value, onChange }) {
  return (
    <div className="moon-globe-control" role="radiogroup" aria-labelledby={id}>
      <span className="moon-globe-control-label" id={id}>
        {label}
      </span>
      <span className="moon-globe-options">
        {options.map(([option, text]) => (
          <label key={option}>
            <input
              type="radio"
              name={id}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            {text}
          </label>
        ))}
      </span>
    </div>
  );
}

export default function MoonCelestialGlobe({ rows }) {
  const i18n = useI18n();
  const captionId = useId();
  const canvasRef = useRef(null);
  const rendererRef = useRef(null);
  const renderRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const viewDirectionRef = useRef(new THREE.Vector3(1, 0, 0));
  const moonRef = useRef(null);
  const ascendingRef = useRef(null);
  const descendingRef = useRef(null);
  const equinoxesRef = useRef([]);
  const poleLabelsRef = useRef([]);
  const markerRefs = useRef([]);
  const gridLinesRef = useRef([]);
  const gridRef = useRef(null);
  const pathRef = useRef(null);
  const frameLinesRef = useRef({});
  const [viewMode, setViewMode] = useState("outside");
  const viewModeRef = useRef("outside");
  const [viewRevision, setViewRevision] = useState(0);
  const [gridLabels, setGridLabels] = useState([]);
  const [markerLabels, setMarkerLabels] = useState([]);
  const [viewCoordinate, setViewCoordinate] = useState(null);
  const [unavailable, setUnavailable] = useState(false);
  const [calendar, setCalendar] = useState("");
  const [frame, setFrame] = useState("ecliptic");
  const moons = useMemo(() => parseMoonGlobeRows(rows), [rows]);
  const selected =
    moons.find(({ title }) => title === calendar) ??
    moons.find(({ title }) => title === "授時") ??
    moons[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true
    });
    if (!context) {
      setUnavailable(true);
      return;
    }

    const renderer = new THREE.WebGLRenderer({
      canvas,
      context,
      alpha: true,
      antialias: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight("#edf4f8", "#202a32", 1.1));
    const keyLight = new THREE.DirectionalLight("#ffffff", 2.4);
    keyLight.position.set(-4, 5, 6);
    scene.add(keyLight);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.copy(INITIAL_POSITION);
    camera.lookAt(0, 0, 0);

    const ecliptic = lineFromPoints(
      circlePoints((angle) => ({
        x: RADIUS * Math.cos(angle),
        y: RADIUS * Math.sin(angle),
        z: 0
      })),
      FRAME_COLORS.ecliptic,
      viewDirectionRef.current
    );
    const equatorial = lineFromPoints(
      circlePoints((angle) => ({
        x: RADIUS * Math.cos(angle) * Math.cos(OBLIQUITY),
        y: RADIUS * Math.sin(angle),
        z: RADIUS * Math.cos(angle) * Math.sin(OBLIQUITY)
      })),
      FRAME_COLORS.equatorial,
      viewDirectionRef.current
    );
    scene.add(ecliptic, equatorial);
    ecliptic.renderOrder = 1;
    equatorial.renderOrder = 1;
    frameLinesRef.current = { ecliptic, equatorial };

    const nodeGeometry = new THREE.SphereGeometry(0.055, 12, 8);
    const nodeMaterial = new THREE.MeshBasicMaterial({
      color: NODE_COLOR,
      transparent: true
    });
    const ascending = new THREE.Mesh(nodeGeometry, nodeMaterial);
    const descending = new THREE.Mesh(nodeGeometry, nodeMaterial.clone());
    ascending.renderOrder = 2;
    descending.renderOrder = 2;
    scene.add(ascending, descending);
    ascendingRef.current = ascending;
    descendingRef.current = descending;

    const equinoxGeometry = new THREE.SphereGeometry(0.048, 12, 8);
    const equinoxMaterial = new THREE.MeshBasicMaterial({
      color: EQUINOX_COLOR,
      transparent: true
    });
    const equinoxes = [equinoxMaterial, equinoxMaterial.clone()].map(
      (material) => {
        const marker = new THREE.Mesh(equinoxGeometry, material);
        marker.renderOrder = 2;
        scene.add(marker);
        return marker;
      }
    );
    equinoxesRef.current = equinoxes;

    const poleAxis = new THREE.Vector3(
      -Math.sin(OBLIQUITY),
      0,
      Math.cos(OBLIQUITY)
    );
    const poleLabels = ["N", "S"]
      .map((label, index) => {
        const pole = createPoleSprite(label);
        if (!pole) return null;
        const direction = poleAxis.clone().multiplyScalar(index === 0 ? 1 : -1);
        pole.sprite.position.copy(direction).multiplyScalar(RADIUS * 1.12);
        scene.add(pole.sprite);
        return { ...pole, direction };
      })
      .filter(Boolean);
    poleLabelsRef.current = poleLabels;

    const moonTexture = createMoonTexture();
    const moonGeometry = new THREE.SphereGeometry(0.105, 18, 12);
    const moonMaterial = new THREE.MeshPhongMaterial({
      transparent: true,
      color: "#e5e8eb",
      specular: "#c5cbd0",
      shininess: 16,
      map: moonTexture ?? undefined
    });
    const moon = new THREE.Mesh(moonGeometry, moonMaterial);
    moon.renderOrder = 3;
    scene.add(moon);
    moonRef.current = moon;
    markerRefs.current = [
      { name: "moon", mesh: moon },
      { name: "ascending", mesh: ascending },
      { name: "descending", mesh: descending },
      ...equinoxes.map((mesh, index) => ({
        name: index === 0 ? "vernal" : "autumnal",
        mesh
      }))
    ];

    rendererRef.current = renderer;
    const render = () => renderer.render(scene, camera);
    const updateViewDirection = () => {
      viewDirectionRef.current.copy(viewDirection(camera, viewModeRef.current));
      canvas.dataset.viewDirection = positionText(viewDirectionRef.current);
      setViewRevision((revision) => revision + 1);
    };
    renderRef.current = render;
    sceneRef.current = scene;
    cameraRef.current = camera;
    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (width <= 0 || height <= 0) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      updateViewDirection();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    return () => {
      observer.disconnect();
      ecliptic.geometry.dispose();
      ecliptic.material.dispose();
      equatorial.geometry.dispose();
      equatorial.material.dispose();
      nodeGeometry.dispose();
      nodeMaterial.dispose();
      descending.material.dispose();
      equinoxGeometry.dispose();
      equinoxes.forEach(({ material }) => material.dispose());
      poleLabelsRef.current.forEach(({ material, texture }) => {
        material.dispose();
        texture.dispose();
      });
      gridLinesRef.current.forEach((line) => {
        line.geometry.dispose();
        line.material.dispose();
      });
      moonGeometry.dispose();
      moonMaterial.dispose();
      moonTexture?.dispose();
      pathRef.current?.geometry.dispose();
      pathRef.current?.material.dispose();
      renderer.dispose();
      rendererRef.current = null;
      renderRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
      gridLinesRef.current = [];
      markerRefs.current = [];
    };
  }, []);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer || !selected) return;

    const { position, nodeLongitude, intersections } = selected;
    moonRef.current.position.copy(position).multiplyScalar(RADIUS);
    for (const [marker, point] of [
      [ascendingRef.current, intersections.lunarNodes[0]],
      [descendingRef.current, intersections.lunarNodes[1]],
      ...equinoxesRef.current.map((marker, index) => [
        marker,
        intersections.equinoxes[index]
      ])
    ]) {
      marker.position.copy(point.position).multiplyScalar(RADIUS);
    }

    if (pathRef.current) {
      pathRef.current.parent.remove(pathRef.current);
      pathRef.current.geometry.dispose();
      pathRef.current.material.dispose();
    }
    const path = lineFromPoints(
      lunarPathPoints(nodeLongitude),
      FRAME_COLORS.white,
      viewDirectionRef.current
    );
    path.renderOrder = 1;
    pathRef.current = path;
    moonRef.current.parent.add(path);
    canvasRef.current.dataset.moonPosition = positionText(position);
    renderRef.current?.();
  }, [selected]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !selected) return;

    gridLinesRef.current.forEach((line) => {
      scene.remove(line);
      line.geometry.dispose();
      line.material.dispose();
    });
    const grid = createMoonGlobeGrid(frame, selected.nodeLongitude);
    gridRef.current = grid;
    const lines = [
      ...grid.meridians.map((points) =>
        lineFromPoints(
          points.map(({ x, y, z }) => ({
            x: x * RADIUS,
            y: y * RADIUS,
            z: z * RADIUS
          })),
          GRID_COLOR,
          viewDirectionRef.current,
          0.36,
          false
        )
      ),
      ...grid.parallels.map((points) =>
        lineFromPoints(
          points.map(({ x, y, z }) => ({
            x: x * RADIUS,
            y: y * RADIUS,
            z: z * RADIUS
          })),
          GRID_COLOR,
          viewDirectionRef.current,
          0.36
        )
      )
    ];
    lines.forEach((line) => {
      line.renderOrder = 1;
      scene.add(line);
    });
    gridLinesRef.current = lines;
    renderRef.current?.();
  }, [frame, selected]);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    for (const [name, line] of Object.entries(frameLinesRef.current)) {
      line.material.uniforms.uOpacity.value = name === frame ? 1 : 0.55;
    }
    if (pathRef.current)
      pathRef.current.material.uniforms.uOpacity.value =
        frame === "white" ? 1 : 0.55;
    renderRef.current?.();
  }, [frame, selected]);

  useEffect(() => {
    const camera = cameraRef.current;
    const canvas = canvasRef.current;
    if (!camera || !canvas) return;

    const inside = viewMode === "inside";
    if (viewModeRef.current !== viewMode) {
      camera.rotateY(Math.PI);
      camera.position
        .copy(viewDirectionRef.current)
        .multiplyScalar(inside ? 0 : OUTSIDE_DISTANCE);
      camera.fov = inside ? 72 : 42;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      viewModeRef.current = viewMode;
    }
    return bindGlobeDrag(canvas, camera, inside, () => {
      viewDirectionRef.current.copy(viewDirection(camera, viewMode));
      setViewRevision((revision) => revision + 1);
    });
  }, [viewMode]);

  useEffect(() => {
    const camera = cameraRef.current;
    const canvas = canvasRef.current;
    if (!camera || !canvas || !selected) return;

    const direction = viewDirectionRef.current;
    const lines = [
      ...Object.values(frameLinesRef.current),
      ...gridLinesRef.current,
      pathRef.current
    ].filter(Boolean);
    const fade =
      viewMode === "inside"
        ? { start: 0.62, end: 0.95 }
        : { start: -0.25, end: 0.65 };
    for (const line of lines) {
      const uniforms = line.material.uniforms;
      uniforms.uViewDirection.value.copy(direction);
      uniforms.uFadeStart.value = fade.start;
      uniforms.uFadeEnd.value = fade.end;
    }

    const visibleMarkers = [];
    const labels = [];
    camera.updateMatrixWorld();
    for (const { name, mesh } of markerRefs.current) {
      const facing = mesh.position.dot(direction) / RADIUS;
      const opacity = THREE.MathUtils.smoothstep(facing, fade.start, fade.end);
      mesh.material.opacity = opacity;
      mesh.visible = opacity > 0;
      if (!mesh.visible) continue;

      visibleMarkers.push(name);
      const point = mesh.position.clone().project(camera);
      if (
        Math.abs(point.x) <= 1 &&
        Math.abs(point.y) <= 1 &&
        Math.abs(point.z) <= 1
      ) {
        labels.push({
          name,
          opacity,
          x: (point.x + 1) * 50,
          y: (1 - point.y) * 50
        });
      }
    }
    setMarkerLabels(labels);
    for (const { sprite, direction: poleDirection } of poleLabelsRef.current) {
      sprite.visible = isMoonGlobePointVisible(poleDirection, direction);
    }

    canvas.dataset.viewMode = viewMode;
    canvas.dataset.viewDirection = positionText(direction);
    canvas.dataset.visibleMarkers = visibleMarkers.join(",");
    setViewCoordinate(
      projectMoonGlobePosition(direction, selected.nodeLongitude)[frame]
    );
    setGridLabels(
      viewMode === "inside" && gridRef.current
        ? projectGridLabels(
            gridRef.current,
            frame,
            selected.nodeLongitude,
            direction,
            camera
          )
        : []
    );
    renderRef.current?.();
  }, [frame, selected, viewMode, viewRevision]);

  if (!selected) return null;
  const coordinate = selected.coordinates[frame];
  const frameLabels = {
    ecliptic: "moonGlobeEcliptic",
    equatorial: "moonGlobeEquatorial",
    white: "moonGlobeWhite"
  };
  const viewModeLabels = {
    outside: "moonGlobeOutside",
    inside: "moonGlobeInside"
  };
  const formatCoordinate = i18n.translate("moonGlobeCoordinate", {
    longitude: coordinate.longitude.toFixed(2),
    latitude: coordinate.latitude.toFixed(2)
  });
  const intersectionItems = [
    ["vernal", selected.intersections.equinoxes[0]],
    ["autumnal", selected.intersections.equinoxes[1]],
    ["ascending", selected.intersections.lunarNodes[0]],
    ["descending", selected.intersections.lunarNodes[1]]
  ];
  const markerCoordinates = Object.fromEntries(
    intersectionItems.map(([name, point]) => [name, point.coordinates[frame]])
  );
  markerCoordinates.moon = coordinate;

  return (
    <figure className="moon-celestial-globe" aria-labelledby={captionId}>
      <figcaption id={captionId}>{i18n.translate("moonGlobeTitle")}</figcaption>
      <p>{i18n.translate("moonGlobeCaption")}</p>
      <ul className="moon-globe-legend">
        <li>
          <span
            className="moon-globe-key moon-globe-key-moon"
            aria-hidden="true"
          />
          {i18n.translate("moonGlobeMoonLegend")}
        </li>
        <li>
          <span
            className="moon-globe-key moon-globe-key-ecliptic"
            aria-hidden="true"
          />
          {i18n.translate(frameLabels.ecliptic)}
        </li>
        <li>
          <span
            className="moon-globe-key moon-globe-key-equatorial"
            aria-hidden="true"
          />
          {i18n.translate(frameLabels.equatorial)}
        </li>
        <li>
          <span
            className="moon-globe-key moon-globe-key-white"
            aria-hidden="true"
          />
          {i18n.translate(frameLabels.white)}
        </li>
        <li>{i18n.translate("moonGlobePoleLegend")}</li>
      </ul>
      <div className="moon-globe-controls">
        <label className="moon-globe-control">
          <span className="moon-globe-control-label">
            {i18n.translate("moonGlobeCalendar")}
          </span>
          <select
            value={selected.title}
            onChange={(event) => setCalendar(event.currentTarget.value)}
          >
            {moons.map(({ title }) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
          </select>
        </label>
        {!unavailable ? (
          <ChoiceRow
            id={`${captionId}-view`}
            label={i18n.translate("moonGlobeViewMode")}
            options={["outside", "inside"].map((mode) => [
              mode,
              i18n.translate(viewModeLabels[mode])
            ])}
            value={viewMode}
            onChange={setViewMode}
          />
        ) : null}
        <ChoiceRow
          id={`${captionId}-frame`}
          label={i18n.translate("moonGlobeCoordinateSystem")}
          options={FRAMES.map((name) => [
            name,
            i18n.translate(frameLabels[name])
          ])}
          value={frame}
          onChange={setFrame}
        />
      </div>
      {unavailable ? (
        <p role="status">{i18n.translate("moonGlobeUnavailable")}</p>
      ) : (
        <>
          <div className="moon-globe-stage">
            <canvas
              ref={canvasRef}
              className="moon-globe-canvas"
              role="img"
              aria-label={i18n.translate("moonGlobeCanvasLabel")}
              data-moon-position={positionText(selected.position)}
              data-view-mode={viewMode}
            />
            {gridLabels.map(({ text, x, y }, index) => (
              <span
                key={`${text}-${index}`}
                className="moon-globe-grid-label"
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                {text}
              </span>
            ))}
            {markerLabels.map(({ name, opacity, x, y }) => {
              const { longitude, latitude } = markerCoordinates[name];
              return (
                <span
                  key={name}
                  className="moon-globe-marker-label"
                  aria-hidden="true"
                  data-marker-label={name}
                  data-left={x > 50}
                  style={{ left: `${x}%`, top: `${y}%`, opacity }}
                >
                  {i18n.translate(MARKER_LABELS[name])}{" "}
                  {i18n.translate("moonGlobeCoordinate", {
                    longitude: longitude.toFixed(2),
                    latitude: latitude.toFixed(2)
                  })}
                </span>
              );
            })}
          </div>
          {viewMode === "inside" && viewCoordinate ? (
            <>
              <output className="moon-globe-view-readout" data-view-readout>
                {i18n.translate("moonGlobeViewDirection", {
                  longitude: viewCoordinate.longitude.toFixed(2),
                  latitude: viewCoordinate.latitude.toFixed(2)
                })}
              </output>
              <p className="moon-globe-inside-note">
                {i18n.translate("moonGlobeInsideNote")}
              </p>
            </>
          ) : null}
        </>
      )}
      {!unavailable ? (
        <ul className="moon-globe-intersections">
          {intersectionItems.map(([name, point]) => {
            const pointCoordinate = point.coordinates[frame];
            return (
              <li key={name}>
                <strong>{i18n.translate(MARKER_LABELS[name])}</strong>
                {i18n.translate("moonGlobeCoordinate", {
                  longitude: pointCoordinate.longitude.toFixed(2),
                  latitude: pointCoordinate.latitude.toFixed(2)
                })}
              </li>
            );
          })}
        </ul>
      ) : null}
      <output className="moon-globe-readout" data-coordinate-readout>
        {i18n.translate(frameLabels[frame])}: {formatCoordinate}
      </output>
    </figure>
  );
}
