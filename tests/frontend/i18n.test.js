// 界面文案的一致性检查与翻译函数的单元测试。
// 文案写法见 src/Frontend/ui/translate.js。
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  LANGUAGES,
  createTranslator,
  defineMessages,
  isMessageBundle,
  placeholders
} from "../../src/Frontend/ui/translate.js";

const bundleModules = import.meta.glob("../../src/Frontend/**/*messages.js", {
  eager: true,
  import: "default"
});
const sources = import.meta.glob("../../src/Frontend/**/*.{js,jsx}", {
  eager: true,
  query: "?raw",
  import: "default"
});

const strip = (file) => file.replace(/\.(js|jsx)$/, "");
const bundles = Object.entries(bundleModules).map(([file, bundle]) => ({
  file,
  bundle
}));
const bundleByFile = new Map(bundles.map((b) => [strip(b.file), b]));

// 每个源文件 import 了哪些文案文件
const importsOf = (file, source) =>
  [...source.matchAll(/import\s+\w+\s+from\s+"(\.[^"]+messages)(\.js)?"/g)]
    .map((match) =>
      bundleByFile.get(
        strip(path.posix.join(path.posix.dirname(file), match[1]))
      )
    )
    .filter(Boolean);
// 去掉注释，避免说明文字中的示例被当作代码
const stripComments = (code) =>
  code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const files = Object.entries(sources)
  .map(([file, raw]) => [file, stripComments(raw)])
  .map(([file, source]) => ({
    file,
    source,
    dir: path.posix.dirname(file),
    imports: importsOf(file, source)
  }));

const textPlaceholders = (value) =>
  [
    ...new Set(
      (typeof value === "object" ? Object.values(value) : [value]).flatMap(
        placeholders
      )
    )
  ].sort();

describe("文案文件", () => {
  it("都用 defineMessages 声明，命名空间不重复", () => {
    for (const { file, bundle } of bundles) {
      expect(isMessageBundle(bundle), file).toBe(true);
    }
    const names = bundles.map(({ bundle }) => bundle.namespace);
    expect(new Set(names).size).toBe(names.length);
  });

  for (const { file, bundle } of bundles) {
    describe(bundle.namespace, () => {
      const [base, ...others] = Object.keys(LANGUAGES);

      it("只包含支持的语言", () => {
        expect(Object.keys(bundle.messages).sort()).toEqual(
          Object.keys(LANGUAGES).sort()
        );
      });

      it("各语言的键一一对应", () => {
        for (const lang of others) {
          expect(
            Object.keys(bundle.messages[lang]).sort(),
            `${file} ${lang}`
          ).toEqual(Object.keys(bundle.messages[base]).sort());
        }
      });

      it("文案为非空字符串或带 other 的复数形式，各语言占位符一致", () => {
        for (const [key, value] of Object.entries(bundle.messages[base])) {
          for (const lang of Object.keys(LANGUAGES)) {
            const text = bundle.messages[lang][key];
            if (typeof text === "object") {
              expect(text.other, `${key} (${lang}) 缺少 other`).toBeTypeOf(
                "string"
              );
            } else {
              expect(typeof text, `${key} (${lang})`).toBe("string");
            }
            expect(textPlaceholders(text), `${key} (${lang}) 的占位符`).toEqual(
              textPlaceholders(value)
            );
          }
        }
      });

      it("没有用不到的键", () => {
        // 引用该文案的文件及其同目录文件中，键须以字符串字面量出现（含动态取值时写在配置里的键）
        const dirs = new Set(
          files
            .filter((f) => f.imports.some((b) => b.bundle === bundle))
            .map((f) => f.dir)
        );
        const code = files
          .filter((f) => dirs.has(f.dir) && !f.file.endsWith("messages.js"))
          .map((f) => f.source)
          .join("\n");
        const unused = Object.keys(bundle.messages[base]).filter(
          (key) =>
            !new RegExp(
              `["'\`]${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'\`]`
            ).test(code)
        );
        expect(unused).toEqual([]);
      });
    });
  }
});

describe("代码中用到的键", () => {
  it("都能在该文件可用的文案中找到", () => {
    const missing = [];
    for (const { file, source, dir, imports } of files) {
      // 只接收 t 参数、自己不 import 文案的辅助文件，按同目录引用的文案检查
      const available = imports.length
        ? imports
        : files.filter((f) => f.dir === dir).flatMap((f) => f.imports);
      for (const [, key] of source.matchAll(
        /\bt[a-z]?\(\s*["']([^"']+)["']/g
      )) {
        if (
          !available.some(({ bundle }) => key in bundle.messages["zh-Hant"])
        ) {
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
    const t = createTranslator([own, common], "en");
    expect(t("hello", { name: "Li" })).toBe("Hello, Li");
    expect(t("cancel")).toBe("Cancel");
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
    const t = createTranslator([own], "en", (p) => problems.push(p));
    expect(t("nope")).toBe("nope");
    expect(t("hello")).toBe("Hello, {name}");
    expect(problems).toEqual([
      'missing key "nope" in [own]',
      'missing value for {name} in "hello"'
    ]);
  });
});
