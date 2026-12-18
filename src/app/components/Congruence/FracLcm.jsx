import { useId, useLayoutEffect, useRef, useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { FracLcm1, MAX_LIST_ITEMS } from "calc/engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { PADDED_LIST_SEPARATOR } from "../ui/validate";
import { useI18n } from "../ui/i18n";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";
import RemoveRowButton from "./RemoveRowButton";

const DEFAULT_ROWS = [
  ["13", "145"],
  ["114", "7"],
  ["14", "57"],
  ["9", "13"],
  ["8", "10"]
].map(([numerator, denominator], id) => ({ id, numerator, denominator }));

export default function FracLcm() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [rows, setRows] = useState(DEFAULT_ROWS);
  const nextRowId = useRef(DEFAULT_ROWS.length);
  const list = useRef(null);
  const rowElements = useRef(new Map());
  const pendingFocusId = useRef(null);
  const [batchOpen, setBatchOpen] = useState(false);
  const [batchInput, setBatchInput] = useState("");
  const batchId = useId();

  useLayoutEffect(() => {
    const id = pendingFocusId.current;
    if (id === null) return;
    rowElements.current.get(id)?.querySelector("input")?.focus();
    pendingFocusId.current = null;
  }, [rows]);

  const numeratorLabel = (index) =>
    i18n.translate("fracNumerator", { row: index + 1 });
  const denominatorLabel = (index) =>
    i18n.translate("fracDenominator", { row: index + 1 });

  const checkDenominator = (value) => {
    if (/^-?0+$/.test(value)) check.fail(i18n.translate("denominatorZero"));
  };

  const handle = () =>
    tool.run(() => {
      const input = rows.flatMap(({ numerator, denominator }, index) => {
        const n = numerator.trim();
        const d = denominator.trim();
        check.integer(n, numeratorLabel(index));
        check.integer(d, denominatorLabel(index));
        checkDenominator(d);
        return [n, d];
      });
      return FracLcm1(input).lcmFracPrint;
    });

  const updateRow = (id, field, value) =>
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );

  const addRow = () => {
    if (rows.length >= MAX_LIST_ITEMS) return;
    const id = nextRowId.current++;
    pendingFocusId.current = id;
    setRows((current) => [...current, { id, numerator: "", denominator: "" }]);
  };

  const importBatch = () =>
    tool.run(() => {
      const field = i18n.translate("fieldFracLcm");
      check.required(batchInput, field);
      const imported = [];
      const lines = batchInput.trim().split(/\r?\n/);
      for (const [lineIndex, line] of lines.entries()) {
        if (!line.trim()) {
          check.fail(
            i18n.translate("fracBatchInvalidRow", { row: lineIndex + 1 })
          );
        }
        const values = line.includes("\t")
          ? line.split("\t").map((cell) => cell.trim())
          : check.list(line.trim(), field, {
              separator: PADDED_LIST_SEPARATOR,
              max: 2 * MAX_LIST_ITEMS,
              integer: true
            });
        if (line.includes("\t")) {
          if (values.length !== 2)
            check.fail(i18n.translate("fracPairsRequired"));
          check.integer(values[0], numeratorLabel(imported.length));
          check.integer(values[1], denominatorLabel(imported.length));
        }
        if (values.length % 2 !== 0)
          check.fail(i18n.translate("fracPairsRequired"));
        if (imported.length + values.length / 2 > MAX_LIST_ITEMS) {
          check.fail(
            i18n.translate("fracBatchTooMany", { max: MAX_LIST_ITEMS })
          );
        }
        for (let i = 0; i < values.length; i += 2) {
          checkDenominator(values[i + 1]);
          imported.push({ numerator: values[i], denominator: values[i + 1] });
        }
      }

      setRows(imported.map((row) => ({ ...row, id: nextRowId.current++ })));
      setBatchInput("");
      setBatchOpen(false);
      return null;
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("fracLcmTitle")} help="fracLcm" />
      <div className="fraction-list year-select" ref={list}>
        {rows.map(({ id, numerator, denominator }, index) => (
          <div
            className="fraction-row"
            key={id}
            ref={(element) => {
              if (element) rowElements.current.set(id, element);
              else rowElements.current.delete(id);
            }}
          >
            <div className="fraction-fields">
              <Field
                aria-label={numeratorLabel(index)}
                value={numerator}
                onChange={(event) =>
                  updateRow(id, "numerator", event.currentTarget.value)
                }
              />
              <span className="fraction-bar" aria-hidden="true" />
              <Field
                aria-label={denominatorLabel(index)}
                value={denominator}
                onChange={(event) =>
                  updateRow(id, "denominator", event.currentTarget.value)
                }
              />
            </div>
            {rows.length > 1 && (
              <RemoveRowButton
                label={i18n.translate("removeFracRow", { row: index + 1 })}
                onClick={() => {
                  const neighbor = rows[index + 1] ? index + 1 : index - 1;
                  list.current.children[neighbor]
                    .querySelector("input")
                    .focus();
                  setRows((current) => current.filter((row) => row.id !== id));
                }}
              />
            )}
          </div>
        ))}
      </div>
      <button
        type="button"
        className="link-button"
        aria-label={i18n.translate("addFracRow")}
        disabled={rows.length >= MAX_LIST_ITEMS}
        onClick={addRow}
      >
        + {i18n.translate("addFracRow")}
      </button>
      <button
        type="button"
        className="link-button"
        aria-expanded={batchOpen}
        onClick={() => setBatchOpen((open) => !open)}
      >
        {i18n.translate("pairsBatchToggle")}
      </button>
      {batchOpen ? (
        <div className="year-select">
          <label htmlFor={batchId}>{i18n.translate("fracBatchLabel")}</label>
          <p id={`${batchId}-hint`}>{i18n.translate("fracBatchHint")}</p>
          <textarea
            id={batchId}
            aria-describedby={`${batchId}-hint`}
            className="width6"
            rows={4}
            value={batchInput}
            onChange={(event) => setBatchInput(event.currentTarget.value)}
          />
          <button type="button" className="link-button" onClick={importBatch}>
            {i18n.translate("fracBatchApply")}
          </button>
        </div>
      ) : null}
      <button onClick={handle} className="button4-6">
        {i18n.translate("fracLcmButton")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionExact" />
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans">
          <p>{i18n.translate("fracLcmNote")}</p>
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
