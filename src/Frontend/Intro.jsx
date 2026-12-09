import { useTranslation } from "./ui/i18n";
import messages from "./Intro.messages";

const SINOCAL = "https://sinocal.sinica.edu.tw/";
const REPOSITORY = "https://github.com/lzfcc/Chinese-Ancient-Calendar";

export default function Intro() {
  const { t } = useTranslation(messages);
  return (
    <section className="home-intro">
      <h2>{t("title")}</h2>
      <p>{t("what")}</p>
      <p>
        {t("audience")} <a href={SINOCAL}>sinocal.sinica.edu.tw</a>
      </p>
      <p>
        <strong>{t("readFirst")}</strong>
      </p>
      <p>
        <a href="/docs.html">{t("docs")}</a>
        {" · "}
        <a href="/docs.html#known-issues">{t("knownIssues")}</a>
        {" · "}
        <a href="/docs.html#links">{t("links")}</a>
        {" · "}
        <a href={REPOSITORY}>{t("source")}</a>
      </p>
      <p className="note">{t("privacy")}</p>
    </section>
  );
}
