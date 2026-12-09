import { useState } from "react";
import { NameJiudaoList } from "engine/params.js";
import { bindWhiteAccumList } from "engine/astronomy.js";
import SingleSelectMenu from "../SingleSelectMenu";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { GridTable } from "../ui/tables";
import messages from "./messages";

export default function WhiteAccumList() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [calendar, setCalendar] = useState("");
  const [year, setYear] = useState(1281);
  const [nodeAccum, setNodeAccum] = useState(3);
  const [anoAccum, setAnoAccum] = useState(19);
  const [sd, setSd] = useState(60);

  const compute = () =>
    run(() => {
      check.chosen(calendar);
      check.integer(year, t("year"));
      check.number(nodeAccum, t("whiteNode"));
      check.number(anoAccum, t("whiteAno"));
      check.number(sd, t("whiteSd"));
      return bindWhiteAccumList(calendar, year, nodeAccum, anoAccum, sd);
    });

  return (
    <div className="one-row">
      <span>
        <SingleSelectMenu
          Calendars={NameJiudaoList}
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
        <Field
          label={t("whiteNode")}
          className="width3"
          value={nodeAccum}
          onChange={(e) => setNodeAccum(e.currentTarget.value)}
        />
        <Field
          label={t("whiteAno")}
          className="width3"
          value={anoAccum}
          onChange={(e) => setAnoAccum(e.currentTarget.value)}
        />
        <Field
          label={t("whiteSd")}
          className="width3"
          value={sd}
          onChange={(e) => setSd(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-6">
        {t("whiteButton")}
      </button>
      <Status error={error} />
      {output?.WhiteAccumPrint ? (
        <div className="ans table2">
          <h3>{t("tableWhite")}</h3>
          <p>
            {t("whiteMoon")} {output.WhiteDegMans}
          </p>
          <GridTable rows={output.WhiteAccumPrint} />
        </div>
      ) : null}
    </div>
  );
}
