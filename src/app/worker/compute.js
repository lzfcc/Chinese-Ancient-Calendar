// 通用计算 worker 的消息处理（与 Worker 环境无关，便于测试）。
// 请求：{ id, fn: "领域.函数名", args }；回复：{ id, ok: true, result } 或 { id, ok: false, error, code?, params? }。
// 计算层的输入错误（CalcInputError）带 code 与 params，原样回传，界面据此显示翻译好的提示。
// 可调用的函数 = src/calc/engine/<领域>.js 导出的函数（白名单）；领域模块首次用到时才加载。
// 参数与结果须可结构化克隆（不能含函数、Decimal 等类实例）。

export const DOMAINS = {
  calendar: () => import("../../calc/engine/calendar.js"),
  modern: () => import("../../calc/engine/modern.js"),
  astronomy: () => import("../../calc/engine/astronomy.js"),
  congruence: () => import("../../calc/engine/congruence.js"),
  equation: () => import("../../calc/engine/equation.js"),
  time: () => import("../../calc/engine/time.js"),
  guqin: () => import("../../calc/engine/guqin.js"),
  hexagram: () => import("../../calc/engine/hexagram.js")
};

/**
 * 按名称找到引擎函数。
 * @param {string} fn 形如 "congruence.ExhauDenom"
 * @param {Record<string, () => Promise<object>>} [domains]
 */
export async function resolveFunction(fn, domains = DOMAINS) {
  const [domain, name, ...rest] = String(fn).split(".");
  if (rest.length || !Object.hasOwn(domains, domain)) {
    throw new Error(`unknown function "${fn}"`);
  }
  const module = await domains[domain]();
  if (!Object.hasOwn(module, name) || typeof module[name] !== "function") {
    throw new Error(`unknown function "${fn}"`);
  }
  return module[name];
}

/**
 * 处理一条请求，返回要回传的消息。
 * @param {{ id: number, fn: string, args?: unknown[] }} request
 * @param {Record<string, () => Promise<object>>} [domains]
 */
export async function handleRequest({ id, fn, args = [] }, domains = DOMAINS) {
  try {
    const run = await resolveFunction(fn, domains);
    return { id, ok: true, result: await run(...args) };
  } catch (error) {
    const reply = { id, ok: false, error: String(error?.message ?? error) };
    if (typeof error?.code === "string") {
      reply.code = error.code;
      reply.params = { ...error.params };
    }
    return reply;
  }
}

/**
 * 预先加载某个领域的引擎模块（空闲时调用，第一次计算就不必再等下载）。
 * 未知领域忽略。返回是否加载成功：浏览器会记住加载失败的模块，同一 worker 中再次 import 仍失败，
 * 所以失败时由调用端丢弃这个 worker（见 client.js）。
 * @param {string} domain 如 "calendar"
 * @param {Record<string, () => Promise<object>>} [domains]
 */
export async function warmDomain(domain, domains = DOMAINS) {
  if (!Object.hasOwn(domains, domain)) return true;
  try {
    await domains[domain]();
    return true;
  } catch {
    return false;
  }
}
