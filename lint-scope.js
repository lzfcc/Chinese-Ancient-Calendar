// 哪些旧目录文件已按新规范改写。ESLint 配置与提交钩子共用；本文件不引入任何依赖，钩子加载才快。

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
