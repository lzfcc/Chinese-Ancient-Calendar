export function convertLatex(nums) {
  let str = "";
  // 复制后再反转：原地 reverse 会改动组件 state 中的数组，每次重渲染公式都会翻转
  [...nums].reverse().forEach((x) => {
    if (!str) {
      str = `${x}`;
    } else {
      str = `${x} + {1 \\over {${str}}}`;
    }
  });
  return `\\[${str}\\]`;
}
