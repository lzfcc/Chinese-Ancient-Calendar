import { useId } from "react";

// 带标签的输入框。<label> 与输入框关联：点击文字可聚焦，读屏软件能读出字段名。
// 外观沿用原来的 <span>文字</span><input/> 结构，样式表中没有针对 span 的规则，替换后外观不变。
export function Field({ label, suffix, id, ...inputProps }) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <>
      {label ? <label htmlFor={inputId}>{label}</label> : null}
      <input id={inputId} {...inputProps} />
      {suffix ? <span>{suffix}</span> : null}
    </>
  );
}

// 带标签的复选框
export function Checkbox({ label, id, ...inputProps }) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <span>
      <input type="checkbox" id={inputId} {...inputProps} />
      <label htmlFor={inputId}>{label}</label>
    </span>
  );
}
