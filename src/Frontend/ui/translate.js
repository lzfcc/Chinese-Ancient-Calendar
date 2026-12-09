// 界面文字的翻译逻辑（不依赖 React，便于测试）。React 组件中用 i18n.jsx 的 useTranslation。
//
// 文案文件写法（每个 tab 一个命名空间）：
//   export default defineMessages("time", {
//     "zh-Hant": { title: "時間", items: "{count} 項" },
//     en: { title: "Time", items: { one: "{count} item", other: "{count} items" } }
//   });
// 取值：t("title")；插值：t("calcError", { message })；复数：t("items", { count: 3 })。
// 复数形式按 Intl.PluralRules 的类别（zero/one/two/few/many/other）取，必须有 other。
// tests/frontend/i18n.test.js 检查：两种语言的键一一对应、占位符一致、代码中用到的键都存在、没有多余的键。

export const LANGUAGES = { "zh-Hant": "繁", en: "EN" };
export const DEFAULT_LANGUAGE = "zh-Hant";

const BUNDLE = Symbol("messages");

/**
 * 声明一个命名空间的文案。
 * @param {string} namespace 命名空间名，用于报错与测试
 * @param {Record<string, Record<string, string | Record<string, string>>>} messages 各语言的文案
 */
export function defineMessages(namespace, messages) {
  return Object.freeze({ [BUNDLE]: true, namespace, messages });
}

export const isMessageBundle = (value) => Boolean(value?.[BUNDLE]);

const pluralRules = new Map();
const pluralCategory = (lang, count) => {
  if (!pluralRules.has(lang)) pluralRules.set(lang, new Intl.PluralRules(lang));
  return pluralRules.get(lang).select(count);
};

/** 文案中 {name} 形式的占位符名 */
export const placeholders = (text) =>
  [...String(text).matchAll(/\{(\w+)\}/g)].map((match) => match[1]);

/**
 * 生成翻译函数。按 bundles 顺序查找键；当前语言缺失时回退到繁体中文。
 * 找不到键或缺少插值变量时调用 onMissing（开发环境下在控制台报错），并原样显示键名或占位符。
 * @param {ReturnType<typeof defineMessages>[]} bundles
 * @param {string} lang
 * @param {(problem: string) => void} [onMissing]
 */
export function createTranslator(bundles, lang, onMissing = () => {}) {
  const lookup = (key) => {
    for (const language of [lang, DEFAULT_LANGUAGE]) {
      for (const bundle of bundles) {
        const value = bundle.messages[language]?.[key];
        if (value !== undefined) return { value, language };
      }
    }
    return null;
  };
  const names = () => bundles.map((bundle) => bundle.namespace).join(", ");

  return (key, vars = {}) => {
    const found = lookup(key);
    if (!found) {
      onMissing(`missing key "${key}" in [${names()}]`);
      return key;
    }
    let text = found.value;
    if (typeof text === "object") {
      if (typeof vars.count !== "number") {
        onMissing(`plural key "${key}" needs a numeric count`);
      }
      text =
        text[pluralCategory(found.language, vars.count ?? 0)] ?? text.other;
    }
    return text.replace(/\{(\w+)\}/g, (match, name) => {
      if (name in vars) return String(vars[name]);
      onMissing(`missing value for {${name}} in "${key}"`);
      return match;
    });
  };
}
