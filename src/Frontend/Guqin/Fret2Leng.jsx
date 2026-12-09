import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import { Fret2LengPrint } from "engine/guqin.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import messages from "./messages";

export default function Fret2Leng() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const tool = useTool();
  const [a, setA] = useState("");

  const handle = () =>
    tool.run(() => {
      check.required(a, t("huiPosition"));
      const leng = Fret2LengPrint(a);
      // 整数徽位直接查表，超出表的范围时得 undefined
      if (leng === undefined) check.fail(t("huiOutOfRange"));
      return leng;
    });

  return (
    <div>
      <h3>{t("fretTitle")}</h3>
      <p className="note">{t("fretNote")}</p>
      <span className="year-select width3">
        <Field
          label={t("huiPosition")}
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {t("btnFret2Leng")}
      </button>
      <PrecisionBadge kind="n/d" />
      <Status error={tool.error} />
      {tool.output !== null ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
