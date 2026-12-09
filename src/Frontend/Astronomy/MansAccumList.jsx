import { useState } from "react";
import { NameDayList, Para } from "engine/params.js";
import { bindMansAccumList } from "engine/astronomy.js";
import SingleSelectMenu from "../SingleSelectMenu";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { GridTable } from "../ui/tables";
import messages from "./messages";

export default function MansAccumList() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [calendar, setCalendar] = useState("");
  const [year, setYear] = useState(1281);

  const compute = () =>
    run(() => {
      check.chosen(calendar);
      check.integer(year, t("year"));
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
          placeholder={t("choose")}
          onSelect={setCalendar}
        />
      </span>
      <span className="year-select">
        <Field
          aria-label={t("year")}
          suffix={t("yearUnit")}
          value={year}
          onChange={(e) => setYear(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-6">
        {t("mansButton")}
      </button>
      <Status error={error} />
      {output?.EclpAccumPrint ? (
        <div className="ans table2">
          <h3>{t(output.isQing ? "tableEclp" : "tableCec")}</h3>
          <p>
            {t(output.isQing ? "solsEclp" : "solsCec")} {output.SolsEclpPrint}
          </p>
          <GridTable rows={output.EclpAccumPrint} />
          <h3>{t("tableEqua")}</h3>
          <p>
            {t("solsEqua")} {output.SolsEquaPrint}
          </p>
          <GridTable rows={output.EquaAccumPrint} />
        </div>
      ) : null}
    </div>
  );
}
