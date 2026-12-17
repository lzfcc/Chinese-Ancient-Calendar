// 哪些旧目录文件已按新规范改写。ESLint 配置与提交钩子共用；本文件不引入任何依赖，钩子加载才快。

// 已按新规范改写的旧目录文件（前端与 worker）。逐个 tab 改写完成后加入此清单；未列入的前端文件仍按旧代码处理（eslint.legacy.config.js）。
export const MODERNIZED = [
  "src/app/components/ui/**",
  "src/app/components/App.jsx",
  "src/app/components/Newm.jsx",
  "src/app/components/Intro.jsx",
  "src/app/components/Ephemeris.jsx",
  "src/app/components/Modern/**",
  "src/app/components/Time/**",
  "src/app/components/Guqin/**",
  "src/app/components/Congruence/**",
  "src/app/components/Equation/**",
  "src/app/components/Astronomy/**",
  "src/app/components/TabErrorBoundary.jsx",
  "src/app/components/PrecisionBadge.jsx",
  "src/app/components/Mathjax.jsx",
  "src/app/locales/**",
  "src/app/worker/compute.js",
  "src/app/worker/compute.worker.js",
  "src/app/worker/client.js"
];

