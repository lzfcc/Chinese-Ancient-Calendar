// 文案加载失败时 TabText 应抛出原错误（由 TabErrorBoundary 显示「重新載入」），而不是一直抛 Promise、反复重新加载。
import { describe, expect, it, vi } from "vitest";

const loadNamespace = vi.fn(() => Promise.reject(new Error("offline")));
vi.mock("../../src/app/locales", async (importOriginal) => ({
  ...(await importOriginal()),
  loadNamespace
}));

const { TabText } = await import("../../src/app/components/ui/i18n.jsx");

const render = () => {
  try {
    TabText({ namespace: "equation", children: null });
    return { ok: true };
  } catch (thrown) {
    return { thrown };
  }
};

describe("TabText 加载失败", () => {
  it("Promise 结束后重新渲染时抛出原错误，不再重新加载", async () => {
    const first = render();
    expect(first.thrown).toBeInstanceOf(Promise);
    await first.thrown;
    for (let i = 0; i < 3; i++) {
      expect(render().thrown).toEqual(new Error("offline"));
    }
    expect(loadNamespace).toHaveBeenCalledTimes(1);
  });
});
