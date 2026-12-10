// 输入校验的小工具。消息由调用方用 i18n.translate() 生成，这里只判断。

export const isBlank = (value) =>
  value === undefined || value === null || String(value).trim() === "";

// 有限数字（允许小数、负数、科学计数）；空白不算数字
export const isNumber = (value) =>
  !isBlank(value) && Number.isFinite(Number(value));

// 整数；不接受 "1281x"、"1e3" 这类写法
export const isInteger = (value) => /^\s*-?\d+\s*$/.test(String(value ?? ""));

// 列表分隔符。各工具沿用改写前的切分方式（传给计算函数的参数须逐字节不变），故有三种，不要合并：
// 逗号、分号、句号、竖线（含全角）与任意空白
export const LIST_SEPARATOR = /;|,|，|。|；|｜|\||\s/;
// 同上，但分隔符两侧的空白算作分隔符的一部分（招差页）
export const PADDED_LIST_SEPARATOR = /\s*[;,，。；｜|]\s*|\s+/;
// 只认半角空格，不认半角竖线（同餘页：最大公因數、分數最小公倍數）
export const SPACE_LIST_SEPARATOR = /;|,|，|。|；|｜| /;

// 按 LIST_SEPARATOR 切分，去掉空项
export const splitList = (text) =>
  String(text ?? "")
    .split(LIST_SEPARATOR)
    .filter(Boolean);
