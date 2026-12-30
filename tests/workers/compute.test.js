// 计算 worker 的协议、调用端，以及前端实际调用的函数是否可经 worker 传递。
import { describe, expect, it } from "vitest";
import {
  CancelledError,
  createComputeClient
} from "../../src/app/worker/client.js";
import {
  DOMAINS,
  handleRequest,
  resolveFunction,
  warmDomain
} from "../../src/app/worker/compute.js";
import * as engine from "../../src/calc/engine/index.js";
import { groups } from "../golden/cases.js";
import { encode } from "../golden/serialize.js";

const fakeDomains = {
  math: async () => ({
    add: (a, b) => a + b,
    fail: () => {
      throw new Error("boom");
    },
    slow: () => new Promise(() => {}),
    notAFunction: 42
  })
};

describe("handleRequest", () => {
  it("调用白名单中的函数并回传结果", async () => {
    expect(
      await handleRequest({ id: 1, fn: "math.add", args: [2, 3] }, fakeDomains)
    ).toEqual({
      id: 1,
      ok: true,
      result: 5
    });
  });

  it("函数抛错时回传错误消息", async () => {
    expect(
      await handleRequest({ id: 2, fn: "math.fail" }, fakeDomains)
    ).toEqual({
      id: 2,
      ok: false,
      error: "boom"
    });
  });

  it("计算层的输入错误回传错误码与插值，调用端还原后界面可翻译", async () => {
    const reply = await handleRequest(
      { id: 4, fn: "time.EraConvert", args: [1.5] },
      DOMAINS
    );
    expect(reply).toMatchObject({
      id: 4,
      ok: false,
      code: "notInteger",
      params: { value: "1.5" }
    });

    const worker = {
      postMessage(request) {
        handleRequest(request, DOMAINS).then((data) =>
          this.onmessage({ data })
        );
      },
      terminate() {}
    };
    const client = createComputeClient(() => worker);
    await expect(client.call("time.EraConvert", 1.5)).rejects.toMatchObject({
      name: "CalcInputError",
      code: "notInteger",
      params: { value: "1.5" }
    });
  });

  it.each([
    "other.add",
    "math.missing",
    "math.notAFunction",
    "math.add.extra",
    "math.toString",
    "__proto__.x"
  ])("拒绝白名单外的名称 %s", async (fn) => {
    const reply = await handleRequest({ id: 3, fn }, fakeDomains);
    expect(reply).toEqual({
      id: 3,
      ok: false,
      error: `unknown function "${fn}"`
    });
  });
});

// 在同一线程中模拟 Worker：postMessage 后异步执行 handleRequest
const fakeWorkerFactory = () => {
  const created = [];
  const create = () => {
    const worker = {
      terminated: false,
      postMessage(request) {
        handleRequest(request, fakeDomains).then((reply) => {
          if (!worker.terminated) worker.onmessage({ data: reply });
        });
      },
      terminate() {
        worker.terminated = true;
      }
    };
    created.push(worker);
    return worker;
  };
  return { create, created };
};

describe("createComputeClient", () => {
  it("按 id 对应并发请求的结果，首次调用时才创建 worker", async () => {
    const { create, created } = fakeWorkerFactory();
    const client = createComputeClient(create);
    expect(created).toHaveLength(0);
    await expect(
      Promise.all([
        client.call("math.add", 1, 2),
        client.call("math.add", 3, 4)
      ])
    ).resolves.toEqual([3, 7]);
    expect(created).toHaveLength(1);
    await expect(client.call("math.fail")).rejects.toThrow("boom");
  });

  it("cancel 终止 worker、结束等待，之后的调用使用新 worker", async () => {
    const { create, created } = fakeWorkerFactory();
    const client = createComputeClient(create);
    const pending = client.call("math.slow");
    expect(client.busy).toBe(true);
    client.cancel();
    await expect(pending).rejects.toBeInstanceOf(CancelledError);
    expect(created[0].terminated).toBe(true);
    expect(client.busy).toBe(false);
    await expect(client.call("math.add", 1, 1)).resolves.toBe(2);
    expect(created).toHaveLength(2);
  });

  it("worker 崩溃时让所有调用结束并丢弃该 worker", async () => {
    const { create, created } = fakeWorkerFactory();
    const client = createComputeClient(create);
    const pending = client.call("math.slow");
    created[0].onerror({ message: "script error" });
    await expect(pending).rejects.toThrow("script error");
    expect(created[0].terminated).toBe(true);
  });

  it("创建 worker 失败时调用结束，busy 归零，之后可重试（suspected-bugs #23）", async () => {
    let fail = true;
    const { create: createOk } = fakeWorkerFactory();
    const client = createComputeClient(() => {
      if (fail) throw new Error("no worker");
      return createOk();
    });
    await expect(client.call("math.add", 1, 2)).rejects.toThrow("no worker");
    expect(client.busy).toBe(false);
    fail = false;
    await expect(client.call("math.add", 1, 2)).resolves.toBe(3);
  });

  it("发送消息同步失败时只结束这个调用，busy 归零，worker 照常可用（suspected-bugs #23）", async () => {
    const { create, created } = fakeWorkerFactory();
    const client = createComputeClient(create);
    await expect(client.call("math.add", 1, 1)).resolves.toBe(2);
    const original = created[0].postMessage;
    created[0].postMessage = () => {
      throw new Error("DataCloneError");
    };
    await expect(client.call("math.add", 1, 2)).rejects.toThrow(
      "DataCloneError"
    );
    expect(client.busy).toBe(false);
    expect(created[0].terminated).toBe(false);
    created[0].postMessage = original;
    await expect(client.call("math.add", 2, 2)).resolves.toBe(4);
    expect(created).toHaveLength(1);
  });

  it("并发时第二条发送失败，不影响第一条的回复，之后可再调用", async () => {
    const { create, created } = fakeWorkerFactory();
    const client = createComputeClient(create);
    const first = client.call("math.add", 1, 2);
    const original = created[0].postMessage;
    created[0].postMessage = () => {
      throw new Error("DataCloneError");
    };
    await expect(client.call("math.add", 3, 4)).rejects.toThrow(
      "DataCloneError"
    );
    created[0].postMessage = original;
    await expect(first).resolves.toBe(3);
    expect(client.busy).toBe(false);
    await expect(client.call("math.add", 5, 6)).resolves.toBe(11);
  });
});

// 前端源码中 call("领域.函数名", …) 的所有调用
const sources = import.meta.glob("../../src/app/components/**/*.jsx", {
  eager: true,
  query: "?raw",
  import: "default"
});
const workerCalls = [
  ...new Set(
    Object.values(sources).flatMap((source) =>
      [...source.matchAll(/\bcall\(\s*"(\w+\.\w+)"/g)].map((m) => m[1])
    )
  )
];

describe("前端经 worker 调用的函数", () => {
  it("找到了调用点", () => {
    expect(workerCalls.length).toBeGreaterThan(0);
  });

  it.each(workerCalls)("%s 在引擎白名单中", async (fn) => {
    await expect(resolveFunction(fn, DOMAINS)).resolves.toBeTypeOf("function");
  });

  it.each(workerCalls)("%s 的金标准结果经结构化克隆后不变", (fn) => {
    const name = fn.split(".")[1];
    const cases = Object.values(groups)
      .flat()
      .filter((c) => c.fn === name);
    expect(cases.length, `${name} 没有金标准用例`).toBeGreaterThan(0);
    for (const c of cases.slice(0, 5)) {
      let result;
      try {
        result = engine[name](...structuredClone(c.args));
      } catch {
        continue; // 抛错的用例经 worker 回传为错误消息，不涉及克隆
      }
      expect(encode(structuredClone(result))).toEqual(encode(result));
    }
  });
});

describe("预取（warm）", () => {
  it("预先加载领域模块；未知领域忽略；加载失败时报告", async () => {
    let loads = 0;
    const domains = {
      math: async () => {
        loads++;
        return {};
      },
      broken: async () => {
        throw new Error("network");
      }
    };
    expect(await warmDomain("math", domains)).toBe(true);
    expect(loads).toBe(1);
    expect(await warmDomain("other", domains)).toBe(true);
    expect(await warmDomain("broken", domains)).toBe(false);
  });

  it("不算作进行中的计算；预取失败时丢弃 worker，下次调用重建", async () => {
    const created = [];
    const createWorker = () => {
      const worker = {
        messages: [],
        terminated: false,
        postMessage(message) {
          this.messages.push(message);
          if (message.fn) {
            handleRequest(message, fakeDomains).then((data) =>
              this.onmessage({ data })
            );
          }
        },
        terminate() {
          this.terminated = true;
        }
      };
      created.push(worker);
      return worker;
    };
    const client = createComputeClient(createWorker);
    client.warm("math");
    client.warm("math");
    client.warm("calendar");
    expect(created[0].messages).toEqual([
      { warm: "math" },
      { warm: "calendar" }
    ]);
    expect(client.busy).toBe(false);

    created[0].onmessage({ data: { warmFailed: "math" } });
    expect(created[0].terminated).toBe(true);
    client.warm("math");
    expect(created[1].messages).toEqual([{ warm: "math" }]);
    expect(await client.call("math.add", 1, 2)).toBe(3);
    expect(created).toHaveLength(2);
  });

  it("预取失败先于进行中的计算返回时，不打断该计算，之后仍可调用", async () => {
    let hold = true;
    const created = [];
    const createWorker = () => {
      const worker = {
        terminated: false,
        postMessage(message) {
          if (!message.fn) return;
          const send = () =>
            handleRequest(message, fakeDomains).then((data) => {
              if (!worker.terminated) worker.onmessage({ data });
            });
          if (hold) worker.release = send;
          else send();
        },
        terminate() {
          this.terminated = true;
        }
      };
      created.push(worker);
      return worker;
    };
    const client = createComputeClient(createWorker);
    client.warm("calendar");
    const pending = client.call("math.add", 1, 2);
    created[0].onmessage({ data: { warmFailed: "calendar" } });
    expect(created[0].terminated).toBe(false);
    expect(client.busy).toBe(true);
    hold = false;
    created[0].release();
    await expect(pending).resolves.toBe(3);
    await expect(client.call("math.add", 4, 5)).resolves.toBe(9);
    expect(client.busy).toBe(false);
  });
});
