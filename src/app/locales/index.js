// 界面文字与工具说明（写法见同目录 README.md）。每个命名空间、每种语言一个 YAML 文件：
// text 为界面文字，help 为工具说明（可省略）。YAML 在构建时由 vite.config.js 的 yamlModules 转成 JS 对象。
// 共用文字、朔閏表和简介随首屏加载；其余 tab 首次打开时按需加载。
import commonZhHant from "./zh-Hant/common.yaml";
import commonEn from "./en/common.yaml";

export const COMMON = { "zh-Hant": commonZhHant.text, en: commonEn.text };

const initial = import.meta.glob("./*/{newm,intro}.yaml", {
  eager: true,
  import: "default"
});
const files = import.meta.glob(
  ["./*/*.yaml", "!./*/{common,newm,intro}.yaml"],
  { import: "default" }
);

/** 说明首尾的空行不显示（「|」与「|-」两种写法效果相同） */
const trimHelp = (help) =>
  help
    ? Object.fromEntries(
        Object.entries(help).map(([key, value]) => [
          key,
          String(value ?? "").trim()
        ])
      )
    : null;

/**
 * 加载一个命名空间的全部语言：{ text: { 语言: {…} }, help: { 语言: { 键名: 说明 } } }。
 * 没有 help 段的命名空间，help 为 null。
 * @param {string} namespace
 * @param {string[]} languages
 */
export async function loadNamespace(namespace, languages) {
  const text = {};
  const help = {};
  await Promise.all(
    languages.map(async (lang) => {
      const path = `./${lang}/${namespace}.yaml`;
      const content = initial[path] ?? (await files[path]?.());
      if (!content) throw new Error(`missing locale file ${path}`);
      text[lang] = content.text;
      if (content.help) help[lang] = trimHelp(content.help);
    })
  );
  return { text, help: Object.keys(help).length ? help : null };
}
