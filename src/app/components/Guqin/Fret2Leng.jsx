import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { Fret2LengPrint } from "calc/engine/guqin.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function Fret2Leng() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [a, setA] = useState("");

  const handle = () =>
    tool.run(() => {
      check.required(a, i18n.translate("huiPosition"));
      const leng = Fret2LengPrint(a);
      // 整数徽位直接查表，超出表的范围时得 undefined
      if (leng === undefined) check.fail(i18n.translate("huiOutOfRange"));
      return leng;
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("fretTitle")} help="fret" />
      <p className="note">{i18n.translate("fretNote")}</p>
      <span className="year-select width3">
        <Field
          label={i18n.translate("huiPosition")}
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {i18n.translate("btnFret2Leng")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionExactFraction" />
      <Status error={tool.error} />
      {tool.output !== null ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
