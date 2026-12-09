import { useState } from "react";
import { MansSystemList } from "engine/params.js";
import { bindMansAccumModernList } from "engine/astronomy.js";
import SingleSelectMenu from "../SingleSelectMenu";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { GridTable } from "../ui/tables";
import messages from "./messages";

export default function MansAccumModernList() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [system, setSystem] = useState("");
  const [jd, setJd] = useState(2188944);

  const compute = () =>
    run(() => {
      check.chosen(system, t("chooseMansSystem"));
      check.number(jd, t("julianDay"));
      return bindMansAccumModernList(system, jd);
    });

  return (
    <div className="one-row">
      <span>
        <SingleSelectMenu
          Calendars={MansSystemList}
          placeholder={t("chooseMansSystemPlaceholder")}
          onSelect={setSystem}
        />
      </span>
      <span className="year-select">
        <Field
          label={t("julianDay")}
          className="width4"
          value={jd}
          onChange={(e) => setJd(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-6">
        {t("mansModernButton")}
      </button>
      <Status error={error} />
      {output?.EclpAccumPrint ? (
        <div className="ans table2">
          <h3>{t("tableEqua")}</h3>
          <p>
            {t("solsEqua")} {output.SolsEquaPrint}
          </p>
          <GridTable rows={output.EquaAccumPrint} />
          <h3>{t("tableCec")}</h3>
          <p>
            {t("solsCec")} {output.SolsCecPrint}
          </p>
          <GridTable rows={output.CecAccumPrint} />
          <h3>{t("tableEclp")}</h3>
          <p>
            {t("solsEclp")} {output.SolsEclpPrint}
          </p>
          <GridTable rows={output.EclpAccumPrint} />
          <h3>{t("tableWhite")}</h3>
          <p>{t("whiteNote")}</p>
          <p>
            {t("solsWhite")} {output.SolsCwhPrint}
          </p>
          <GridTable rows={output.CwhAccumPrint} />
        </div>
      ) : null}
    </div>
  );
}
