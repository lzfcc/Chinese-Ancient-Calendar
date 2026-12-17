import { lazy, Suspense } from "react";
import { useI18n } from "../ui/i18n";

const DOT_SPACING = 16;
const Pile3DPreview = lazy(() => import("./Pile3DPreview.jsx"));

export function InteractivePile({ n, caption, ...props }) {
  const i18n = useI18n();
  return (
    <Suspense
      fallback={
        <figure className="pile-series-preview">
          <figcaption>
            {caption ?? i18n.translate("pilePreviewLayers", { layers: n })}
          </figcaption>
        </figure>
      }
    >
      <Pile3DPreview n={n} caption={caption} {...props} />
    </Suspense>
  );
}

function makeDots(layers, order) {
  const dots = [];
  if (order === 0) {
    for (let column = 0; column < layers; column++) {
      dots.push({
        x: (column - (layers - 1) / 2) * DOT_SPACING,
        y: 0
      });
    }
  } else {
    for (let row = 1; row <= layers; row++) {
      for (let column = 0; column < row; column++) {
        dots.push({
          x: (column - (row - 1) / 2) * DOT_SPACING,
          y: (row - 1) * DOT_SPACING * 0.8
        });
      }
    }
  }
  return dots;
}

function viewBox(points, radius) {
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  const left = Math.min(...xs) - radius - 4;
  const top = Math.min(...ys) - radius - 4;
  const right = Math.max(...xs) + radius + 4;
  const bottom = Math.max(...ys) + radius + 4;
  return `${left} ${top} ${right - left} ${bottom - top}`;
}

export function PilePreview({ n, order, kind }) {
  const i18n = useI18n();
  const layers = Number(n);
  const power = Number(order);
  if (!Number.isInteger(layers) || layers < 1 || layers > 8) return null;
  if (![0, 1, 2].includes(power)) return null;

  const diagramName =
    kind === "triangular" ? "triangularPileDiagram" : "squarePileDiagram";
  if (power === 2) {
    return (
      <InteractivePile
        n={layers}
        kind={kind}
        accessibleName={i18n.translate(diagramName)}
      />
    );
  }

  const items = makeDots(layers, power);
  const bounds = viewBox(items, 4);
  return (
    <figure className="pile-series-preview">
      <svg role="img" aria-label={i18n.translate(diagramName)} viewBox={bounds}>
        {items.map(({ x, y }, index) => (
          <circle
            className="pile-item pile-unit-dot"
            key={index}
            cx={x}
            cy={y}
            r="4"
          />
        ))}
      </svg>
      <figcaption>{i18n.translate("pilePreviewLayers", { layers })}</figcaption>
    </figure>
  );
}
