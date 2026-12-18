import { expect, it } from "vitest";
import * as legacy from "../../src/Cal/hexagram/print.mjs";
import * as core from "../../src/calc/core/hexagram/print.js";
import { seededRandom } from "../golden/random.js";
import { encode, firstDiff } from "../golden/serialize.js";

const nearOne = 1 - Number.EPSILON / 2;
const belowHalf = 0.5 - Number.EPSILON / 4;
const cycle =
  (...values) =>
  () => {
    let index = 0;
    return () => values[index++ % values.length];
  };

const sequences = [
  ...Array.from({ length: 32 }, (_, seed) => [
    `seed ${seed}`,
    () => seededRandom(seed)
  ]),
  ["空堆、掛左", cycle(0, 0.5)],
  ["空堆、掛右", cycle(nearOne, belowHalf)],
  [
    "掛策分界與首次分堆取整",
    cycle(1 / 57 - Number.EPSILON, belowHalf, 1 / 57, 0.5)
  ],
  ["交替極端分堆", cycle(0, 0, nearOne, nearOne, 0.25, 0.75)]
];

const observe = (print, startRandom) => {
  const originalRandom = Math.random;
  const random = startRandom();
  let draws = 0;
  Math.random = () => {
    draws++;
    return random();
  };
  try {
    return { result: encode(print()), draws };
  } finally {
    Math.random = originalRandom;
  }
};

it.each([
  ["HexoQinghuaPrint", 120],
  ["HexoZhuxiPrint", 36],
  ["HexoZhuxiBPrint", 72]
])("%s：固定随机序列下的完整输出与取数次数一致", (name, draws) => {
  for (const [label, startRandom] of sequences) {
    const expected = observe(legacy[name], startRandom);
    const actual = observe(core[name], startRandom);
    expect(expected.draws, label).toBe(draws);
    expect(actual.draws, label).toBe(expected.draws);
    expect(firstDiff(expected.result, actual.result), label).toBeNull();
  }
});
