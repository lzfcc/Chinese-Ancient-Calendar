// @ts-check
import * as math from "mathjs";

/** @typedef {import("mathjs").Matrix} Matrix */
/** @typedef {Omit<Matrix, "toArray"> & {toArray(): number[]}} Column */

// mathjs 的通用返回型別包含純量。只列本模組用到的實數向量、矩陣組合，運算仍由 mathjs 完成。
/**
 * @typedef {{
 *   (a: Matrix, b: number[] | Column): Column;
 *   (a: Matrix, b: Matrix): Matrix;
 *   (a: Column, b: number): Column;
 *   (a: number[], b: number): number[];
 *   (a: number, b: number[]): number[];
 * }} Multiply
 */
export const multiply = /** @type {Multiply} */ (math.multiply);
export const add =
  /** @type {((a: number[] | Column, b: Column) => Column) & ((a: number[], b: number[]) => number[])} */ (
    math.add
  );
export const divide =
  /** @type {((a: Column, b: number) => Column) & ((a: number[], b: number) => number[])} */ (
    math.divide
  );
export const subtract = /** @type {(a: number[], b: number[]) => number[]} */ (
  math.subtract
);
