// 界面语言（繁體中文默认、英文）的 React 部分：语言状态、切换按钮、useTranslation。
// 翻译规则与文案文件写法见 translate.js。
import { createTranslator, DEFAULT_LANGUAGE, LANGUAGES } from "./translate";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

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

const reportMissing = import.meta.env?.DEV
  ? (problem) => console.error(`[i18n] ${problem}`)
  : () => {};

// 同一组命名空间、同一语言的翻译函数只生成一次，引用稳定，可放心用作 hooks 依赖
const translators = new Map();
const getTranslator = (bundles, lang) => {
  const id = `${lang}:${bundles.map((bundle) => bundle.namespace).join("+")}`;
  if (!translators.has(id)) {
    translators.set(id, createTranslator(bundles, lang, reportMissing));
  }
  return translators.get(id);
};

/**
 * 取当前语言的翻译函数。可传多个文案包，按顺序查找，如 useTranslation(messages, commonMessages)。
 * @param {...ReturnType<typeof import("./translate").defineMessages>} bundles
 * @returns {{ t: (key: string, vars?: Record<string, unknown>) => string, lang: string }}
 */
export function useTranslation(...bundles) {
  const { lang } = useLanguage();
  return { t: getTranslator(bundles, lang), lang };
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
