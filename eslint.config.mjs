// 新代码（src/core、src/engine、tests、scripts）的完整规则；失败会阻断提交与 CI。
// 旧代码见 eslint.legacy.config.js。风格问题交给 Prettier，这里只关心代码问题。
import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import prettier from "eslint-config-prettier";

export default [
  {
    ignores: [
      "dist/**",
      "coverage/**",
      "public/**",
      "src/Cal/**",
      "src/Frontend/**",
      "src/workers/**",
      "src/documents/**"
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
      ...reactHooks.configs.recommended.rules
    }
  },
  {
    files: ["tests/**", "scripts/**", "*.config.js"],
    languageOptions: { globals: { ...globals.node } }
  },
  prettier
];
