// 计算结果表格。只负责 <table> 本身，外层的 <div className="ans …"> 由各工具自己写。

/**
 * rows 为 [{ title, data }]：title 是首列行名，data 是其余单元格（单个值时为两栏表）。
 * @param {object} props
 * @param {import("react").ReactNode[]} [props.headers] 表头；无则不输出 <thead>。首列表头要显式写 ""
 * @param {boolean} [props.html] 单元格内容按 HTML 渲染（来自计算函数）
 * @param {boolean} [props.showTitle] 是否输出行名列
 * @param {"td" | "th"} [props.titleAs] 行名用 <td className="RowTitle"> 还是 <th>
 * @param {import("react").CSSProperties} [props.rowStyle] 每行 <tr> 的样式
 * @param {import("react").CSSProperties} [props.cellStyle] 数据单元格的样式
 */
export function ResultTable({
  headers,
  rows,
  html = false,
  showTitle = true,
  titleAs = "td",
  rowStyle,
  cellStyle
}) {
  return (
    <table>
      {headers ? (
        <thead>
          <tr>
            {headers.map((header, index) => (
              <th key={index}>{header}</th>
            ))}
          </tr>
        </thead>
      ) : null}
      <tbody>
        {(rows || []).map((row, rowIndex) => (
          <tr key={rowIndex} style={rowStyle}>
            {showTitle ? (
              titleAs === "th" ? (
                <th>{row.title}</th>
              ) : (
                <td className="RowTitle">{row.title}</td>
              )
            ) : null}
            {(Array.isArray(row.data) ? row.data : [row.data]).map(
              (cell, index) =>
                html ? (
                  <td
                    key={index}
                    style={cellStyle}
                    dangerouslySetInnerHTML={{ __html: cell }}
                  ></td>
                ) : (
                  <td key={index} style={cellStyle}>
                    {cell}
                  </td>
                )
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const PRE_WRAP = { whiteSpace: "pre-wrap" };

/** 二维数组的表（无行名、无表头），单元格保留换行，如宿度鈐 */
export function GridTable({ rows }) {
  return (
    <ResultTable
      rows={rows.map((data) => ({ data }))}
      showTitle={false}
      cellStyle={PRE_WRAP}
    />
  );
}
