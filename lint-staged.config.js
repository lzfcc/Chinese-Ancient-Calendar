// 提交前用 Prettier 自动格式化暂存的新代码与文档（只改格式，不检查错误，也不会阻止提交；见 .husky/pre-commit）。
// 只处理新代码与已改写的前端文件，避免对旧文件整文件重排版（与作者的提交冲突）。代码检查由 npm run lint 与 CI 负责。
import { DEAD_FRONTEND, MODERNIZED } from "./lint-scope.js";

const CODE = [
  "src/core/**",
  "src/engine/**",
  "tests/**",
  "scripts/**",
  ...MODERNIZED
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
  /\.(md|json|ya?ml)$/.test(file) && matches(file, ["docs/**", ...CODE]);

const quote = (files) => files.map((f) => JSON.stringify(f)).join(" ");

export default (stagedFiles) => {
  const root = `${process.cwd().replace(/\\/g, "/")}/`;
  const relative = stagedFiles.map((f) =>
    f.replace(/\\/g, "/").replace(root, "")
  );
  const files = relative.filter((f) => isCode(f) || isDoc(f));
  return files.length ? [`prettier --write ${quote(files)}`] : [];
};
