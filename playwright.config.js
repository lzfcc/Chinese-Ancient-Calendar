// 端到端测试：在生产构建上用 Edge 运行（GitHub 的 Ubuntu 运行器自带 Edge）。
// 本地：npm run test:e2e（会先构建）；CI 中构建已在前一步完成，只启动预览服务器。
import { defineConfig } from "@playwright/test";

const PORT = 4173;
const serve = `npm run serve -- --host 127.0.0.1 --port ${PORT} --strictPort`;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    channel: "msedge",
    trace: "retain-on-failure"
  },
  webServer: {
    command: process.env.CI ? serve : `npm run build && ${serve}`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
    timeout: 180_000
  }
});
