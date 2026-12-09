import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import { CongruenceModulo } from "engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useTranslation } from "../ui/i18n";
import { capitalize, useChecks } from "../ui/checks";
import messages from "./messages";

export default function Qiuyi() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const tool = useTool();
  const [aRaw, setARaw] = useState("49");
  const [bRaw, setBRaw] = useState("26");

  const handle = () =>
    tool.run(() => {
      check.integer(aRaw, t("fieldYanshu"));
      check.integer(bRaw, t("fieldDingmu"));
      return CongruenceModulo(aRaw, bRaw).Print;
    });

  return (
    <div>
      <h3>{t("qiuyiTitle")}</h3>
      <span className="year-select width4">
        <Field
          label={
            <>
              {t("qiuyiLabelPre")}
              <span className="n">{t("qiuyiLabelSmall")}</span>
              {t("qiuyiLabelPost")}
            </>
          }
          value={aRaw}
          onChange={(e) => setARaw(e.target.value)}
        />
        <span>{t("qiuyiMiddle")}</span>
        <Field
          aria-label={capitalize(t("fieldDingmu"))}
          value={bRaw}
          onChange={(e) => setBRaw(e.target.value)}
        />
        <span>)</span>
      </span>
      <button onClick={handle} className="button4-2">
        {t("qiuyiButton")}
      </button>
      <PrecisionBadge kind=".64" />
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans">
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
