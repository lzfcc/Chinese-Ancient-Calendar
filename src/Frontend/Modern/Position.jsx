import { useState } from "react";
import { bindPos_vsop_Print } from "engine/modern.js";
import { useTranslation } from "../ui/i18n";
import { InputError, useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import commonMessages from "../ui/common-messages";
import { isNumber } from "../ui/validate";
import messages from "./messages";

const COLUMNS = [
  "colEquaLon",
  "colEquaLat",
  "colCecLon",
  "colCecLat",
  "colEclpLon",
  "colEclpLat",
  "colHoriLon",
  "colHoriLat"
];

export default function Position() {
  const { t } = useTranslation(messages);
  const { t: tc } = useTranslation(commonMessages);
  const tool = useTool();
  const [jd, setJd] = useState("2421333");
  const [longitude, setLongitude] = useState("116.428");
  const [latitude, setLatitude] = useState("39.906");
  const [height, setHeight] = useState("0.06");

  const compute = () =>
    tool.run(() => {
      for (const [value, name] of [
        [jd, "jdName"],
        [longitude, "longitudeName"],
        [latitude, "latitudeName"],
        [height, "heightName"]
      ]) {
        if (!isNumber(value))
          throw new InputError(tc("mustBeNumber", { field: t(name) }));
      }
      return bindPos_vsop_Print(jd, longitude, latitude, height);
    });

  return (
    <div>
      <h3>{t("posTitle")}</h3>
      <span className="year-select">
        <Field
          label={t("jd")}
          className="width4"
          value={jd}
          inputMode="decimal"
          onChange={(e) => setJd(e.target.value)}
        />
        <Field
          label={t("longitude")}
          className="width3"
          value={longitude}
          inputMode="decimal"
          onChange={(e) => setLongitude(e.target.value)}
        />
        <Field
          label={t("latitude")}
          className="width3"
          value={latitude}
          inputMode="decimal"
          onChange={(e) => setLatitude(e.target.value)}
        />
        <Field
          label={t("height")}
          className="width3"
          value={height}
          inputMode="decimal"
          onChange={(e) => setHeight(e.target.value)}
          suffix={t("km")}
        />
      </span>
      <button onClick={compute} className="button1">
        {t("posCompute")}
      </button>
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans table2 right">
          <table>
            <thead>
              <tr>
                <th></th>
                {COLUMNS.map((key) => (
                  <th key={key}>{t(key)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tool.output.map((row) => (
                <tr key={row.title}>
                  <td className="RowTitle">{row.title}</td>
                  {row.data.map((cell, index) => (
                    <td key={index} style={{ whiteSpace: "pre-wrap" }}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
