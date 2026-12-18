import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Newm from "./Newm";
import Intro from "./Intro";
import TabErrorBoundary from "./TabErrorBoundary";
import { LanguageSwitch, useI18n } from "./ui/i18n";

// 首屏的朔閏表直接加载；其余 tab 首次点开时才下载，避免首屏加载全部计算模块与数据表
const Modern = lazy(() => import("./Modern"));
const Ephemeris = lazy(() => import("./Ephemeris"));
const Congruence = lazy(() => import("./Congruence"));
const Equation = lazy(() => import("./Equation"));
const Astronomy = lazy(() => import("./Astronomy"));
const Time = lazy(() => import("./Time"));
const Guqin = lazy(() => import("./Guqin"));

const TABS = [
  { id: "newm", titleKey: "tabNewm", fullKey: "tabNewmFull", Component: Newm },
  {
    id: "ephemeris",
    titleKey: "tabEphemeris",
    fullKey: "tabEphemerisFull",
    Component: Ephemeris
  },
  {
    id: "modern",
    titleKey: "tabModern",
    fullKey: "tabModernFull",
    Component: Modern
  },
  {
    id: "astronomy",
    titleKey: "tabAstronomy",
    fullKey: "tabAstronomyFull",
    Component: Astronomy
  },
  {
    id: "congruence",
    titleKey: "tabCongruence",
    fullKey: "tabCongruenceFull",
    Component: Congruence
  },
  {
    id: "equation",
    titleKey: "tabEquation",
    fullKey: "tabEquationFull",
    Component: Equation
  },
  { id: "time", titleKey: "tabTime", fullKey: "tabTimeFull", Component: Time },
  {
    id: "guqin",
    titleKey: "tabGuqin",
    fullKey: "tabGuqinFull",
    Component: Guqin
  }
];

export default function App() {
  const i18n = useI18n();
  const [activeTab, setActiveTab] = useState(0);
  // 访问过的 tab 保持挂载，切换 tab 不丢失已填写的内容与结果
  const [visitedTabs, setVisitedTabs] = useState([0]);
  const appRef = useRef(null);
  const tabRefs = useRef([]);

  // 封面标题与网页标题在 index.html 中（React 之外），随语言切换同步更新
  useEffect(() => {
    const set = (selector, text) => {
      const el = document.querySelector(selector);
      if (el) el.textContent = text;
    };
    set(".cover h1", i18n.translate("coverTitle"));
    set(".cover h2", i18n.translate("siteSubtitle"));
    document.title = i18n.translate("siteTitle");
  }, [i18n]);

  const select = (index, focus = false) => {
    // 标签栏吸顶后，用未吸顶的容器定位，避免新内容被标签栏遮住。
    const app = appRef.current;
    if (index !== activeTab && app && app.getBoundingClientRect().top < 0) {
      app.scrollIntoView({ block: "start", behavior: "instant" });
    }
    setActiveTab(index);
    setVisitedTabs((visited) =>
      visited.includes(index) ? visited : [...visited, index]
    );
    if (focus) tabRefs.current[index]?.focus();
  };

  // 键盘操作：左右方向键切换，Home/End 到首尾，Enter/空格选中
  const onKeyDown = (event, index) => {
    const last = TABS.length - 1;
    const moves = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last
    };
    if (event.key in moves) {
      event.preventDefault();
      select(moves[event.key], true);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      select(index);
    }
  };

  return (
    <div className="App" ref={appRef}>
      <span className="section-select-container">
        <span role="tablist" aria-label={i18n.translate("tabs")}>
          {TABS.map(({ id, titleKey, fullKey }, index) => (
            <span
              key={id}
              ref={(el) => (tabRefs.current[index] = el)}
              id={`tab-${id}`}
              role="tab"
              title={i18n.translate(fullKey)}
              tabIndex={activeTab === index ? 0 : -1}
              aria-selected={activeTab === index}
              aria-controls={`panel-${id}`}
              className={
                "section-select" + (activeTab === index ? " active" : "")
              }
              onClick={() => select(index)}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              {i18n.translate(titleKey)}
            </span>
          ))}
        </span>
      </span>
      {/* 语言切换放在页面右上角，不与功能 tab 混在一起 */}
      {createPortal(<LanguageSwitch />, document.body)}
      <div>
        {TABS.map(({ id, Component }, index) =>
          visitedTabs.includes(index) ? (
            <div
              key={id}
              id={`panel-${id}`}
              role="tabpanel"
              aria-labelledby={`tab-${id}`}
              className="App-main"
              style={{ display: activeTab === index ? "block" : "none" }}
            >
              <TabErrorBoundary>
                <Suspense fallback={<p>{i18n.translate("loading")}</p>}>
                  <Component />
                </Suspense>
              </TabErrorBoundary>
            </div>
          ) : null
        )}
      </div>
      <Intro />
    </div>
  );
}
