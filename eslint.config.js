// 新代码（src/calc/core、src/calc/engine、tests、scripts，以及已改写的前端文件）的完整规则；失败会阻断 CI（提交钩子不做检查）。
// 旧代码见 eslint.legacy.config.js。风格问题交给 Prettier，这里只关心代码问题。
import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import prettier from "eslint-config-prettier";

import { MODERNIZED } from "./lint-scope.js";

export { MODERNIZED };

export default [
  {
    ignores: [
      "dist/**",
      "coverage/**",
      "public/**",
      "src/Cal/**",
      // 只忽略文件、不忽略目录，下面的 "!" 才能把已改写的文件重新纳入（须放在所有忽略规则之后）
      "src/app/components/**/*.{js,jsx}",
      "src/app/worker/**/*.{js,mjs}",
      "src/calc/format/**",
      "src/docs/**",
      ...MODERNIZED.map((pattern) => `!${pattern}`)
    ]
  },
  js.configs.recommended,
  {
    files: ["**/*.{js,mjs,jsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: { ...globals.browser, ...globals.worker }
    }
  },
  {
    files: ["**/*.jsx"],
    ...react.configs.flat.recommended,
    ...react.configs.flat["jsx-runtime"],
    plugins: { react, "react-hooks": reactHooks },
    settings: { react: { version: "detect" } },
    rules: {
      ...react.configs.flat.recommended.rules,
      ...react.configs.flat["jsx-runtime"].rules,
      ...reactHooks.configs.recommended.rules,
      // props 用 JSDoc 记录，不引入 prop-types 运行时
      "react/prop-types": "off"
    }
  },
  {
    files: ["tests/**", "scripts/**", "*.config.js"],
    languageOptions: { globals: { ...globals.node } }
  },
  prettier
];
