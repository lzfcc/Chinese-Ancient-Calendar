import { useLayoutEffect, useRef, useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { Sunzi, MAX_LIST_ITEMS } from "calc/engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useI18n } from "../ui/i18n";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";
import RemoveRowButton from "./RemoveRowButton";

const DEFAULT_ROWS = [
  ["60", "130"],
  ["30", "120"],
  ["20", "110"],
  ["30", "100"],
  ["30", "60"],
  ["30", "50"],
  ["5", "25"],
  ["10", "20"]
].map(([remainder, modulus], id) => ({ id, remainder, modulus }));

export default function SunziTool() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [rows, setRows] = useState(DEFAULT_ROWS);
  const nextRowId = useRef(DEFAULT_ROWS.length);
  const rowElements = useRef(new Map());
  const pendingFocusId = useRef(null);
  const [batchOpen, setBatchOpen] = useState(false);
  const [batchInput, setBatchInput] = useState("");

  useLayoutEffect(() => {
    const id = pendingFocusId.current;
    if (id === null) return;
    rowElements.current.get(id)?.querySelector("input")?.focus();
    pendingFocusId.current = null;
  }, [rows]);

  const handle = () =>
    tool.run(() => {
      const input = rows
        .map((row, index) => {
          const rowNumber = index + 1;
          const remainder = check.integer(
            row.remainder,
            i18n.translate("sunziRemainder", { row: rowNumber })
          );
          const modulus = check.positiveInteger(
            row.modulus,
            i18n.translate("sunziModulus", { row: rowNumber })
          );
          return `${remainder},${modulus}`;
        })
        .join(";");
      const { Print, DingPrint } = Sunzi(input);
      return { Print, DingPrint };
    });

  const updateRow = (id, field, value) =>
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );

  const addRow = () => {
    if (rows.length >= MAX_LIST_ITEMS) return;
    const id = nextRowId.current++;
    pendingFocusId.current = id;
    setRows((current) => [...current, { id, remainder: "", modulus: "" }]);
  };

  const removeRow = (id) => {
    const index = rows.findIndex((row) => row.id === id);
    if (rows.length <= 1 || index < 0) return;
    pendingFocusId.current = (rows[index + 1] ?? rows[index - 1]).id;
    setRows((current) => current.filter((row) => row.id !== id));
  };

  const importBatch = () =>
    tool.run(() => {
      const text = batchInput.trim();
      if (!text) check.fail(i18n.translate("sunziBatchEmpty"));

      const lines = text.split(/\r?\n/);
      const isTsv =
        text.includes("\t") &&
        lines.every((line) => {
          const cells = line.split("\t");
          return (
            cells.length === 2 &&
            cells.every((cell) =>
              /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(cell.trim())
            )
          );
        });
      let imported;
      if (isTsv) {
        imported = lines.map((line, index) => {
          const cells = line.split("\t");
          if (!line.trim() || cells.length !== 2) {
            check.fail(
              i18n.translate("sunziBatchInvalidRow", { row: index + 1 })
            );
          }
          return {
            remainder: cells[0].trim(),
            modulus: cells[1].trim()
          };
        });
      } else {
        imported = lines.flatMap((line, lineIndex) => {
          if (!line.trim()) {
            check.fail(
              i18n.translate("sunziBatchInvalidRow", { row: lineIndex + 1 })
            );
          }

          const values = [];
          const numberPattern = /[+-]?(?:\d+(?:\.\d*)?|\.\d+)/y;
          let position = 0;
          while (position < line.length) {
            while (/\s/.test(line[position] ?? "")) position++;
            if (position === line.length) break;

            numberPattern.lastIndex = position;
            const match = numberPattern.exec(line);
            if (!match) {
              check.fail(
                i18n.translate("sunziBatchInvalidRow", {
                  row: lineIndex + 1
                })
              );
            }
            values.push(match[0]);
            position = numberPattern.lastIndex;
            if (position === line.length) break;

            const separatorStart = position;
            while (/\s/.test(line[position] ?? "")) position++;
            if (position === line.length) break;
            let punctuationCount = 0;
            while (
              position < line.length &&
              !/\s/.test(line[position]) &&
              !/[0-9.+-]/.test(line[position])
            ) {
              punctuationCount++;
              position++;
            }
            while (/\s/.test(line[position] ?? "")) position++;
            if (
              position === separatorStart ||
              punctuationCount > 1 ||
              position === line.length
            ) {
              check.fail(
                i18n.translate("sunziBatchInvalidRow", {
                  row: lineIndex + 1
                })
              );
            }
          }

          if (!values.length || values.length % 2 !== 0) {
            check.fail(
              i18n.translate("sunziBatchInvalidRow", { row: lineIndex + 1 })
            );
          }
          return Array.from({ length: values.length / 2 }, (_, index) => ({
            remainder: values[index * 2],
            modulus: values[index * 2 + 1]
          }));
        });
      }

      if (imported.length > MAX_LIST_ITEMS) {
        check.fail(
          i18n.translate("sunziBatchTooMany", { max: MAX_LIST_ITEMS })
        );
      }
      imported.forEach((row, index) => {
        const rowNumber = index + 1;
        check.integer(
          row.remainder,
          i18n.translate("sunziRemainder", { row: rowNumber })
        );
        check.positiveInteger(
          row.modulus,
          i18n.translate("sunziModulus", { row: rowNumber })
        );
      });

      setRows(
        imported.map((row) => ({
          ...row,
          id: nextRowId.current++
        }))
      );
      setBatchInput("");
      setBatchOpen(false);
      return null;
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("sunziTitle")} help="sunzi" />
      <div className="sunzi-equations">
        {rows.map((row, index) => (
          <div
            className="year-select"
            key={row.id}
            ref={(element) => {
              if (element) rowElements.current.set(row.id, element);
              else rowElements.current.delete(row.id);
            }}
          >
            <span>x ≡ </span>
            <Field
              aria-label={i18n.translate("sunziRemainder", {
                row: index + 1
              })}
              className="width3"
              value={row.remainder}
              onChange={(event) =>
                updateRow(row.id, "remainder", event.currentTarget.value)
              }
            />
            <span> (mod </span>
            <Field
              aria-label={i18n.translate("sunziModulus", {
                row: index + 1
              })}
              className="width3"
              value={row.modulus}
              onChange={(event) =>
                updateRow(row.id, "modulus", event.currentTarget.value)
              }
            />
            <span>) </span>
            <RemoveRowButton
              label={i18n.translate("removeSunziRow", {
                row: index + 1
              })}
              disabled={rows.length === 1}
              onClick={() => removeRow(row.id)}
            />
          </div>
        ))}
        <button
          type="button"
          className="link-button"
          aria-label={i18n.translate("addSunziRow")}
          disabled={rows.length >= MAX_LIST_ITEMS}
          onClick={addRow}
        >
          + {i18n.translate("addSunziRow")}
        </button>
      </div>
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
          <label htmlFor="sunzi-batch-input">
            {i18n.translate("sunziBatchLabel")}
          </label>
          <p>{i18n.translate("sunziBatchHint")}</p>
          <textarea
            id="sunzi-batch-input"
            className="width6"
            rows={4}
            value={batchInput}
            onChange={(event) => setBatchInput(event.currentTarget.value)}
          />
          <button type="button" className="link-button" onClick={importBatch}>
            {i18n.translate("sunziBatchApply")}
          </button>
        </div>
      ) : null}
      <button onClick={handle} className="button4-7">
        {i18n.translate("sunziButton")}
      </button>
      <PrecisionBadge kind="integer" note="precisionExact" />
      <Status error={tool.error} />
      {tool.output?.Print ? (
        <div className="ans">
          <p>{tool.output.Print}</p>
          <p>{tool.output.DingPrint}</p>
        </div>
      ) : null}
    </div>
  );
}
