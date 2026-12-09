import { useState } from "react";
import { useTranslation } from "../ui/i18n";
import { InputError, useTool } from "../ui/hooks";
import { Status } from "../ui/Status";
import { isBlank, isInteger, isNumber } from "../ui/validate";
import messages from "./messages";

// 本頁各工具共用的輸入檢查。不合法時拋出 InputError，由 useTool 就地顯示。
export function useChecks() {
  const { t } = useTranslation(messages);
  const fail = (key, vars) => {
    throw new InputError(t(key, vars));
  };
  const required = (value, field) => {
    if (isBlank(value)) fail("required", { field });
  };
  return {
    required,
    number(value, field) {
      required(value, field);
      if (!isNumber(value)) fail("mustBeNumber", { field });
    },
    integer(value, field, min, max) {
      required(value, field);
      if (!isInteger(value)) fail("mustBeInteger", { field });
      if (min !== undefined && (+value < min || +value > max))
        fail("outOfRange", { field, min, max });
    },
    // 只填小數點後的數字（輸入框前已寫好"0."）
    digits(value, field) {
      required(value, field);
      if (!/^\d+$/.test(String(value).trim())) fail("digitsOnly", { field });
    },
    fail
  };
}

// 計算結果為 [{ title, data }] 的兩欄表
export function RowTable({ rows }) {
  return (
    <div className="ans table2">
      <table>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              <td className="RowTitle">{row.title}</td>
              <td>{row.data}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// 起卦工具：無輸入，每次點擊重新起卦。顯示起卦次數，結果相同時也看得出已重新計算。
export function HexaTool({ title, button, note, headers, cast, withRowTitle }) {
  const { t } = useTranslation(messages);
  const { output, error, run } = useTool();
  const [count, setCount] = useState(0);
  const handle = () => {
    if (run(cast)) setCount((n) => n + 1);
  };
  return (
    <div>
      <h4>{title}</h4>
      <button onClick={handle} className="button4-3">
        {button}
      </button>
      <Status error={error} />
      {output ? (
        <div
          className="ans table2 table-vertical bigger"
          style={{ whiteSpace: "nowrap" }}
        >
          <p aria-live="polite">{t("castCount", { count })}</p>
          {note ? <p>{note}</p> : null}
          <table>
            <thead>
              <tr>
                {headers.map((header) => (
                  <th key={header}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {output.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {withRowTitle ? (
                    <td className="RowTitle">{row.title}</td>
                  ) : null}
                  {row.data.map((html, index) => (
                    <td
                      key={index}
                      style={{ whiteSpace: "pre-wrap" }}
                      dangerouslySetInnerHTML={{ __html: html }}
                    ></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
