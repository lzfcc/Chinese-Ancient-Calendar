import { useState } from "react";
import { NameDayList, Para } from "calc/engine/params.js";
import { bindMansAccumList } from "calc/engine/astronomy.js";
import SingleSelectMenu from "../SingleSelectMenu";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { GridTable } from "../ui/tables";
import { useHelp } from "../ui/Help";

export default function MansAccumList() {
  const i18n = useI18n();
  // 本工具沒有自己的標題，說明按鈕放在計算按鈕後
  const { button: helpButton, panel: helpPanel } = useHelp("mansAccum");
  const check = useChecks();
  const { output, error, run } = useTool();
  const [calendar, setCalendar] = useState("");
  const [year, setYear] = useState(1281);

  const compute = () =>
    run(() => {
      check.chosen(calendar);
      check.integer(year, i18n.translate("year"));
      // 标题用结果所属的曆法，而不是当前选中的曆法
      return {
        ...bindMansAccumList(calendar, year),
        isQing: Para[calendar].Type === 13
      };
    });

  return (
    <div className="one-row">
      <span>
        <SingleSelectMenu
          Calendars={NameDayList}
          placeholder={i18n.translate("choose")}
          onSelect={setCalendar}
        />
      </span>
      <span className="year-select">
        <Field
          aria-label={i18n.translate("year")}
          suffix={i18n.translate("yearUnit")}
          value={year}
          onChange={(e) => setYear(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-6">
        {i18n.translate("mansButton")}
      </button>
      {helpButton}
      {helpPanel}
      <Status error={error} />
      {output?.EclpAccumPrint ? (
        <div className="ans table2">
          <h3>{i18n.translate(output.isQing ? "tableEclp" : "tableCec")}</h3>
          <p>
            {i18n.translate(output.isQing ? "solsEclp" : "solsCec")}{" "}
            {output.SolsEclpPrint}
          </p>
          <GridTable rows={output.EclpAccumPrint} />
          <h3>{i18n.translate("tableEqua")}</h3>
          <p>
            {i18n.translate("solsEqua")} {output.SolsEquaPrint}
          </p>
          <GridTable rows={output.EquaAccumPrint} />
        </div>
      ) : null}
    </div>
  );
}
