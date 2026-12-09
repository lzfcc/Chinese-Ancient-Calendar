import { useState } from "react";
import { Sn4 } from "engine/equation.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import messages from "./messages";

export default function Sn4Tool() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [n, setN] = useState(4);
  const [p, setP] = useState(2);

  // Sn4 內部用 parseInt 取整，原來輸入 4.5 會被悄悄當作 4，改爲提示
  const handle = () =>
    run(() =>
      Sn4(check.positiveInteger(n, "n"), check.nonNegativeInteger(p, "p"))
    );

  return (
    <div>
      <h3>{t("sn4Title")}</h3>
      <span className="year-select">
        <Field
          label="n"
          className="width3"
          value={n}
          onChange={(e) => setN(e.currentTarget.value)}
        />{" "}
        <Field
          label="p"
          className="width3"
          value={p}
          onChange={(e) => setP(e.currentTarget.value)}
        />
      </span>
      <button onClick={handle} className="button4-3">
        {t("solve")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans">
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
