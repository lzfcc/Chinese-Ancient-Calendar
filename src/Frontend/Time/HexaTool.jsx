import { useState } from "react";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Status } from "../ui/Status";
import { ResultTable } from "../ui/tables";
import { ToolHeading } from "../ui/Help";

const PRE_WRAP = { whiteSpace: "pre-wrap" };

// 起卦工具：無輸入，每次點擊重新起卦。顯示起卦次數，結果相同時也看得出已重新計算。
export function HexaTool({
  title,
  help,
  button,
  note,
  headers,
  cast,
  withRowTitle
}) {
  const i18n = useI18n();
  const { output, error, run } = useTool();
  const [count, setCount] = useState(0);
  const handle = () => {
    if (run(cast)) setCount((n) => n + 1);
  };
  return (
    <div>
      <ToolHeading as="h4" title={title} help={help} />
      <button onClick={handle} className="button4-3">
        {button}
      </button>
      <Status error={error} />
      {output ? (
        <div
          className="ans table2 table-vertical bigger"
          style={{ whiteSpace: "nowrap" }}
        >
          <p aria-live="polite">{i18n.translate("castCount", { count })}</p>
          {note ? <p>{note}</p> : null}
          <ResultTable
            headers={headers}
            rows={output}
            html
            showTitle={Boolean(withRowTitle)}
            cellStyle={PRE_WRAP}
          />
        </div>
      ) : null}
    </div>
  );
}
