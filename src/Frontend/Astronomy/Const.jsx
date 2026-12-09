import { useState } from "react";
import { modernConsts } from "engine/astronomy.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import messages from "./messages";

export default function Const() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [jd, setJd] = useState(2176525);

  const compute = () =>
    run(() => {
      check.number(jd, t("julianDay"));
      return modernConsts(jd).Print;
    });

  return (
    <div>
      <h3>{t("constTitle")}</h3>
      <span className="year-select">
        <Field
          label={t("julianDay")}
          className="width4"
          value={jd}
          onChange={(e) => setJd(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-5">
        {t("constButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
