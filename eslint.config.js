// 新代码（src/core、src/engine、tests、scripts，以及已改写的前端文件）的完整规则；失败会阻断提交与 CI。
// 旧代码见 eslint.legacy.config.js。风格问题交给 Prettier，这里只关心代码问题。
import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import prettier from "eslint-config-prettier";

// 已按新规范改写的旧目录文件（前端与 worker）。逐个 tab 改写完成后加入此清单；未列入的前端文件仍按旧代码处理（eslint.legacy.config.js）。
export const MODERNIZED = [
  "src/Frontend/ui/**",
  "src/Frontend/App.jsx",
  "src/Frontend/Newm.jsx",
  "src/Frontend/Intro.jsx",
  "src/Frontend/Ephemeris.jsx",
  "src/Frontend/Modern/**",
  "src/Frontend/Time/**",
  "src/Frontend/Guqin/**",
  "src/Frontend/Congruence/**",
  "src/Frontend/Equation/**",
  "src/Frontend/Astronomy/**",
  "src/Frontend/*.messages.js",
  "src/Frontend/**/messages.js",
  "src/Frontend/TabErrorBoundary.jsx",
  "src/Frontend/PrecisionBadge.jsx",
  "src/workers/compute.js",
  "src/workers/compute.worker.js",
  "src/workers/client.js"
];

// 无人引用、待作者决定是否删除的旧文件（suspected-bugs #7、author-review R14），不按新规则检查
export const DEAD_FRONTEND = [
  "src/Frontend/Astronomy/Deg2Mans.jsx",
  "src/Frontend/Astronomy/Mans2Deg.jsx",
  "src/Frontend/Equation/Polyfit.jsx"
];

export default [
  {
    ignores: [
      "dist/**",
      "coverage/**",
      "public/**",
      "src/Cal/**",
      // 只忽略文件、不忽略目录，下面的 "!" 才能把已改写的文件重新纳入
      "src/Frontend/**/*.{js,jsx}",
      ...MODERNIZED.map((pattern) => `!${pattern}`),
      ...DEAD_FRONTEND,
      "src/workers/**/*.{js,mjs}",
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
