// 输入校验的小工具。消息由调用方用 t() 生成，这里只判断。

export const isBlank = (value) =>
  value === undefined || value === null || String(value).trim() === "";

// 有限数字（允许小数、负数、科学计数）；空白不算数字
export const isNumber = (value) =>
  !isBlank(value) && Number.isFinite(Number(value));

// 整数；不接受 "1281x"、"1e3" 这类写法
export const isInteger = (value) => /^\s*-?\d+\s*$/.test(String(value ?? ""));

// 按逗号、分号、句号、竖线、空格（含全角）切分，去掉空项
export const splitList = (text) =>
  String(text ?? "")
    .split(/;|,|，|。|；|｜|\||\s/)
    .filter(Boolean);
