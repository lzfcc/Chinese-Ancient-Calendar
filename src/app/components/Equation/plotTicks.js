export const formatPlotTick = (value) =>
  String(value).length <= 8 ? String(value) : value.toExponential(2);

export function plotTicks(min, max, count) {
  const interval = (max - min) / count;
  if (!Number.isFinite(interval) || interval <= 0) return [];
  const unit = 10 ** Math.floor(Math.log10(interval));
  const step = [1, 2, 5, 10]
    .map((factor) => factor * unit)
    .find((size) => size >= interval);
  if (!step) return [];
  const first = Math.ceil(min / step);
  return Array.from({ length: count + 1 }, (_, i) =>
    Number(((first + i) * step).toPrecision(14))
  ).filter(
    (value, i, values) =>
      value >= min && value <= max && values.indexOf(value) === i
  );
}
