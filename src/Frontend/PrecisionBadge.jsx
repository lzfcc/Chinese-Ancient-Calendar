import { useTranslation } from "./ui/i18n";
import commonMessages from "./ui/common-messages";

// 工具按钮旁的计算方式标记，悬停（或键盘聚焦）时显示说明。
// 说明文字是否如实，见 docs/precision-audit.md 与 docs/author-review.md R16。
const DESCRIPTION_KEYS = { ".64": "badgeDecimal", "n/d": "badgeFraction" };

export default function PrecisionBadge({ kind }) {
  const { t } = useTranslation(commonMessages);
  const description = t(DESCRIPTION_KEYS[kind]);
  return (
    <span
      className="Deci64"
      title={description}
      aria-label={description}
      tabIndex={0}
    >
      {kind}
    </span>
  );
}
