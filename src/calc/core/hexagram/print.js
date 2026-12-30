// @ts-check
/**
 * 來源：本倉庫 src/Cal/hexagram/{print,sub}.mjs（MPL-2.0，見 LICENSE）。
 * 僅移植三個筮法入口用到的二分法，保留取亂數順序及表格格式。
 */
import { HexoList64, HexoList8 } from "../../../Cal/parameter/hexa.mjs";

const STALKS_PER_GROUP = 4;
const HANGING_STALK = 1;
const LINE_LABELS = "初二三四五六";

/**
 * @param {number} all 實用蓍草總數
 * @param {number} rounds 變數
 */
function drawLine(all, rounds) {
  for (let k = 0; k < rounds; k++) {
    const split = Math.floor(Math.random() * (all + 1));
    const hangLeft = Math.floor(Math.random() * 2) === 1;
    let left = hangLeft ? split - HANGING_STALK : split;
    let right = hangLeft ? all - split : all - split - HANGING_STALK;
    // 空堆不能掛策，改從另一堆取。
    if (left < 0) {
      left = split;
      right = all - split - HANGING_STALK;
    }
    if (right < 0) {
      left = split - HANGING_STALK;
      right = all - split;
    }
    const modLeft = left > 0 ? left % STALKS_PER_GROUP || STALKS_PER_GROUP : 0;
    const modRight =
      right > 0 ? right % STALKS_PER_GROUP || STALKS_PER_GROUP : 0;
    all -= modLeft + modRight + HANGING_STALK;
  }
  return all / STALKS_PER_GROUP;
}

/**
 * 爻的二進位數字：陽爻（奇數）爲 1，陰爻爲 0。
 * @param {number} line
 */
const yangBit = (line) => (line % 2 === 1 ? 1 : 0);

/** @param {number[]} lines */
function describeHexagram(lines) {
  const index = parseInt(lines.map(yangBit).join(""), 2);
  const hexagram = HexoList64[index];
  return {
    name: hexagram.slice(0, -1),
    graph: `<div style="font-size:2.5em">${hexagram.slice(-1)}</div>`
  };
}

/** @typedef {{ title: string, data: (number|string)[] }} ZhuxiRow */

/**
 * @param {number[]} left
 * @param {number[]} right
 * @returns {ZhuxiRow[]}
 */
function formatZhuxi(left, right) {
  const leftHexagram = describeHexagram(left);
  const rightHexagram = describeHexagram(right);
  let changed = "";
  /** @type {ZhuxiRow[]} */
  const rows = [];
  for (let i = 0; i < LINE_LABELS.length; i++) {
    if (yangBit(left[i]) !== yangBit(right[i])) changed += LINE_LABELS[i];
    const index = LINE_LABELS.length - 1 - i;
    rows.push({ title: LINE_LABELS[index], data: [left[index], right[index]] });
  }
  rows.push(
    { title: "", data: [leftHexagram.name, rightHexagram.name] },
    { title: "", data: [leftHexagram.graph, rightHexagram.graph] },
    { title: "變爻", data: [changed] }
  );
  return rows;
}

const drawZhuxi = () => Array.from({ length: 6 }, () => drawLine(49, 3));

/**
 * 用朱子筮法起一卦，輸出本卦、變卦及變爻。
 * @returns {ZhuxiRow[]}
 */
export function HexoZhuxiPrint() {
  const lines = drawZhuxi();
  const changed = lines.map((line) => (line === 6 ? 9 : line === 9 ? 6 : line));
  return formatZhuxi(lines, changed);
}

/**
 * 用朱子筮法連起兩卦，輸出兩個本卦及陰陽相異的爻。
 * @returns {ZhuxiRow[]}
 */
export function HexoZhuxiBPrint() {
  return formatZhuxi(drawZhuxi(), drawZhuxi());
}

/** @param {number[]} lines */
function describeTrigram(lines) {
  return HexoList8[parseInt(lines.map((line) => line % 2).join(""), 2)];
}

/**
 * @param {number[]} left
 * @param {number[]} right
 */
function formatTrigramPair(left, right) {
  const rows = [];
  for (let i = 2; i >= 0; i--) {
    rows.push({
      data: [
        `<div style="margin:0 0 -.5em 0">${left[i]}</div>`,
        `<div style="margin:0 2em -.5em 0">${right[i]}</div>`
      ]
    });
  }
  rows.push({ data: [describeTrigram(left), describeTrigram(right)] });
  return rows;
}

/**
 * 用清華簡二分法起四個三爻卦，按舊表格的欄位順序輸出。
 * @returns {{ data: string[] }[]}
 */
export function HexoQinghuaPrint() {
  const lines = Array.from({ length: 12 }, () => drawLine(56, 5));
  return [
    ...formatTrigramPair(lines.slice(9, 12), lines.slice(3, 6)),
    ...formatTrigramPair(lines.slice(6, 9), lines.slice(0, 3))
  ];
}
