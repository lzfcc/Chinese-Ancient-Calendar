import { useEffect, useRef, useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { MeasureSols } from "calc/engine/equation.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";
import { formatPlotTick, plotTicks } from "./plotTicks";
import { placeCallout, ValueCallout } from "./PolynomialGraph";

const DEFAULT_VALUES = ["14.5", "7.94855", "21.5", "7.9541", "22.5", "7.9455"];

const toPoint = ([day, shadow]) => ({
  day,
  shadow,
  x: Number(day),
  y: Number(shadow)
});

// 圖只用於示意，坐標換成 number；完整精度的結果見數值框
const createChart = (plot, width) => {
  const observations = plot.observations.map(toPoint);
  const curve = plot.curve.map(toPoint);
  const extremum = toPoint(plot.extremum);
  const points = [...observations, ...curve, extremum];
  if (
    points.some(({ x, y }) => !Number.isFinite(x) || !Number.isFinite(y)) ||
    curve.length < 2
  )
    return null;

  const minX = Math.min(...observations.map(({ x }) => x));
  const maxX = Math.max(...observations.map(({ x }) => x));
  const lowY = Math.min(...points.map(({ y }) => y));
  const highY = Math.max(...points.map(({ y }) => y));
  if (!(maxX > minX)) return null;
  const spanY = highY - lowY || Math.abs(highY) || 1;
  const minY = lowY - spanY * 0.12;
  const maxY = highY + spanY * 0.12;

  const height = Math.max(300, Math.min(400, width * 0.55));
  const top = 30;
  // 橫軸下留出日數數值框的位置
  const bottom = height - 78;
  const yTicks = plotTicks(minY, maxY, 5).filter((v) => v >= minY && v <= maxY);
  const left = Math.max(
    46,
    ...yTicks.map((v) => formatPlotTick(v).length * 8 + 18)
  );
  const right = width - 40;
  const inset = (right - left) * 0.06;
  const x = (v) =>
    left + inset + ((v - minX) / (maxX - minX)) * (right - left - 2 * inset);
  const y = (v) => bottom - ((v - minY) / (maxY - minY)) * (bottom - top);
  const xTicks = plotTicks(
    minX,
    maxX,
    Math.max(2, Math.floor((right - left) / 62))
  ).filter((v) => v >= minX && v <= maxX);

  return {
    width,
    height,
    top,
    bottom,
    left,
    right,
    xTicks: xTicks.map((value) => ({ value, at: x(value) })),
    yTicks: yTicks.map((value) => ({ value, at: y(value) })),
    domain: [x(minX), x(maxX)],
    path: curve
      .map(
        (point, index) =>
          `${index ? "L" : "M"}${x(point.x).toFixed(2)},${y(point.y).toFixed(2)}`
      )
      .join(" "),
    observations: observations.map((point) => ({
      ...point,
      cx: x(point.x),
      cy: y(point.y)
    })),
    extremum: { ...extremum, cx: x(extremum.x), cy: y(extremum.y) }
  };
};

function MeasureSolsGraph({ plot, value }) {
  const i18n = useI18n();
  const figure = useRef(null);
  const [width, setWidth] = useState(640);
  useEffect(() => {
    if (!figure.current) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setWidth(entry.contentRect.width);
    });
    observer.observe(figure.current);
    return () => observer.disconnect();
  }, []);
  const chart = createChart(plot, width);
  if (!chart)
    return (
      <ValueCallout
        value={value}
        prefix=""
        copyLabel={i18n.translate("copyExtremum")}
      />
    );

  const { height, top, bottom, left, right, extremum } = chart;
  // Print 形如「f (≈ 日數) ≈ 影長」；日數、影長能寫盡時用「=」
  const match = /^f \((≈ )?(.+?)\) ([=≈]) (.+)$/.exec(value);
  const day = {
    prefix: `${i18n.translate("measureSolsDayAxis")} ${match?.[1] ? "≈" : "="} `,
    value: match ? match[2] : extremum.day
  };
  const shadow = {
    prefix: `${i18n.translate("measureSolsShadowAxis")} ${match ? match[3] : "≈"} `,
    value: match ? match[4] : extremum.shadow
  };
  const frame = { top, bottom, left, width, height };
  const dayCallout = placeCallout({
    ...frame,
    x: extremum.cx,
    y: bottom,
    text: day.prefix + day.value,
    below: true
  });
  const shadowCallout = placeCallout({
    ...frame,
    x: extremum.cx,
    y: extremum.cy,
    text: shadow.prefix + shadow.value
  });
  return (
    <figure className="equation-curve-figure" ref={figure}>
      <svg
        className="equation-curve measurement-curve"
        role="img"
        aria-label={i18n.translate("measureSolsGraph")}
        viewBox={`0 0 ${width} ${height}`}
        focusable="false"
      >
        <rect
          className="equation-domain"
          x={chart.domain[0]}
          y={top}
          width={chart.domain[1] - chart.domain[0]}
          height={bottom - top}
        />
        {chart.yTicks.map(({ value: tick, at }) => (
          <g key={tick}>
            <line
              className="equation-grid"
              x1={left}
              x2={right}
              y1={at}
              y2={at}
            />
            <path className="equation-axis" d={`M${left - 3} ${at}h6`} />
            <text
              className="equation-y-tick"
              x={left - 9}
              y={at + 4}
              textAnchor="end"
            >
              {formatPlotTick(tick)}
            </text>
          </g>
        ))}
        {chart.xTicks.map(({ value: tick, at }) => (
          <g key={tick}>
            <line
              className="equation-grid"
              x1={at}
              x2={at}
              y1={top}
              y2={bottom}
            />
            <path className="equation-axis" d={`M${at} ${bottom - 3}v6`} />
            <text className="equation-x-tick" x={at} y={bottom + 19}>
              {formatPlotTick(tick)}
            </text>
          </g>
        ))}
        {chart.domain.map((at) => (
          <line
            key={at}
            className="equation-endpoint"
            x1={at}
            x2={at}
            y1={top}
            y2={bottom}
          />
        ))}
        <path
          className="equation-axis"
          d={`M${left} ${bottom}H${right + 14}m-6 -4l6 4-6 4`}
        />
        <path
          className="equation-axis"
          d={`M${left} ${bottom}V${top - 12}m-4 6l4-6 4 6`}
        />
        <text className="measurement-axis-label" x={left} y={top - 18}>
          {i18n.translate("measureSolsShadowAxis")}
        </text>
        <text className="measurement-axis-label" x={right + 14} y={bottom + 19}>
          {i18n.translate("measureSolsDayAxis")}
        </text>
        <path className="measurement-curve-path" d={chart.path} />
        <path
          className="measurement-extremum-guide"
          d={`M${extremum.cx} ${extremum.cy}V${bottom}`}
        />
        {chart.observations.map(({ day, shadow, cx, cy }, index) => (
          <circle
            className="measurement-observation"
            key={`${day}-${index}`}
            cx={cx}
            cy={cy}
            r="4.5"
          >
            <title>
              {i18n.translate("plotObservation", {
                row: index + 1,
                day,
                shadow
              })}
            </title>
          </circle>
        ))}
        <path className="equation-leader" d={dayCallout.leader} />
        <path className="equation-leader" d={shadowCallout.leader} />
        <circle
          className="equation-root-marker"
          cx={extremum.cx}
          cy={bottom}
          r="4.5"
        />
        <circle
          className="measurement-extremum"
          cx={extremum.cx}
          cy={extremum.cy}
          r="5"
        >
          <title>
            {i18n.translate("plotExtremum", {
              day: extremum.day,
              shadow: extremum.shadow
            })}
          </title>
        </circle>
      </svg>
      <ValueCallout
        key={`day-${day.value}`}
        value={day.value}
        prefix={day.prefix}
        copyLabel={i18n.translate("copyDay")}
        style={dayCallout.style}
      />
      <ValueCallout
        key={`shadow-${shadow.value}`}
        value={shadow.value}
        prefix={shadow.prefix}
        copyLabel={i18n.translate("copyShadow")}
        style={shadowCallout.style}
      />
    </figure>
  );
}

export default function MeasureSolsTool() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [values, setValues] = useState(DEFAULT_VALUES);
  const [plot, setPlot] = useState(null);
  const labels = [1, 2, 3].map((row) => [
    i18n.translate("observationDay", { row }),
    i18n.translate("observationShadow", { row })
  ]);

  const handle = () =>
    run(() => {
      const fieldLabels = labels.flat();
      const texts = values.map((value, index) => {
        const text = value.trim();
        check.number(text, fieldLabels[index]);
        return text;
      });
      // 三次測影，每組「日數、影長」
      const observations = [0, 2, 4].map((i) => [texts[i], texts[i + 1]]);
      const result = MeasureSols(observations);
      setPlot(result.plot);
      return result.Print;
    });

  const renderField = (index, label) => (
    <span className="measurement-field">
      <Field
        label={label}
        className="width3"
        value={values[index]}
        onChange={(event) => {
          const value = event.currentTarget.value;
          setPlot(null);
          setValues((previous) =>
            previous.map((entry, position) =>
              position === index ? value : entry
            )
          );
        }}
      />
    </span>
  );

  return (
    <div>
      <ToolHeading
        title={i18n.translate("measureSolsTitle")}
        help="measureSols"
      />
      <h4>{i18n.translate("measureSolsSubtitle")}</h4>
      <fieldset className="year-select numeric-input-group">
        <legend>{i18n.translate("shadowObservations")}</legend>
        {labels.map(([day, shadow], row) => (
          <div key={day}>
            {renderField(row * 2, day)} {renderField(row * 2 + 1, shadow)}
          </div>
        ))}
      </fieldset>
      <button onClick={handle} className="button4-6">
        {i18n.translate("measureSolsButton")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionMeasureSols" />
      <Status error={error} />
      {output && plot ? <MeasureSolsGraph plot={plot} value={output} /> : null}
    </div>
  );
}
