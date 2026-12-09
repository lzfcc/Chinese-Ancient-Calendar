// 提交前对暂存文件执行 eslint --fix 与 prettier。
// 只处理新代码与已改写的前端文件，避免对旧文件整文件重排版（与作者的提交冲突）。
import { DEAD_FRONTEND, MODERNIZED_FRONTEND } from "./eslint.config.js";

const CODE = [
  "src/core/**",
  "src/engine/**",
  "tests/**",
  "scripts/**",
  ...MODERNIZED_FRONTEND
];

// 把本项目用到的简单 glob（**、*、{a,b}）转成正则
const toRegExp = (glob) =>
  new RegExp(
    "^" +
      glob
        .replace(/[.+^$()|[\]\\]/g, "\\$&")
        .replace(
          /\{([^}]+)\}/g,
          (_, alts) => "(" + alts.split(",").join("|") + ")"
        )
        .replace(/\*\*\/?/g, "<GLOBSTAR>")
        .replace(/\*/g, "[^/]*")
        .replace(/<GLOBSTAR>/g, ".*") +
      "$"
  );
const matches = (file, globs) =>
  globs.some((glob) => toRegExp(glob).test(file));

const isCode = (file) =>
  /\.(m?js|jsx)$/.test(file) &&
  matches(file, CODE) &&
  !matches(file, DEAD_FRONTEND);
const isDoc = (file) =>
  /\.(md|json)$/.test(file) && matches(file, ["docs/**", ...CODE]);

const quote = (files) => files.map((f) => JSON.stringify(f)).join(" ");

export default (stagedFiles) => {
  const root = `${process.cwd().replace(/\\/g, "/")}/`;
  const relative = stagedFiles.map((f) =>
    f.replace(/\\/g, "/").replace(root, "")
  );
  const code = relative.filter(isCode);
  const docs = relative.filter(isDoc);
  const commands = [];
  if (code.length)
    commands.push(
      `eslint --cache --fix ${quote(code)}`,
      `prettier --write ${quote(code)}`
    );
  if (docs.length) commands.push(`prettier --write ${quote(docs)}`);
  return commands;
};
