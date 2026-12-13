import { useI18n } from "./ui/i18n";

// 工具按钮旁的计算方式标记，悬停（或键盘聚焦）时显示说明。
// note 为本 tab 文案中的键，如实说明该工具哪些结果精确、哪些经过浮点数（docs/precision-audit.md、author-review R16）；
// 没有 note 时显示通用说明。
const DESCRIPTION_KEYS = { ".64": "badgeDecimal", "n/d": "badgeFraction" };

export default function PrecisionBadge({ kind, note }) {
  const i18n = useI18n();
  const description = i18n.translate(note ?? DESCRIPTION_KEYS[kind]);
  return (
    <span
      className="Deci64"
      title={description}
      tabIndex={0}
    >
      {kind}
    </span>
  );
}
