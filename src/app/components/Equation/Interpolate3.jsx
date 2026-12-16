import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { Interpolate3, MAX_ITEMS } from "calc/engine/equation.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { isNumber } from "../ui/validate";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function Interpolate3Tool() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [n, setN] = useState(11.36116);
  const [initial, setInitial] = useState(
    "1.124,1.27;2.5873,4.38882;3.93,9.63882;7.98,64.899;12.68,565"
  );

  const handle = () =>
    run(() => {
      check.number(n, "n");
      check.required(initial, i18n.translate("sequence"));
      // 接受全角分号、逗号：原来全角"；"会把两个点粘成一个，悄悄得到错误结果
      const parts = initial
        .split(/;|；/)
        .filter((s) => s.trim())
        .map((s) => s.split(/,|，/));
      // 逐项检查原始文字：Number("") 为 0，空的 y 原来会被当作 0
      if (parts.some((p) => p.length !== 2 || !p.every(isNumber)))
        check.fail(i18n.translate("pointFormat"));
      if (parts.length < 2) check.fail(i18n.translate("tooFewPoints"));
      if (parts.length > MAX_ITEMS)
        check.fail(
          i18n.translate("tooManyListItems", {
            field: i18n.translate("sequence"),
            count: MAX_ITEMS
          })
        );
      parts
        .flat()
        .forEach((x) =>
          check.withinDigits(x.trim(), i18n.translate("sequence"))
        );
      // 原文字直接傳入，計算層按十進制精確解析
      const points = parts.map((p) => p.map((x) => x.trim()));
      if (new Set(points.map((p) => Number(p[0]))).size !== points.length)
        check.fail(i18n.translate("duplicateX"));
      return Interpolate3(n, points, true).Print;
    });

  return (
    <div>
      <ToolHeading
        title={i18n.translate("interpolate3Title")}
        help="interpolate3"
      />
      <h4>{i18n.translate("interpolate3Subtitle")}</h4>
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
          value={initial}
          onChange={(e) => setInitial(e.currentTarget.value)}
        />
      </span>
      <button onClick={handle} className="button4-6">
        {i18n.translate("lagrange")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionInterpolate3" />
      <Status error={error} />
      {output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{i18n.translate("interpolate3Note")}</p>
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
