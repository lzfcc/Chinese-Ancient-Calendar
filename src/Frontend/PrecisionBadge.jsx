import React from "react";

// 工具按钮旁的计算方式标记，悬停（或键盘聚焦）时显示说明。
const DESCRIPTIONS = {
  ".64": "高精度：以 Decimal.js 計算，保留 64 位有效數字",
  "n/d": "精確分數：以 fraction.js 按分數計算，無捨入誤差"
};

export default function PrecisionBadge({ kind }) {
  const description = DESCRIPTIONS[kind];
  return (
    <span className="Deci64" title={description} aria-label={description} tabIndex={0}>
      {kind}
    </span>
  );
}
