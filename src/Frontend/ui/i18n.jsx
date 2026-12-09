// 界面语言：繁體中文（默认）与英文。只翻译界面外壳；计算结果来自 src/Cal，保持中文。
// 用法：const t = useT(messages); t("key", { name: "…" })
// messages 形如 { "zh-Hant": { key: "…" }, en: { key: "…" } }；英文缺失时回退到中文。
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

export const LANGUAGES = { "zh-Hant": "繁", en: "EN" };
const DEFAULT_LANGUAGE = "zh-Hant";
const STORAGE_KEY = "lang";

const LanguageContext = createContext({
  lang: DEFAULT_LANGUAGE,
  setLang: () => {}
});

const readSavedLanguage = () => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved in LANGUAGES ? saved : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
};

// 中文模式沿用 index.html 原有的 lang 声明（作者有意设为 ko-KR，见 docs/author-review.md R18）
const originalHtmlLang =
  typeof document === "undefined" ? "" : document.documentElement.lang;

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readSavedLanguage);

  const setLang = useCallback((next) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // 隐私模式等情况下无法保存，忽略
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "en" ? "en" : originalHtmlLang;
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);

const interpolate = (text, vars) =>
  vars
    ? text.replace(/\{(\w+)\}/g, (match, name) =>
        name in vars ? String(vars[name]) : match
      )
    : text;

export function useT(messages) {
  const { lang } = useLanguage();
  return useCallback(
    (key, vars) => {
      const text =
        messages[lang]?.[key] ?? messages[DEFAULT_LANGUAGE]?.[key] ?? key;
      return interpolate(text, vars);
    },
    [messages, lang]
  );
}

export function LanguageSwitch() {
  const { lang, setLang } = useLanguage();
  return (
    <span className="language-switch" role="group" aria-label="Language / 語言">
      {Object.entries(LANGUAGES).map(([code, label]) => (
        <button
          key={code}
          type="button"
          className={code === lang ? "active" : ""}
          aria-pressed={code === lang}
          onClick={() => setLang(code)}
        >
          {label}
        </button>
      ))}
    </span>
  );
}
