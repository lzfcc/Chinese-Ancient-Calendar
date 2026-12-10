import React from "react";
import { useI18n } from "./ui/i18n";

function LoadFailed() {
  const i18n = useI18n();
  return (
    <div role="alert">
      <p>{i18n.translate("loadFailed")}</p>
      <button className="button1" onClick={() => window.location.reload()}>
        {i18n.translate("reload")}
      </button>
    </div>
  );
}

// 懒加载的 tab 下载失败（断网、重新部署后旧文件名失效）或渲染出错时，显示提示而不是整页白屏。
// 错误边界只能用 class 组件实现。
export default class TabErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    console.error(error);
  }

  render() {
    return this.state.error ? <LoadFailed /> : this.props.children;
  }
}
