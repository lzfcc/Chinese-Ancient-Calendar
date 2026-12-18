import { useEffect, useRef, useState } from "react";
import { useI18n } from "../ui/i18n";
import { formatPlotTick as label, plotTicks as ticks } from "./plotTicks";

export function ValueCallout({ value, prefix = "x ≈ ", copyLabel, style }) {
  const i18n = useI18n();
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 3000);
    return () => clearTimeout(timer);
  }, [message]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setMessage(i18n.translate("rootCopied"));
    } catch {
      setMessage(i18n.translate("copyRootFailed"));
    }
  }
  return (
    <div className="equation-value" style={style}>
      {prefix ? <span>{prefix}</span> : null}
      <output className="ans">{value}</output>
      <button
        type="button"
        onClick={copy}
        aria-label={copyLabel ?? i18n.translate("copyRoot")}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 20 20"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <rect x="7" y="7" width="11" height="11" rx="2" />
          <path d="M4 13H3a1 1 0 0 1-1-1V4a2 2 0 0 1 2-2h8a1 1 0 0 1 1 1v1" />
        </svg>
      </button>
      {message && (
        <span role="status" className="equation-copy-status">
          {message}
        </span>
      )}
    </div>
  );
}

/**
 * 數值框放在點的上方或下方（點在下半時放上方），左右避開邊界，引線從點連到框。
 */
export function placeCallout({
  x,
  y,
  top,
  bottom,
  left,
  width,
  height,
  text,
  below = false
}) {
  const above = !below && y > (top + bottom) / 2;
  const direction = above ? -1 : 1;
  const boxWidth = Math.min(width - left - 12, 88 + text.length * 8.5);
  const boxLeft = Math.max(
    left + 4,
    Math.min(width - boxWidth - 6, x < width / 2 ? x + 18 : x - boxWidth - 18)
  );
  const anchor = Math.min(boxLeft + boxWidth - 12, Math.max(boxLeft + 12, x));
  return {
    leader: `M${x} ${y}L${anchor} ${y + direction * 28}`,
    style: {
      left: boxLeft,
      width: boxWidth,
      ...(above ? { bottom: height - y + 28 } : { top: y + 28 })
    }
  };
}

export function PolynomialGraph({ curve, root }) {
  const i18n = useI18n();
  const figure = useRef(null);
  const [width, setWidth] = useState(800);
  const visible = Boolean(curve);
  useEffect(() => {
    if (!visible) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setWidth(entry.contentRect.width);
    });
    observer.observe(figure.current);
    return () => observer.disconnect();
  }, [visible]);
  if (!curve) return root !== null ? <ValueCallout value={root} /> : null;

  const { minX, maxX, minY, maxY, samples, endpoints } = curve;
  const height = Math.max(260, Math.min(360, width * 0.5));
  const top = 26;
  const bottom = height - 32;
  const yTicks = ticks(minY, maxY, 6);
  const left = Math.max(38, ...yTicks.map((v) => label(v).length * 8 + 14));
  const right = width - 24;
  const inset = (right - left) * 0.09;
  const x = (v) =>
    left + inset + ((v - minX) / (maxX - minX)) * (right - left - 2 * inset);
  // Scale before subtracting: two finite values can span more than Number.MAX_VALUE.
  const scale = Math.max(Math.abs(minY), Math.abs(maxY));
  const y = (v) =>
    bottom -
    16 -
    ((v / scale - minY / scale) / (maxY / scale - minY / scale)) *
      (bottom - top - 32);
  const zero = y(0);
  const hasYAxis = minX <= 0 && maxX >= 0;
  const axis = hasYAxis ? x(0) : left;
  const compactEndpoints = endpoints.map(label);
  const endpointLabels =
    new Set(compactEndpoints).size === endpoints.length
      ? compactEndpoints
      : endpoints.map(String);
  const xTicks = ticks(
    minX,
    maxX,
    Math.max(2, Math.floor((right - left) / 62))
  ).filter(
    (v, i, values) =>
      endpoints.every(
        (edge, index) =>
          Math.abs(x(v) - x(edge)) >
            12 + 4 * (label(v).length + endpointLabels[index].length) &&
          label(v) !== compactEndpoints[index]
      ) &&
      (i === 0 || label(v) !== label(values[i - 1]))
  );
  const path = samples
    .map((point, i) =>
      point
        ? `${samples[i - 1] ? "L" : "M"}${x(point.x).toFixed(2)},${y(point.y).toFixed(2)}`
        : ""
    )
    .join(" ");
  const rootX =
    root === null ? null : x(Math.max(minX, Math.min(maxX, Number(root))));
  const callout =
    root === null
      ? null
      : placeCallout({
          x: rootX,
          y: zero,
          top,
          bottom,
          left,
          width,
          height,
          text: root
        });
  return (
    <figure className="equation-curve-figure" ref={figure}>
      <svg
        className="equation-curve"
        role="img"
        aria-label={i18n.translate("polynomialGraph")}
        viewBox={`0 0 ${width} ${height}`}
      >
        <rect
          className="equation-domain"
          x={x(endpoints[0])}
          y={top}
          width={x(endpoints.at(-1)) - x(endpoints[0])}
          height={bottom - top}
        />
        {yTicks.map((v) => (
          <g key={v}>
            <line
              className="equation-grid"
              x1={left}
              x2={right}
              y1={y(v)}
              y2={y(v)}
            />
            <path className="equation-axis" d={`M${axis - 3} ${y(v)}h6`} />
            <text
              className="equation-y-tick"
              x={left - 9}
              y={y(v) + 4}
              textAnchor="end"
            >
              {label(v)}
            </text>
          </g>
        ))}
        {xTicks.map((v) => (
          <g key={v}>
            <line
              className="equation-grid"
              x1={x(v)}
              x2={x(v)}
              y1={top}
              y2={bottom}
            />
            <path className="equation-axis" d={`M${x(v)} ${zero - 4}v8`} />
            <text className="equation-x-tick" x={x(v)} y={bottom + 19}>
              {label(v)}
            </text>
          </g>
        ))}
        <path
          className="equation-axis equation-zero-line"
          d={`M${left} ${zero}H${right}m-6 -4l6 4-6 4`}
        />
        <text x={right + 11} y={zero + 4} className="equation-axis-name">
          x
        </text>
        {hasYAxis && (
          <path
            className="equation-axis equation-y-axis"
            d={`M${axis} ${bottom}V${top}m-4 6l4-6 4 6`}
          />
        )}
        <text x={axis} y={top - 9} className="equation-axis-name">
          y
        </text>
        {endpoints.map((v, index) => (
          <g key={v}>
            <title>{String(v)}</title>
            <line
              className="equation-endpoint"
              x1={x(v)}
              x2={x(v)}
              y1={top}
              y2={bottom}
            />
            <circle cx={x(v)} cy={zero} r="3.5" fill="var(--letteryellow)" />
            <text
              className="equation-endpoint-label"
              x={Math.min(x(v), width - 4 * endpointLabels[index].length - 2)}
              y={bottom + 19}
            >
              {endpointLabels[index]}
            </text>
          </g>
        ))}
        <path className="equation-curve-path" d={path} />
        {rootX !== null && (
          <>
            <path className="equation-leader" d={callout.leader} />
            <circle
              className="equation-root-marker"
              cx={rootX}
              cy={zero}
              r="5"
            />
          </>
        )}
      </svg>
      {callout && (
        <ValueCallout key={root} value={root} style={callout.style} />
      )}
    </figure>
  );
}
