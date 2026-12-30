// @ts-check
// 本倉庫 src/Cal/astronomy/bind.mjs 的 bindMansAccumModernList（MPL-2.0，見 LICENSE）。
// 現代宿距星的宿積度表：按角宿起算，分四方各七宿列出今度與古度。
import { mansModern } from "../modern/mans.js";

const DIRECTIONS = ["東青龍", "北玄武", "西白虎", "南朱雀"];
const ORDINALS = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳㉑㉒㉓㉔㉕㉖㉗㉘";
const MANSIONS_PER_DIRECTION = 7;
/** 今度（周天 360）換古度（周天 365.25）：古度 = 今度 ÷ 此值 */
const MODERN_PER_ANCIENT_DEGREE = 360 / 365.25;

/**
 * 以角宿距星爲 0 度，按度數排序。
 * @param {Record<string, number>} accumList 各宿距星的今度
 * @returns {[string, number][]}
 */
function sortFromJiao(accumList) {
  const jiao = accumList["角"];
  return Object.entries(accumList)
    .map(
      ([name, degree]) =>
        /** @type {[string, number]} */ ([name, (degree - jiao + 360) % 360])
    )
    .sort((a, b) => a[1] - b[1]);
}

/**
 * 一方七宿：前七格爲各宿積度與宿度，第九格爲該方合計（第八格留空，同舊表）。
 * @param {[string, number][]} sorted
 * @param {number[]} widths 各宿宿度（今度）
 * @param {number} direction 0–3
 * @param {boolean} ancient 是否換算爲古度
 */
function directionRow(sorted, widths, direction, ancient) {
  const first = direction * MANSIONS_PER_DIRECTION;
  const end = first + MANSIONS_PER_DIRECTION;
  let sum = 0;
  for (let k = first; k < end; k++) {
    sum += ancient ? widths[k] / MODERN_PER_ANCIENT_DEGREE : widths[k];
  }
  const row = [];
  for (let k = first; k < end; k++) {
    const [name, degree] = sorted[k];
    row.push(
      ancient
        ? `${name} ${(degree / MODERN_PER_ANCIENT_DEGREE).toFixed(4)}\u3000\n${ORDINALS[k]} ${(widths[k] / MODERN_PER_ANCIENT_DEGREE).toFixed(5)}`
        : `${name} ${degree.toFixed(5)}\u3000\n${ORDINALS[k]} ${widths[k]}`
    );
  }
  row[8] = DIRECTIONS[direction] + sum.toFixed(3);
  return row;
}

/** @param {Record<string, number>} accumList */
function accumTable(accumList) {
  const sorted = sortFromJiao(accumList);
  const last = sorted.length - 1;
  const widths = sorted.map(
    ([, degree], k) =>
      +((k < last ? sorted[k + 1][1] : 360) - degree).toFixed(6)
  );
  const directions = DIRECTIONS.map((_, i) => i);
  return [
    ...directions.map((i) => directionRow(sorted, widths, i, false)),
    ["下爲古度"],
    ...directions.map((i) => directionRow(sorted, widths, i, true))
  ];
}

/**
 * 現代宿積度表（黃道、赤道、極黃、九道）及冬至日躔宿度。
 * @param {import("../modern/mans.js").MansSystem} Name 宿系
 * @param {number|string} Jd 儒略日
 */
export const bindMansAccumModernList = (Name, Jd) => {
  const result = mansModern(parseFloat(/** @type {string} */ (Jd)), Name);
  return {
    EclpAccumPrint: accumTable(result.EclpAccumList),
    EquaAccumPrint: accumTable(result.EquaAccumList),
    CecAccumPrint: accumTable(result.CecAccumList),
    CwhAccumPrint: accumTable(result.CwhAccumList),
    SolsEclpPrint: result.SolsEclpMans,
    SolsEquaPrint: result.SolsEquaMans,
    SolsCecPrint: result.SolsCecMans,
    SolsCwhPrint: result.SolsCwhMans
  };
};
