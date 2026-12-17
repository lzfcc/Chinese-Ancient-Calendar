// 界面文字的翻译逻辑（不依赖 React，便于测试）。React 组件中用 i18n.jsx 的 useI18n()。
//
// 文字在 src/app/locales/<语言>/<命名空间>.yaml 的 text 段（写法见 src/app/locales/README.md），由 i18n.jsx 包装成命名空间：
//   defineMessages("time", { "zh-Hant": { title: "時間", items: "{count} 項" }, en: { … } })
// 取值：translate("title")；插值：translate("calcError", { message })；复数：translate("items", { count: 3 })。
// 复数形式按 Intl.PluralRules 的类别（zero/one/two/few/many/other）取，必须有 other。
// 按钮上的语言名。网页未区分繁简（文字为繁体，作者用字自成一体），按钮只写「中」
export const LANGUAGES = { "zh-Hant": "中", en: "EN" };
export const DEFAULT_LANGUAGE = "zh-Hant";

/**
 * 把一个命名空间各语言的文字包装起来，供 createTranslator 查找。
 * @param {string} namespace 命名空间名，用于报错与测试
 * @param {Record<string, Record<string, string | Record<string, string>>>} messages 各语言的文字（JSON 文件的内容）
 */
export function defineMessages(namespace, messages) {
  return Object.freeze({ namespace, messages });
}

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
