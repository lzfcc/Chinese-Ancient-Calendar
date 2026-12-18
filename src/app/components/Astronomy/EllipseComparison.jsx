import { useId, useMemo, useRef, useState } from "react";
import { bindCorrEllipse } from "calc/engine/astronomy.js";
import { useI18n } from "../ui/i18n";
import { ResultTable } from "../ui/tables";

const TURN = 360;
const DEFAULT_ECCENTRICITY = 0.0179208;
const MAX_ECCENTRICITY = 0.1;
const SERIES = ["kepler", "ellipse", "epicycle"];
const TICKS = [0, 90, 180, 270, TURN];
const TOP = 23;
const BOTTOM = 132;
const x = (angle) => 46 + angle;
const clampAngle = (angle) => Math.min(TURN, Math.max(0, angle));
const arcseconds = (value) =>
  value > 0 && value < 0.01 ? value.toPrecision(2) : value.toFixed(2);

function sampleComparison(eccentricity) {
  const samples = Array.from({ length: TURN + 1 }, (_, angle) => {
    const rows = bindCorrEllipse(angle, eccentricity);
    // With explicit eccentricity the first row holds the common Newton reference.
    const reference = Number(rows[0].data[1]);
    const ellipse = rows.find(({ title }) => title === "借角求角")?.data[0];
    const epicycle = rows.find(({ title }) => title === "本輪均輪")?.data[0];
    return [reference, ellipse, epicycle];
  });
  if (!samples.every((values) => values.every(Number.isFinite))) return null;

  const errors = samples.map(([reference, ...models]) => [
    0,
    ...models.map((value) => Math.abs(value - reference) * 3600)
  ]);
  const peaks = SERIES.map((_, series) =>
    errors.reduce(
      (peak, sample, angle) =>
        sample[series] > errors[peak][series] ? angle : peak,
      0
    )
  );
  const ceiling = Math.max(
    0.02,
    ...peaks.map((angle, series) => errors[angle][series] * 1.1)
  );
  const y = (error) => BOTTOM - (error / ceiling) * (BOTTOM - TOP);
  const paths = SERIES.map((_, series) =>
    errors
      .map((sample, angle) => `${x(angle)},${y(sample[series]).toFixed(2)}`)
      .join(" ")
  );
  return { samples, errors, peaks, ceiling, y, paths };
}

export default function EllipseComparison({ initialAngle, eccentricity }) {
  const i18n = useI18n();
  const caption = useId();
  const plot = useRef(null);
  const slider = useRef(null);
  const dragOffset = useRef(0);
  const [angle, setAngle] = useState(() =>
    Math.round(((initialAngle % TURN) + TURN) % TURN)
  );
  const useDefault = eccentricity === 0;
  const shared = useDefault ? DEFAULT_ECCENTRICITY : eccentricity;
  const supported = shared > 0 && shared <= MAX_ECCENTRICITY;
  const data = useMemo(
    () => (supported ? sampleComparison(shared) : null),
    [shared, supported]
  );
  if (!supported)
    return (
      <p className="note">
        {i18n.translate("ellipseCompareRange", { max: MAX_ECCENTRICITY })}
      </p>
    );
  if (!data)
    return (
      <p className="note">{i18n.translate("ellipseCompareUnavailable")}</p>
    );

  const { samples, errors, peaks, ceiling, y, paths } = data;
  const titles = [
    i18n.translate("ellipseCompareKepler"),
    i18n.translate("ellipseCompareEllipse"),
    i18n.translate("ellipseCompareEpicycle")
  ];

  function pointerAngle(event) {
    const { left, width } = plot.current.getBoundingClientRect();
    return ((event.clientX - left) / width) * TURN;
  }

  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0) return;
    slider.current.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    const targetAngle = pointerAngle(event);
    dragOffset.current =
      event.currentTarget === slider.current ? targetAngle - angle : 0;
    if (event.currentTarget === plot.current)
      setAngle(clampAngle(Math.round(targetAngle)));
  }

  function drag(event) {
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      setAngle(
        clampAngle(Math.round(pointerAngle(event) - dragOffset.current))
      );
  }

  function moveWithKey(event) {
    switch (event.key) {
      case "Home":
        setAngle(0);
        break;
      case "End":
        setAngle(TURN);
        break;
      case "ArrowLeft":
      case "ArrowDown":
        setAngle((value) => clampAngle(value - 1));
        break;
      case "ArrowRight":
      case "ArrowUp":
        setAngle((value) => clampAngle(value + 1));
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  return (
    <figure className="ellipse-comparison" aria-labelledby={caption}>
      <figcaption id={caption}>
        {i18n.translate("ellipseCompareTitle")}
      </figcaption>
      <p>
        {i18n.translate(
          useDefault ? "ellipseCompareDefault" : "ellipseCompareShared",
          { eccentricity: shared }
        )}
      </p>
      <p>{i18n.translate("ellipseCompareHint")}</p>
      <svg
        viewBox="0 0 424 156"
        role="group"
        aria-label={i18n.translate("ellipseCompareGraph")}
      >
        <text x="0" y="13">
          {i18n.translate("ellipseCompareError")} (″)
        </text>
        {[0, ceiling / 2, ceiling].map((value) => (
          <g key={value}>
            <line
              className="ellipse-comparison-grid"
              x1={x(0)}
              x2={x(TURN)}
              y1={y(value)}
              y2={y(value)}
            />
            <text x={x(0) - 5} y={y(value) + 4} textAnchor="end">
              {Number(value.toPrecision(2))}
            </text>
          </g>
        ))}
        {TICKS.map((tick) => (
          <g key={tick}>
            <line
              className="ellipse-comparison-grid"
              x1={x(tick)}
              x2={x(tick)}
              y1={TOP}
              y2={BOTTOM}
            />
            <text x={x(tick)} y={BOTTOM + 17} textAnchor="middle">
              {tick}°
            </text>
          </g>
        ))}
        {SERIES.map((series, index) => (
          <g key={series} className={`ellipse-comparison-${series}`}>
            <polyline points={paths[index]} />
            <circle cx={x(angle)} cy={y(errors[angle][index])} r="3" />
          </g>
        ))}
        <rect
          ref={plot}
          className="ellipse-comparison-plot"
          x={x(0)}
          y={TOP}
          width={TURN}
          height={BOTTOM + 17 - TOP}
          onPointerDown={startDrag}
          onPointerMove={drag}
        />
        <g
          ref={slider}
          className="ellipse-comparison-cursor"
          role="slider"
          tabIndex={0}
          aria-label={i18n.translate("ellipseCompareAngle")}
          aria-valuemin={0}
          aria-valuemax={TURN}
          aria-valuenow={angle}
          aria-valuetext={`${angle}°`}
          onPointerDown={startDrag}
          onPointerMove={drag}
          onKeyDown={moveWithKey}
        >
          <line
            className="ellipse-comparison-cursor-line"
            x1={x(angle)}
            x2={x(angle)}
            y1={TOP}
            y2={BOTTOM}
          />
          <line
            className="ellipse-comparison-cursor-hit"
            x1={x(angle)}
            x2={x(angle)}
            y1={TOP}
            y2={BOTTOM}
          />
        </g>
      </svg>
      <p className="ellipse-comparison-readout" aria-hidden="true">
        {i18n.translate("ellipseCompareAngle")} {angle}°
      </p>
      <ResultTable
        titleAs="th"
        headers={[
          "",
          i18n.translate("ellipseEquation"),
          i18n.translate("ellipseCompareError"),
          i18n.translate("ellipseComparePeak")
        ]}
        rows={SERIES.map((series, index) => ({
          title: (
            <span className={`ellipse-comparison-${series}`}>
              {titles[index]}
            </span>
          ),
          data: [
            `${samples[angle][index].toFixed(6)}°`,
            `${arcseconds(errors[angle][index])}″`,
            index === 0
              ? "—"
              : `${arcseconds(errors[peaks[index]][index])}″ (${peaks[index]}°)`
          ]
        }))}
      />
    </figure>
  );
}
