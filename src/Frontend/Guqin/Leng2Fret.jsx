import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import { Leng2Fret as leng2Fret } from "engine/guqin.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { parseRatio } from "./common";
import messages from "./messages";

export default function Leng2Fret() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const tool = useTool();
  const [a, setA] = useState("");

  const handle = () =>
    tool.run(() => {
      check.required(a, t("stringLength"));
      const value = parseRatio(a);
      if (!(value >= 0 && value <= 1)) check.fail(t("lengthOutOfRange"));
      return leng2Fret(a);
    });

  return (
    <div>
      <p className="note">{t("lengthNote")}</p>
      <span className="year-select width3">
        <Field
          label={t("stringLength")}
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {t("btnLeng2Fret")}
      </button>
      <PrecisionBadge kind="n/d" />
      <Status error={tool.error} />
      {tool.output !== null ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{t("huiUnit", { n: tool.output })}</p>
        </div>
      ) : null}
    </div>
  );
}
