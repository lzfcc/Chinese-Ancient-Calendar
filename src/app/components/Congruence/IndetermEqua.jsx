import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { IndetermEqua, MAX_DIGITS } from "calc/engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useI18n } from "../ui/i18n";
import { capitalize, useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function IndetermEquation() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [aa1, setAa1] = useState("49");
  const [bb1, setBb1] = useState("17");
  const [zz1, setZz1] = useState("752");

  const handle = () =>
    tool.run(() => {
      check.integer(aa1, i18n.translate("fieldBigDenom"));
      check.withinDigits(aa1, i18n.translate("fieldBigDenom"), MAX_DIGITS);
      check.integer(bb1, i18n.translate("fieldSmallDenom"));
      check.withinDigits(bb1, i18n.translate("fieldSmallDenom"), MAX_DIGITS);
      check.integer(zz1, i18n.translate("fieldDenom"));
      check.withinDigits(zz1, i18n.translate("fieldDenom"), MAX_DIGITS);
      if (+zz1 === 0)
        check.fail(
          capitalize(
            i18n.translate("mustNotBeZero", {
              field: i18n.translate("fieldDenom")
            })
          )
        );
      const { xPrint, yPrint, Decompose } = IndetermEqua(aa1, bb1, zz1);
      return { xPrint, yPrint, Decompose };
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("indetermTitle")} help="indeterm" />
      <span className="year-select width3">
        <Field
          label={i18n.translate("bigDenom")}
          value={aa1}
          onChange={(e) => setAa1(e.target.value)}
        />
        <Field
          label={i18n.translate("smallDenomLabel")}
          value={bb1}
          onChange={(e) => setBb1(e.target.value)}
        />
        <Field
          label={i18n.translate("denomLabel")}
          value={zz1}
          onChange={(e) => setZz1(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-8">
        {i18n.translate("indetermButton")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionExact" />
      <Status error={tool.error} />
      {tool.output?.xPrint ? (
        <div className="ans">
          <div>{tool.output.xPrint}</div>
          <div>{tool.output.yPrint}</div>
          <p>{tool.output.Decompose}</p>
        </div>
      ) : null}
    </div>
  );
}
