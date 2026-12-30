import { Suspense, useEffect } from "react";
import { TabText, useI18n } from "./ui/i18n";

const SINOCAL = "https://sinocal.sinica.edu.tw/";
const REPOSITORY = "https://github.com/lzfcc/Chinese-Ancient-Calendar";

function IntroText() {
  const i18n = useI18n();
  // 简介是评论区之前的最后一段内容。等它挂载后再测距离，避免把加载占位当成首屏。
  useEffect(() => {
    document.dispatchEvent(new Event("intro-ready"));
  }, []);
  return (
    <section className="home-intro">
      <h2>{i18n.translate("title")}</h2>
      <p>{i18n.translate("what")}</p>
      <p>
        {i18n.translate("audience")} <a href={SINOCAL}>sinocal.sinica.edu.tw</a>
      </p>
      <p>
        <strong>{i18n.translate("readFirst")}</strong>
      </p>
      <p>
        <a href="/docs.html">{i18n.translate("docs")}</a>
        {" · "}
        <a href="/docs.html#known-issues">{i18n.translate("knownIssues")}</a>
        {" · "}
        <a href="/docs.html#links">{i18n.translate("links")}</a>
        {" · "}
        <a href={REPOSITORY}>{i18n.translate("source")}</a>
      </p>
      <p className="note">{i18n.translate("privacy")}</p>
    </section>
  );
}

// 首页简介的命名空间：文字在 src/app/locales/<语言>/intro.yaml；加载完成前不显示
export default function Intro() {
  return (
    <Suspense fallback={null}>
      <TabText namespace="intro">
        <IntroText />
      </TabText>
    </Suspense>
  );
}
