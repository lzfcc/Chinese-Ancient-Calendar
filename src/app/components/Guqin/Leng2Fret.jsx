import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { Leng2Fret as leng2Fret } from "calc/engine/guqin.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { parseRatio } from "./common";

export default function Leng2Fret() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [a, setA] = useState("");

  const handle = () =>
    tool.run(() => {
      check.required(a, i18n.translate("stringLength"));
      const value = parseRatio(a);
      if (!(value > 0 && value < 1))
        check.fail(i18n.translate("lengthOutOfRange"));
      return leng2Fret(a);
    });

  return (
    <div>
      <p className="note">{i18n.translate("lengthNote")}</p>
      <span className="year-select width3">
        <Field
          label={i18n.translate("stringLength")}
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {i18n.translate("btnLeng2Fret")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionLeng2Fret" />
      <Status error={tool.error} />
      {tool.output !== null ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{i18n.translate("huiUnit", { n: tool.output })}</p>
        </div>
      ) : null}
    </div>
  );
}
