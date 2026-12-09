import { useState } from "react";
import { IndetermEqua } from "engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useTranslation } from "../ui/i18n";
import { useChecks } from "../ui/checks";
import messages from "./messages";

export default function IndetermEquation() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const tool = useTool();
  const [aa1, setAa1] = useState("49");
  const [bb1, setBb1] = useState("17");
  const [zz1, setZz1] = useState("752");

  const handle = () =>
    tool.run(() => {
      check.integer(aa1, t("fieldBigDenom"));
      check.integer(bb1, t("fieldSmallDenom"));
      check.integer(zz1, t("fieldDenom"));
      const { xPrint, yPrint, Decompose } = IndetermEqua(aa1, bb1, zz1);
      return { xPrint, yPrint, Decompose };
    });

  return (
    <div>
      <h3>{t("indetermTitle")}</h3>
      <span className="year-select width3">
        <Field
          label={t("bigDenom")}
          value={aa1}
          onChange={(e) => setAa1(e.target.value)}
        />
        <Field
          label={t("smallDenomLabel")}
          value={bb1}
          onChange={(e) => setBb1(e.target.value)}
        />
        <Field
          label={t("denomLabel")}
          value={zz1}
          onChange={(e) => setZz1(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-8">
        {t("indetermButton")}
      </button>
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
