// 界面语言（繁體中文默认、英文）的 React 部分：语言状态、切换按钮、取文字的 hook。
// 文字与说明放在 src/app/locales/<语言>/<命名空间>.yaml（写法见 src/app/locales/README.md），翻译规则见 translate.js。
//
// 一个 tab 一个命名空间：tab 入口写 <TabText namespace="equation">，tab 内的组件
//   const i18n = useI18n();
//   i18n.translate("sn1Title")
// 按「本 tab → 全站共用（common）」查找；不在任何 tab 内时只查共用文字。工具说明由 ToolHeading 按键名自取。
import {
  createTranslator,
  defineMessages,
  DEFAULT_LANGUAGE,
  LANGUAGES
} from "./translate";
import { COMMON, loadNamespace } from "../../locales";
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

// 中文模式沿用 index.html 的 lang 声明（zh-Hant；韩国字形由 CSS 的 font-language-override 保留，见 docs/author-review.md R18）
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

const commonBundle = defineMessages("common", COMMON);

// 同一组命名空间、同一语言的翻译函数只生成一次，引用稳定，可放心用作 hooks 依赖
const translators = new Map();
const getTranslator = (bundles, lang) => {
  const id = `${lang}:${bundles.map((bundle) => bundle.namespace).join("+")}`;
  if (!translators.has(id)) {
    translators.set(id, createTranslator(bundles, lang, reportMissing));
  }
  return translators.get(id);
};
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

// 各命名空间的文字与说明只加载一次。未加载完时抛出 Promise，由外层 <Suspense> 显示「載入中」；
// 加载失败时保留失败状态并抛出原错误，由 TabErrorBoundary 显示「重新載入」（整页刷新，缓存随之清空）。
// 不能在失败时删除缓存项：React 收到 Promise 结束后会重新渲染，删掉后又会重新加载，永远停在「載入中」。
const namespaces = new Map();
const readNamespace = (namespace) => {
  if (!namespaces.has(namespace)) {
    const entry = { status: "pending" };
    entry.promise = loadNamespace(namespace, Object.keys(LANGUAGES)).then(
      ({ text, help }) => {
        entry.status = "done";
        entry.value = { bundle: defineMessages(namespace, text), help };
      },
      (error) => {
        entry.status = "error";
        entry.error = error;
      }
    );
    namespaces.set(namespace, entry);
  }
  const entry = namespaces.get(namespace);
  if (entry.status === "pending") throw entry.promise;
  if (entry.status === "error") throw entry.error;
  return entry.value;
};

const TabTextContext = createContext({ bundle: null, help: null });

/**
 * 声明一个 tab 的命名空间，子组件用 useI18n()、ToolHeading 取用本 tab 的文字与说明。
 * @param {object} props
 * @param {string} props.namespace 对应 src/app/locales/<语言>/<namespace>.yaml
 */
export function TabText({ namespace, children }) {
  const value = readNamespace(namespace);
  return (
    <TabTextContext.Provider value={value}>{children}</TabTextContext.Provider>
  );
}

/**
 * 当前语言与翻译函数。translate(键名, 插值) 先查本 tab 文字，再查共用文字。
 * @returns {{ translate: (key: string, vars?: Record<string, unknown>) => string, lang: string }}
 */
export function useI18n() {
  const { lang } = useLanguage();
  const { bundle } = useContext(TabTextContext);
  const translate = getTranslator(
    bundle ? [bundle, commonBundle] : [commonBundle],
    lang
  );
  return useMemo(() => ({ translate, lang }), [translate, lang]);
}

/**
 * 当前 tab 的工具说明：helpText(键名) 返回当前语言的说明，缺失时回退繁体中文；没有该键时返回空串。
 * @returns {(key: string) => string}
 */
export function useHelpText() {
  const { lang } = useLanguage();
  const { help } = useContext(TabTextContext);
  return useCallback(
    (key) => help?.[lang]?.[key] ?? help?.[DEFAULT_LANGUAGE]?.[key] ?? "",
    [help, lang]
  );
}
