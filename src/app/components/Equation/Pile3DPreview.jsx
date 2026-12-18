import { useEffect, useId, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { useI18n } from "../ui/i18n";
import { createPileLayers } from "./pileGeometry.js";

const FACE_COLORS = [
  "#bd8428",
  "#a56c1d",
  "#f0ca69",
  "#92601c",
  "#d9a83e",
  "#b47b25"
];

export default function Pile3DPreview({
  n,
  kind,
  width,
  length,
  accessibleName,
  caption
}) {
  const i18n = useI18n();
  const captionId = useId();
  const canvasRef = useRef(null);
  const [unavailable, setUnavailable] = useState(false);
  const layers = useMemo(
    () => createPileLayers(n, kind, width, length),
    [n, kind, width, length]
  );
  const counts = layers.map(({ cubes }) => cubes.length).join(", ");
  const description =
    caption ??
    i18n.translate("pilePreviewLayerCounts", {
      layers: n,
      counts
    });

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
    scene.add(new THREE.HemisphereLight(0xffffff, 0x80602b, 2));
    const light = new THREE.DirectionalLight(0xffffff, 2.2);
    light.position.set(6, 10, 8);
    scene.add(light);

    const cubes = layers.flatMap((layer) => layer.cubes);
    const centerY = (n - 1) / 2;
    const radius = Math.max(
      ...cubes.map(({ x, y, z }) =>
        Math.hypot(
          Math.abs(x) + 0.5,
          Math.abs(y - centerY) + 0.5,
          Math.abs(z) + 0.5
        )
      )
    );
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(1.5, 1.3, 1.7).setLength(radius * 3);
    camera.position.y += centerY;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, centerY, 0);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = false;

    const geometry = new THREE.BoxGeometry(0.94, 0.94, 0.94);
    const materials = FACE_COLORS.map(
      (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.72 })
    );
    const mesh = new THREE.InstancedMesh(geometry, materials, cubes.length);
    const matrix = new THREE.Matrix4();
    cubes.forEach(({ x, y, z }, index) =>
      mesh.setMatrixAt(index, matrix.makeTranslation(x, y, z))
    );
    scene.add(mesh);

    const render = () => renderer.render(scene, camera);
    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (width <= 0 || height <= 0) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      render();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    controls.update();
    controls.addEventListener("change", render);
    resize();

    return () => {
      observer.disconnect();
      controls.removeEventListener("change", render);
      controls.dispose();
      mesh.dispose();
      geometry.dispose();
      materials.forEach((material) => material.dispose());
      renderer.dispose();
    };
  }, [layers, n]);

  return (
    <figure
      className={
        kind === "rectangular" ? "pile-preview" : "pile-series-preview"
      }
    >
      {unavailable ? (
        <div className="pile-3d-fallback">
          <p role="status">{i18n.translate("pile3dUnavailable")}</p>
        </div>
      ) : (
        <canvas
          className="pile-3d-canvas"
          ref={canvasRef}
          role="img"
          aria-label={accessibleName}
          aria-describedby={captionId}
        />
      )}
      <figcaption id={captionId}>{description}</figcaption>
    </figure>
  );
}
