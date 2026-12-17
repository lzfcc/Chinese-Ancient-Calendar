import { useState } from "react";
import { MansSystemList } from "calc/engine/params.js";
import { bindMansAccumModernList } from "calc/engine/astronomy.js";
import SingleSelectMenu from "../SingleSelectMenu";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { GridTable } from "../ui/tables";
import { useHelp } from "../ui/Help";

export default function MansAccumModernList() {
  const i18n = useI18n();
  // 本工具沒有自己的標題，說明按鈕放在計算按鈕後
  const { button: helpButton, panel: helpPanel } = useHelp("mansModern");
  const check = useChecks();
  const { output, error, run } = useTool();
  const [system, setSystem] = useState("");
  const [jd, setJd] = useState(2188944);

  const compute = () =>
    run(() => {
      check.chosen(system, i18n.translate("chooseMansSystem"));
      check.number(jd, i18n.translate("julianDay"));
      return bindMansAccumModernList(system, jd);
    });

  return (
    <div className="one-row">
      <span>
        <SingleSelectMenu
          Calendars={MansSystemList}
          placeholder={i18n.translate("chooseMansSystemPlaceholder")}
          onSelect={setSystem}
        />
      </span>
      <span className="year-select">
        <Field
          label={i18n.translate("julianDay")}
          className="width4"
          value={jd}
          onChange={(e) => setJd(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-6">
        {i18n.translate("mansModernButton")}
      </button>
      {helpButton}
      {helpPanel}
      <Status error={error} />
      {output?.EclpAccumPrint ? (
        <div className="ans table2">
          <h3>{i18n.translate("tableEqua")}</h3>
          <p>
            {i18n.translate("solsEqua")} {output.SolsEquaPrint}
          </p>
          <GridTable rows={output.EquaAccumPrint} />
          <h3>{i18n.translate("tableCec")}</h3>
          <p>
            {i18n.translate("solsCec")} {output.SolsCecPrint}
          </p>
          <GridTable rows={output.CecAccumPrint} />
          <h3>{i18n.translate("tableEclp")}</h3>
          <p>
            {i18n.translate("solsEclp")} {output.SolsEclpPrint}
          </p>
          <GridTable rows={output.EclpAccumPrint} />
          <h3>{i18n.translate("tableWhite")}</h3>
          <p>{i18n.translate("whiteNote")}</p>
          <p>
            {i18n.translate("solsWhite")} {output.SolsCwhPrint}
          </p>
          <GridTable rows={output.CwhAccumPrint} />
        </div>
      ) : null}
    </div>
  );
}
