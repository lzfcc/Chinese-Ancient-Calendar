import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import { Fret2LengPrint } from "engine/guqin.js";
import { useTranslation } from "../ui/i18n";
import { InputError, useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { isBlank } from "../ui/validate";
import commonMessages from "../ui/common-messages";
import messages from "./messages";

export default function Fret2Leng() {
  const { t } = useTranslation(messages);
  const { t: tc } = useTranslation(commonMessages);
  const tool = useTool();
  const [a, setA] = useState("");

  const handle = () =>
    tool.run(() => {
      if (isBlank(a))
        throw new InputError(tc("required", { field: t("huiPosition") }));
      const leng = Fret2LengPrint(a);
      // 整数徽位直接查表，超出表的范围时得 undefined
      if (leng === undefined) throw new InputError(t("huiOutOfRange"));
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
