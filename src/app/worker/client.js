// 计算 worker 的调用端：client.call("congruence.ExhauDenom", ...args) 返回 Promise。
// 每个 client 管理一个 worker，首次调用时才创建。cancel() 终止 worker 并让所有未完成的调用以 CancelledError 结束，
// 下次调用时再重建 worker。warm() 可在空闲时预先加载某个领域的代码。

export class CancelledError extends Error {
  constructor() {
    super("cancelled");
    this.name = "CancelledError";
  }
}

/** worker 回传的错误还原为 Error；计算层的输入错误保留 code 与 params */
const workerError = ({ error, code, params }) => {
  const result = new Error(error);
  if (code) Object.assign(result, { name: "CalcInputError", code, params });
  return result;
};

const createDefaultWorker = () =>
  new Worker(new URL("./compute.worker.js", import.meta.url), {
    type: "module"
  });

/**
 * @param {() => Worker} [createWorker]
 */
export function createComputeClient(createWorker = createDefaultWorker) {
  let worker = null;
  let nextId = 1;
  const pending = new Map();
  const warmed = new Set();

  const rejectAll = (error) => {
    for (const { reject } of pending.values()) reject(error);
    pending.clear();
  };

  const stop = () => {
    worker?.terminate();
    worker = null;
    warmed.clear();
  };

  const ensureWorker = () => {
    if (worker) return worker;
    worker = createWorker();
    worker.onmessage = ({ data }) => {
      // 预取失败：这个 worker 记住了失败的模块，没有进行中的计算时丢弃，下次调用重建
      if (data.warmFailed) {
        warmed.delete(data.warmFailed);
        if (!pending.size) stop();
        return;
      }
      const request = pending.get(data.id);
      if (!request) return;
      pending.delete(data.id);
      if (data.ok) request.resolve(data.result);
      else request.reject(workerError(data));
    };
    // 脚本加载失败或未捕获的异常：worker 已不可靠，丢弃并让调用方结束等待
    worker.onerror = (event) => {
      event.preventDefault?.();
      stop();
      rejectAll(new Error(event.message || "worker error"));
    };
    return worker;
  };

  return {
    /** @returns {Promise<unknown>} 结果的类型取决于所调用的函数 */
    call(fn, ...args) {
      return new Promise((resolve, reject) => {
        const id = nextId++;
        pending.set(id, { resolve, reject });
        try {
          ensureWorker().postMessage({ id, fn, args });
        } catch (error) {
          // 创建 worker 或发送消息同步失败（如参数无法结构化克隆）：只撤销这个请求。
          // 消息未发出，worker 仍可用，其他未完成的请求照常等待回复；创建失败时本就没有 worker
          pending.delete(id);
          reject(error);
        }
      });
    },
    /**
     * 空闲时预先加载某个领域的计算代码（如 "calendar"），不影响 busy。失败时静默，下次调用照常进行。
     * @param {string} domain
     */
    warm(domain) {
      if (warmed.has(domain)) return;
      try {
        ensureWorker().postMessage({ warm: domain });
        warmed.add(domain);
      } catch {
        // 预取只是优化：创建 worker 失败时，真正调用时会再报错
      }
    },
    get busy() {
      return pending.size > 0;
    },
    cancel() {
      if (!pending.size) return;
      stop();
      rejectAll(new CancelledError());
    },
    dispose() {
      stop();
      rejectAll(new CancelledError());
    }
  };
}
