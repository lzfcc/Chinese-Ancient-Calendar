import { useState } from "react";
import { NameJiudaoList } from "calc/engine/params.js";
import { bindWhiteAccumList } from "calc/engine/astronomy.js";
import SingleSelectMenu from "../SingleSelectMenu";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { GridTable } from "../ui/tables";
import { useHelp } from "../ui/Help";

export default function WhiteAccumList() {
  const i18n = useI18n();
  // 本工具沒有自己的標題，說明按鈕放在計算按鈕後
  const { button: helpButton, panel: helpPanel } = useHelp("whiteAccum");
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
      check.integer(year, i18n.translate("year"));
      check.number(nodeAccum, i18n.translate("whiteNode"));
      check.number(anoAccum, i18n.translate("whiteAno"));
      check.number(sd, i18n.translate("whiteSd"));
      return bindWhiteAccumList(calendar, year, nodeAccum, anoAccum, sd);
    });

  return (
    <div className="one-row">
      <span>
        <SingleSelectMenu
          Calendars={NameJiudaoList}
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
        <Field
          label={i18n.translate("whiteNode")}
          className="width3"
          value={nodeAccum}
          onChange={(e) => setNodeAccum(e.currentTarget.value)}
        />
        <Field
          label={i18n.translate("whiteAno")}
          className="width3"
          value={anoAccum}
          onChange={(e) => setAnoAccum(e.currentTarget.value)}
        />
        <Field
          label={i18n.translate("whiteSd")}
          className="width3"
          value={sd}
          onChange={(e) => setSd(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-6">
        {i18n.translate("whiteButton")}
      </button>
      {helpButton}
      {helpPanel}
      <Status error={error} />
      {output?.WhiteAccumPrint ? (
        <div className="ans table2">
          <h3>{i18n.translate("tableWhite")}</h3>
          <p>
            {i18n.translate("whiteMoon")} {output.WhiteDegMans}
          </p>
          <GridTable rows={output.WhiteAccumPrint} />
        </div>
      ) : null}
    </div>
  );
}
