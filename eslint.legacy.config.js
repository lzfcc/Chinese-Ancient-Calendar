// 旧代码（src/Cal、src/Frontend、src/workers）只查可能的 bug，不查风格。
// 只出报告、不阻断；结果用作疑似 bug 线索，记入 docs/suspected-bugs.md。
import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import { DEAD_FRONTEND, MODERNIZED_FRONTEND } from "./eslint.config.js";

export default [
  {
    ignores: [
      "dist/**",
      "src/Cal/modern/*_list*.mjs",
      "**/*_ARCHIVE.mjs",
      "src/Cal/time/tmp.mjs",
      "src/Cal/hexagram/test.mjs",
      "src/Cal/newmoon/test_chunqiu.mjs",
      // 已改写的前端文件按新代码规则检查
      ...MODERNIZED_FRONTEND,
      // 无人引用的旧文件仍按旧规则报告
      ...DEAD_FRONTEND.map((pattern) => `!${pattern}`)
    ]
  },
  {
    files: ["**/*.{js,mjs,jsx}"],
    plugins: { react },
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, ...globals.worker }
    },
    linterOptions: { reportUnusedDisableDirectives: "off" },
    rules: {
      ...js.configs.recommended.rules,
      "no-unused-vars": "warn",
      "react/jsx-uses-vars": "error",
      "react/jsx-uses-react": "error"
    }
  }
];
