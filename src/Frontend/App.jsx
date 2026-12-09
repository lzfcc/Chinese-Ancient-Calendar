import React, { Suspense, lazy } from "react";
import Newm from "./Newm";
import TabErrorBoundary from "./TabErrorBoundary";

// 首屏的朔閏表直接加载；其余 tab 首次点开时才下载，避免首屏加载全部计算模块与数据表
const Modern = lazy(() => import("./Modern"));
const Ephemeris = lazy(() => import("./Ephemeris"));
const Congruence = lazy(() => import("./Congruence"));
const Equation = lazy(() => import("./Equation"));
const Astronomy = lazy(() => import("./Astronomy"));
const Time = lazy(() => import("./Time"));
const Guqin = lazy(() => import("./Guqin"));

export default class App extends React.Component {
  constructor(props) {
    super(props);
    this.tabs = [
      { title: "朔閏表", Component: Newm },
      { title: "曆書", Component: Ephemeris },
      { title: "現代曆表", Component: Modern },
      { title: "天文", Component: Astronomy },
      { title: "同餘", Component: Congruence },
      { title: "招差", Component: Equation },      
      { title: "時間", Component: Time },
      { title: "琴律", Component: Guqin },
    ];
    this.state = {
      activeTab: 0,
      visitedTabs: [0],
    };
  }
  // 保持其他tab的数据：访问过的 tab 保持挂载，只切换显示
  onTabClick = (index) => {
    if (this.state.activeTab !== index) {
      this.setState(({ visitedTabs }) => ({
        activeTab: index,
        visitedTabs: visitedTabs.includes(index)
          ? visitedTabs
          : [...visitedTabs, index],
        // 不重置output和loading
      }));
    }
  };

  renderTabs() {
    return (
      <span className="section-select-container">
        {this.tabs.map(({ title }, index) => (
          <span
            key={index}
            className={
              "section-select" +
              (this.state.activeTab === index ? " active" : "")
            }
            onClick={() => this.onTabClick(index)}
          >
            {title}
          </span>
        ))}
      </span>
    );
  }
  renderTabContent() {
    const { activeTab, visitedTabs } = this.state;
    const tabComponents = this.tabs.map(({ title, Component }, index) =>
      visitedTabs.includes(index) ? (
        <div className="App-main"
          style={{ display: activeTab === index ? "block" : "none" }}
          key={title}
        >
          <TabErrorBoundary>
            <Suspense fallback={<p>載入中……</p>}>
              <Component />
            </Suspense>
          </TabErrorBoundary>
        </div>
      ) : null
    );
    return <div>{tabComponents}</div>;
  }
  render() {
    return (
      <div className="App">
        {this.renderTabs()}
        {this.renderTabContent()}
      </div>
    );
  }
}
