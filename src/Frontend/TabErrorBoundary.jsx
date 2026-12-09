import React from "react";

// 懒加载的 tab 下载失败（断网、重新部署后旧文件名失效）或渲染出错时，显示提示而不是整页白屏。
export default class TabErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    console.error(error);
  }

  render() {
    if (!this.state.error) {
      return this.props.children;
    }
    return (
      <div role="alert">
        <p>此頁面載入失敗，可能是網絡問題或網站剛剛更新。</p>
        <button className="button1" onClick={() => window.location.reload()}>
          重新載入
        </button>
      </div>
    );
  }
}
