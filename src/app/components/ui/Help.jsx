import { useId, useState } from "react";
import { useHelpText, useI18n } from "./i18n";

// 工具说明：标题后的「?」按钮，点击在标题下方展开说明，再点收起。
// 不用悬浮提示：手机无法悬停，说明里有公式和例子，展开后可一边看一边填。
//
// 说明文字写在 src/app/locales/<语言>/<命名空间>.yaml 的 help 段（每个工具一个键），由 tab 入口的 <TabText> 加载，组件只传键名。格式（作者可直接编辑）：
//   空行分段；一段中每行以「- 」开头时显示为列表；其余换行照原样显示。

/** 把说明文字分成段落与列表 */
export function HelpText({ text }) {
  const blocks = String(text ?? "")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
  return blocks.map((block, index) => {
    const lines = block.split("\n").map((line) => line.trim());
    if (lines.every((line) => line.startsWith("- "))) {
      return (
        <ul key={index}>
          {lines.map((line, i) => (
            <li key={i}>{line.slice(2)}</li>
          ))}
        </ul>
      );
    }
    return (
      <p key={index}>
        {lines.flatMap((line, i) => (i ? [<br key={i} />, line] : [line]))}
      </p>
    );
  });
}

/**
 * 说明的展开状态。返回按钮与说明面板，由调用方决定放在哪里。
 * 按钮的可读名称统一为「說明」，不含工具名，以免与同名输入框混淆（按名称查找输入框时会同时命中按钮）；
 * 工具名放在悬停提示中，有标题时再用 aria-describedby 关联标题，读屏软件会读出所属工具。
 * @param {string} [helpKey] 本 tab 说明文案中的键名；为空或找不到说明时不显示按钮
 * @param {string} [title] 工具名，用于悬停提示「×× 說明」
 * @param {string} [describedBy] 标题元素的 id
 */
export function useHelp(helpKey, title, describedBy) {
  const i18n = useI18n();
  const helpText = useHelpText();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const help = helpKey ? helpText(helpKey) : "";
  if (!help) return { button: null, panel: null };
  const tooltip =
    typeof title === "string" && title
      ? i18n.translate("helpFor", { title })
      : i18n.translate("helpGeneric");
  const button = (
    <button
      type="button"
      className={"help-toggle" + (open ? " active" : "")}
      aria-expanded={open}
      aria-controls={panelId}
      aria-label={i18n.translate("helpGeneric")}
      aria-describedby={describedBy}
      title={tooltip}
      onClick={() => setOpen((value) => !value)}
    >
      ?
    </button>
  );
  const panel = (
    // 收起时不渲染内容：避免隐藏的说明文字被页面查找或测试误命中
    <div id={panelId} className="tool-help" hidden={!open}>
      {open ? <HelpText text={help} /> : null}
    </div>
  );
  return { button, panel };
}

/**
 * 工具标题，后带说明按钮；说明展开在标题下方。
 * @param {object} props
 * @param {"h2" | "h3" | "h4"} [props.as]
 * @param {import("react").ReactNode} props.title
 * @param {string} [props.help] 说明的键名（本 tab 的 YAML 文件 help 段中的键）
 */
export function ToolHeading({ as: Tag = "h3", title, help }) {
  const headingId = useId();
  const { button, panel } = useHelp(help, title, headingId);
  return (
    <>
      <Tag id={headingId}>
        {title}
        {button}
      </Tag>
      {panel}
    </>
  );
}
