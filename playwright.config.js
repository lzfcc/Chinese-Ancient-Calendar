// 端到端测试：在生产构建上用 Edge 运行（GitHub 的 Ubuntu 运行器自带 Edge）。
// 本地：npm run test:e2e（会先构建）；CI 中构建已在前一步完成，只启动预览服务器。
import { defineConfig } from "@playwright/test";

const PORT = 4173;
// 设置 E2E_BASE_URL 时直接测试已运行的服务器（如并行开发时各自的开发服务器），不再构建与启动
const EXTERNAL = process.env.E2E_BASE_URL;
const serve = `npm run serve -- --host 127.0.0.1 --port ${PORT} --strictPort`;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: EXTERNAL || `http://127.0.0.1:${PORT}`,
    channel: "msedge",
    trace: "retain-on-failure"
  },
  webServer: EXTERNAL
    ? undefined
    : {
        command: process.env.CI ? serve : `npm run build && ${serve}`,
        url: `http://127.0.0.1:${PORT}`,
        reuseExistingServer: false,
        timeout: 180_000
      }
});
