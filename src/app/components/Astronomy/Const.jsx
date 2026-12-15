import { useState } from "react";
import { modernConsts } from "calc/engine/astronomy.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function Const() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [jd, setJd] = useState(2176525);

  const compute = () =>
    run(() => {
      check.number(jd, i18n.translate("julianDay"));
      return modernConsts(jd).Print;
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("constTitle")} help="const" />
      <span className="year-select">
        <Field
          label={i18n.translate("julianDay")}
          className="width4"
          value={jd}
          onChange={(e) => setJd(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-5">
        {i18n.translate("constButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
