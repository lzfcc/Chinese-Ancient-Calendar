import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import { GcdLcmGroup } from "engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { isNumber } from "../ui/validate";
import { LIST_SEPARATOR, useCongruenceText } from "./shared";

export default function GcdLcm() {
  const { t, tc, field, filled, fail } = useCongruenceText();
  const tool = useTool();
  const [gcdLcmIn, setGcdLcmIn] = useState("4,6,8,18");

  const handle = () =>
    tool.run(() => {
      filled(gcdLcmIn, "fieldGcd");
      // 以字符串传入：先转 Number 会让超过 2^53 的整数失去精度，结果出错
      const arr = gcdLcmIn.split(LIST_SEPARATOR).filter(Boolean);
      if (!arr.every(isNumber))
        fail(tc("mustBeNumber", { field: t("fieldGcd") }));
      return GcdLcmGroup(arr).Print;
    });

  return (
    <div>
      <h3>{t("gcdTitle")}</h3>
      <span className="year-select width5">
        <Field
          aria-label={field("fieldGcd")}
          value={gcdLcmIn}
          onChange={(e) => setGcdLcmIn(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-6">
        {t("gcdButton")}
      </button>
      <PrecisionBadge kind=".64" />
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{t("gcdNote")}</p>
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
