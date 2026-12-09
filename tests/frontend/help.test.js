// 工具说明：每个工具标题都带说明按钮，说明文字的段落与列表格式。
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { HelpText } from "../../src/Frontend/ui/Help.jsx";
import { DEAD_FRONTEND } from "../../eslint.config.js";

const sources = import.meta.glob("../../src/Frontend/**/*.jsx", {
  eager: true,
  query: "?raw",
  import: "default"
});
const live = Object.entries(sources).filter(
  ([file]) =>
    !DEAD_FRONTEND.some((dead) => file.endsWith(dead.replace(/^src/, "")))
);

describe("工具标题", () => {
  it("都用 ToolHeading 显示，不再直接写 <h2>/<h3>/<h4>", () => {
    const raw = live
      .filter(([file]) => !/(Sqrt1|Sqrt3)\.jsx$/.test(file))
      .flatMap(([file, source]) =>
        [
          ...source.matchAll(
            /<h[234]>\{i18n\.translate\("(\w*Title)"\)\}<\/h[234]>/g
          )
        ].map((match) => `${file}: ${match[1]}`)
      );
    expect(raw).toEqual([]);
  });

  it("每个 ToolHeading 都传入说明", () => {
    const missing = live.flatMap(([file, source]) =>
      [...source.matchAll(/<ToolHeading\b[^>]*\/>/g)]
        .filter((match) => !/\bhelp=/.test(match[0]))
        .map((match) => `${file}: ${match[0]}`)
    );
    expect(missing).toEqual([]);
  });
});

describe("HelpText", () => {
  const render = (text) =>
    renderToStaticMarkup(createElement(HelpText, { text }));

  it("空行分段，全部以「- 」开头的段落显示为列表，段内换行保留", () => {
    expect(render("第一段\n續行\n\n- 甲\n- 乙\n\n末段")).toBe(
      "<p>第一段<br/>續行</p><ul><li>甲</li><li>乙</li></ul><p>末段</p>"
    );
  });

  it("混有普通行的段落不当作列表", () => {
    expect(render("說明：\n- 甲")).toBe("<p>說明：<br/>- 甲</p>");
  });
});
