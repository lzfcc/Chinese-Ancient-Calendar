// 把任意计算结果编码成可无损存为 JSON 的结构。
// 普通 JSON.stringify 会丢失 NaN、±Infinity、-0、undefined、数组空位，并把类实例（Decimal、Fraction）变成普通对象，
// 这些都会掩盖新旧实现之间的差异，所以这里显式打标签。
const TAG = "$golden";

/** @param {unknown} value */
export function encode(value, ancestors = new Set()) {
  if (value === undefined) return { [TAG]: "undefined" };
  if (typeof value === "number") {
    if (Number.isNaN(value)) return { [TAG]: "NaN" };
    if (value === Infinity) return { [TAG]: "Infinity" };
    if (value === -Infinity) return { [TAG]: "-Infinity" };
    if (Object.is(value, -0)) return { [TAG]: "-0" };
    return value;
  }
  if (typeof value === "bigint")
    return { [TAG]: "bigint", value: String(value) };
  if (typeof value === "function")
    return { [TAG]: "function", name: value.name };
  if (typeof value === "symbol")
    return { [TAG]: "symbol", value: String(value) };
  if (value === null || typeof value !== "object") return value;

  if (ancestors.has(value)) throw new Error("golden: cyclic reference");
  ancestors.add(value);
  try {
    if (Array.isArray(value)) {
      const out = [];
      for (let i = 0; i < value.length; i++) {
        out.push(i in value ? encode(value[i], ancestors) : { [TAG]: "hole" });
      }
      return out;
    }
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) {
      const name = proto?.constructor?.name ?? "Object";
      if (value instanceof Map) {
        return {
          [TAG]: "Map",
          entries: encode([...value.entries()], ancestors)
        };
      }
      if (value instanceof Set)
        return { [TAG]: "Set", values: encode([...value], ancestors) };
      if (value instanceof Date)
        return { [TAG]: "Date", value: value.toISOString() };
      return {
        [TAG]: name,
        string: String(value),
        fields: encode({ ...value }, ancestors)
      };
    }
    const out = {};
    for (const key of Object.keys(value))
      out[key] = encode(value[key], ancestors);
    return out;
  } finally {
    ancestors.delete(value);
  }
}

/**
 * 找出两个已编码结构的第一处差异，返回可读的路径与两侧的值；相同时返回 null。
 * @returns {{ path: string, expected: unknown, actual: unknown } | null}
 */
export function firstDiff(expected, actual, path = "$") {
  if (Object.is(expected, actual)) return null;
  const bothObjects =
    expected !== null &&
    actual !== null &&
    typeof expected === "object" &&
    typeof actual === "object";
  if (!bothObjects || Array.isArray(expected) !== Array.isArray(actual)) {
    return { path, expected, actual };
  }
  if (Array.isArray(expected) && expected.length !== actual.length) {
    for (let i = 0; i < Math.min(expected.length, actual.length); i++) {
      const d = firstDiff(expected[i], actual[i], `${path}[${i}]`);
      if (d) return d;
    }
    return {
      path: `${path}.length`,
      expected: expected.length,
      actual: actual.length
    };
  }
  const keys = [...new Set([...Object.keys(expected), ...Object.keys(actual)])];
  for (const key of keys) {
    const sub = Array.isArray(expected) ? `${path}[${key}]` : `${path}.${key}`;
    if (!(key in expected))
      return { path: sub, expected: "(missing)", actual: actual[key] };
    if (!(key in actual))
      return { path: sub, expected: expected[key], actual: "(missing)" };
    const d = firstDiff(expected[key], actual[key], sub);
    if (d) return d;
  }
  // 键相同但顺序不同（会影响界面按 Object.entries 渲染的顺序）
  if (Object.keys(expected).join("\0") !== Object.keys(actual).join("\0")) {
    return {
      path: `${path} (key order)`,
      expected: Object.keys(expected),
      actual: Object.keys(actual)
    };
  }
  return null;
}
