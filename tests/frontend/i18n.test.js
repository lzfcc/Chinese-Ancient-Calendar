// 界面文字与工具说明的一致性检查，以及翻译函数的单元测试。
// 每个命名空间、每种语言一个 src/app/locales/<语言>/<命名空间>.yaml：text 为界面文字，help 为工具说明（写法见 src/app/locales/README.md）。
// 命名空间 = tab：tab 目录下的文件（及朔閏表、曆書、首页简介的入口文件）用本命名空间的文字，再由 common 兜底；
// 其余文件（ui/、App 等）只用 common。
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  LANGUAGES,
  createTranslator,
  defineMessages,
  placeholders
} from "../../src/app/components/ui/translate.js";

const LANGS = Object.keys(LANGUAGES);
const [BASE] = LANGS;

// YAML 由 vite.config.js 的 yamlModules 转成对象；另读原文，检查写法
const localeFiles = import.meta.glob("../../src/app/locales/*/*.yaml", {
  eager: true,
  import: "default"
});
const localeSources = import.meta.glob("../../src/app/locales/*/*.yaml", {
  eager: true,
  query: "?raw",
  import: "default"
});
const sources = import.meta.glob("../../src/app/components/**/*.{js,jsx}", {
  eager: true,
  query: "?raw",
  import: "default"
});

const parts = (file) => ({
  lang: path.posix.basename(path.posix.dirname(file)),
  namespace: path.posix.basename(file, ".yaml")
});
// { 命名空间: { 语言: 内容 } }
const text = {};
const help = {};
for (const [file, content] of Object.entries(localeFiles)) {
  const { lang, namespace } = parts(file);
  (text[namespace] ??= {})[lang] = content.text;
  if (content.help) {
    (help[namespace] ??= {})[lang] = Object.fromEntries(
      Object.entries(content.help).map(([key, value]) => [
        key,
        typeof value === "string" ? value.trim() : value
      ])
    );
  }
}
const ROOT = "../../src/app/components";
const ROOT_NAMESPACES = {
  "Newm.jsx": "newm",
  "Ephemeris.jsx": "ephemeris",
  "Intro.jsx": "intro"
};
const namespaceOf = (file) => {
  const dir = path.posix.dirname(file);
  if (dir === ROOT) return ROOT_NAMESPACES[path.posix.basename(file)] ?? null;
  if (path.posix.dirname(dir) === ROOT) {
    const namespace = path.posix.basename(dir).toLowerCase();
    if (namespace in text) return namespace;
  }
  return null;
};

// 去掉注释，避免说明文字中的示例被当作代码
const stripComments = (code) =>
  code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const files = Object.entries(sources).map(([file, raw]) => ({
  file,
  source: stripComments(raw),
  namespace: namespaceOf(file)
}));
const codeOf = (namespace) =>
  files
    .filter((f) => namespace === "common" || f.namespace === namespace)
    .map((f) => f.source)
    .join("\n");
const quoted = (code, key) =>
  new RegExp(`["'\`]${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'\`]`).test(
    code
  );

const textPlaceholders = (value) =>
  [
    ...new Set(
      (typeof value === "object" ? Object.values(value) : [value]).flatMap(
        placeholders
      )
    )
  ].sort();

describe("文字文件（YAML）", () => {
  for (const [file, content] of Object.entries(localeFiles)) {
    const name = file.replace("../../", "");
    it(`${name} 只有 text 与 help 两段，说明都是文字`, () => {
      expect(
        Object.keys(content).filter((key) => !["text", "help"].includes(key))
      ).toEqual([]);
      expect(content.text).toBeTypeOf("object");
      for (const [key, value] of Object.entries(content.help ?? {})) {
        expect(value, key).toBeTypeOf("string");
      }
    });

    // 首尾的空格（含全角空格、不换行空格）用于排版；不加引号时编辑器或 Prettier 会把行尾的删掉
    it(`${name} 首尾带空白的文字都加了引号`, () => {
      const lines = localeSources[file].split("\n");
      const unquoted = Object.entries(content.text)
        .flatMap(([key, value]) =>
          (typeof value === "string" ? [value] : Object.values(value)).map(
            (item) => [key, item]
          )
        )
        .filter(([, item]) => /^[\s\u3000]|[\s\u3000]$/.test(item))
        .filter(([key]) =>
          lines.some((line) =>
            new RegExp(`^\\s+${key}:\\s*[^"'\\s]`).test(line)
          )
        )
        .map(([key]) => key);
      expect(unquoted).toEqual([]);
    });
  }
});
describe("界面文字", () => {
  it("有共用命名空间 common", () => {
    expect(Object.keys(text)).toContain("common");
  });

  for (const [namespace, languages] of Object.entries(text)) {
    describe(namespace, () => {
      it("每种语言各有一个文件", () => {
        expect(Object.keys(languages).sort()).toEqual([...LANGS].sort());
      });

      it("各语言的键一一对应", () => {
        for (const lang of LANGS) {
          expect(Object.keys(languages[lang]).sort(), lang).toEqual(
            Object.keys(languages[BASE]).sort()
          );
        }
      });

      it("文字为非空字符串或带 other 的复数形式，各语言占位符一致", () => {
        for (const [key, value] of Object.entries(languages[BASE])) {
          for (const lang of LANGS) {
            const value2 = languages[lang][key];
            if (typeof value2 === "object") {
              expect(value2.other, `${key} (${lang}) 缺少 other`).toBeTypeOf(
                "string"
              );
            } else {
              expect(typeof value2, `${key} (${lang})`).toBe("string");
            }
            expect(
              textPlaceholders(value2),
              `${key} (${lang}) 的占位符`
            ).toEqual(textPlaceholders(value));
          }
        }
      });

      it("没有用不到的键（须在本命名空间的代码中以字符串出现）", () => {
        const code = codeOf(namespace);
        const unused = Object.keys(languages[BASE]).filter(
          (key) => !quoted(code, key)
        );
        expect(unused).toEqual([]);
      });

      if (namespace !== "common") {
        it("键不与 common 重名（重名会静默覆盖共用文字）", () => {
          const clashes = Object.keys(languages[BASE]).filter(
            (key) => key in text.common[BASE]
          );
          expect(clashes).toEqual([]);
        });
      }
    });
  }
});

describe("工具说明", () => {
  for (const [namespace, languages] of Object.entries(help)) {
    describe(namespace, () => {
      it("每种语言都有说明", () => {
        expect(text).toHaveProperty(namespace);
        expect(Object.keys(languages).sort()).toEqual([...LANGS].sort());
      });

      it("各语言的小节一一对应，且内容不为空", () => {
        for (const lang of LANGS) {
          expect(Object.keys(languages[lang]).sort(), lang).toEqual(
            Object.keys(languages[BASE]).sort()
          );
          for (const [key, body] of Object.entries(languages[lang])) {
            expect(body.length, `${key} (${lang})`).toBeGreaterThan(0);
          }
        }
      });

      it("没有用不到的说明", () => {
        const code = codeOf(namespace);
        expect(
          Object.keys(languages[BASE]).filter((key) => !quoted(code, key))
        ).toEqual([]);
      });
    });
  }
});

describe("代码", () => {
  it("TabText 的命名空间都有对应文件，且与所在目录一致", () => {
    const problems = files.flatMap(({ file, source, namespace }) =>
      [...source.matchAll(/<TabText namespace="(\w+)"/g)]
        .map((match) => match[1])
        .filter((name) => !(name in text) || name !== namespace)
        .map((name) => `${file}: ${name}`)
    );
    expect(problems).toEqual([]);
  });

  it("用到的键都在本命名空间或 common 中", () => {
    const missing = [];
    for (const { file, source, namespace } of files) {
      const available = [text.common[BASE], text[namespace]?.[BASE] ?? {}];
      for (const [, key] of source.matchAll(
        /\btranslate\(\s*["']([^"']+)["']/g
      )) {
        if (!available.some((messages) => key in messages)) {
          missing.push(`${file}: ${key}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("工具说明的键都在本命名空间的说明中", () => {
    const missing = [];
    for (const { file, source, namespace } of files) {
      for (const match of source.matchAll(
        /\bhelp="(\w+)"|\buseHelp\(\s*"(\w+)"/g
      )) {
        const key = match[1] ?? match[2];
        if (!(key in (help[namespace]?.[BASE] ?? {}))) {
          missing.push(`${file}: ${key}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });
});

describe("createTranslator", () => {
  const own = defineMessages("own", {
    "zh-Hant": {
      hello: "你好，{name}",
      onlyZh: "只有中文",
      items: "{count} 項"
    },
    en: {
      hello: "Hello, {name}",
      items: { one: "{count} item", other: "{count} items" }
    }
  });
  const common = defineMessages("common", {
    "zh-Hant": { cancel: "取消", hello: "不應取到" },
    en: { cancel: "Cancel", hello: "Should not be used" }
  });

  it("按顺序查找多个文案包并插值", () => {
    const translate = createTranslator([own, common], "en");
    expect(translate("hello", { name: "Li" })).toBe("Hello, Li");
    expect(translate("cancel")).toBe("Cancel");
  });

  it("按语言选复数形式", () => {
    const en = createTranslator([own], "en");
    expect(en("items", { count: 1 })).toBe("1 item");
    expect(en("items", { count: 3 })).toBe("3 items");
    expect(createTranslator([own], "zh-Hant")("items", { count: 3 })).toBe(
      "3 項"
    );
  });

  it("当前语言缺失时回退到繁体中文", () => {
    expect(createTranslator([own], "en")("onlyZh")).toBe("只有中文");
  });

  it("缺键、缺插值变量时报告并原样显示", () => {
    const problems = [];
    const translate = createTranslator([own], "en", (p) => problems.push(p));
    expect(translate("nope")).toBe("nope");
    expect(translate("hello")).toBe("Hello, {name}");
    expect(problems).toEqual([
      'missing key "nope" in [own]',
      'missing value for {name} in "hello"'
    ]);
  });
});
