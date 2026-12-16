import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { Interpolate1, MAX_ITEMS } from "calc/engine/equation.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { PADDED_LIST_SEPARATOR } from "../ui/validate";
import { ToolHeading } from "../ui/Help";

const LIST_OPTIONS = {
  separator: PADDED_LIST_SEPARATOR,
  min: 2,
  max: MAX_ITEMS
};

const FORMULA = (
  <>
    f(x<sub>0</sub>+x) = f(x<sub>0</sub>) + Δ<sup>1</sup>x + Δ<sup>2</sup> 1/2!
    x (x-1) +...+ Δ<sup>p</sup> 1/p! x (x-1) ... (x-p+1)
  </>
);

export default function Interpolate1Tool() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [n, setN] = useState(2.12345678);
  const [sequence, setSequence] = useState(
    "289943,308531,331577,361921,403563,461843"
  );

  const handle = () =>
    run(
      () =>
        Interpolate1(
          check.number(n, "n"),
          // 原文字直接傳入，計算層按十進制精確解析
          check.list(sequence, i18n.translate("sequence"), LIST_OPTIONS),
          true
        ).Print
    );

  const [noteBefore, noteAfter] = i18n
    .translate("interpolate1Note", {
      formula: "{formula}"
    })
    .split("{formula}");

  return (
    <div>
      <ToolHeading
        title={i18n.translate("interpolate1Title")}
        help="interpolate1"
      />
      <h4>{i18n.translate("interpolate1Subtitle")}</h4>
      <span className="year-select">
        <Field
          label="n"
          className="width4"
          value={n}
          onChange={(e) => setN(e.currentTarget.value)}
        />
        <p></p>{" "}
        <Field
          label={i18n.translate("sequence")}
          className="width5"
          value={sequence}
          onChange={(e) => setSequence(e.currentTarget.value)}
        />
      </span>
      <button onClick={handle} className="button4-5">
        {i18n.translate("zhuShijie")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionInterpolate1" />
      <Status error={error} />
      {output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>
            {noteBefore}
            {FORMULA}
            {noteAfter}
          </p>
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
