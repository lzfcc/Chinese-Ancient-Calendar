import { useId, useState } from "react";
import { useI18n } from "./ui/i18n";

// 工具按钮旁的计算方式小印，可展开说明。
// note 为本 tab 文案中的键，如实说明该工具哪些结果精确、哪些经过浮点数（docs/precision-audit.md、author-review R16）；
// 没有 note 时显示通用说明。
const DESCRIPTION_KEYS = {
  ".64": "badgeDecimal",
  "n/d": "badgeFraction",
  integer: "badgeInteger"
};

export default function PrecisionBadge({ kind, note }) {
  const i18n = useI18n();
  const [open, setOpen] = useState(false);
  const descriptionId = useId();
  const isFraction = kind === "n/d";
  const isInteger = kind === "integer";
  const description = i18n.translate(note ?? DESCRIPTION_KEYS[kind]);
  return (
    <>
      <button
        type="button"
        className="Deci64 precision-seal"
        aria-label={i18n.translate(
          isFraction
            ? "fractionPrecisionHelp"
            : isInteger
              ? "integerPrecisionHelp"
              : "decimalPrecisionHelp"
        )}
        aria-expanded={open}
        aria-controls={descriptionId}
        title={open ? undefined : description}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) setOpen(false);
        }}
      >
        <svg viewBox="0 0 36 24" aria-hidden="true">
          {isInteger ? (
            <text x="18" y="16" fontSize="12" fontWeight="bold">
              123
            </text>
          ) : isFraction ? (
            <g fontSize="13" fontStyle="italic">
              <text x="18" y="10">
                a
              </text>
              <path d="M9 12H27" />
              <text x="18" y="22">
                b
              </text>
            </g>
          ) : (
            <>
              <text x="18" y="13.5" fontSize="14" fontWeight="bold">
                .000
              </text>
              <path d="M3 17H33M3 17v5m3-5v2m3-2v2m3-2v2m3-2v2m3-2v5m3-5v2m3-2v2m3-2v2m3-2v2m3-2v5" />
            </>
          )}
        </svg>
      </button>
      <span className="precision-note" id={descriptionId} hidden={!open}>
        {open ? description : null}
      </span>
    </>
  );
}
