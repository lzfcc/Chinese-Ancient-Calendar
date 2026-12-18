import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "./i18n";
import { CancelledError, createComputeClient } from "../../worker/client";
import { describeCalcError } from "./calcErrors";

// 输入不合法时抛出，消息直接显示给用户（不加"計算出錯"前缀）
export class InputError extends Error {}

/**
 * 同步计算工具的状态：结果、错误提示。
 * run(compute) 执行计算；compute 抛 InputError 时显示其消息，计算层的输入错误显示翻译好的提示，其他错误显示为"計算出錯：…"。
 * 出错时清空旧结果，避免旧答案看起来像新输入的结果。
 */
export function useTool() {
  const i18n = useI18n();
  const [state, setState] = useState({ output: null, error: "" });

  const run = useCallback(
    (compute) => {
      try {
        const output = compute();
        setState({ output, error: "" });
        return output;
      } catch (error) {
        const message =
          error instanceof InputError
            ? error.message
            : describeCalcError(error, i18n);
        setState({ output: null, error: message });
        return undefined;
      }
    },
    [i18n]
  );

  const fail = useCallback(
    (message) => setState({ output: null, error: message }),
    []
  );
  return { ...state, run, fail };
}

/**
 * 在计算 worker 中运行引擎函数（协议见 src/app/worker/compute.js）。
 * 每个组件一个 worker，首次计算时创建。同一时间只处理一个请求：新请求会先取消尚未返回的旧请求。
 * cancel() 立即终止 worker，loading 结束；取消不算错误（describeError 返回空串）。
 * 用法：const data = await compute.call("congruence.ExhauDenom", ...args)
 * warm(领域)：用户开始填写表单时调用，预先在这个 worker 中加载该领域的计算代码（如 "calendar"），
 * 首次计算不必再等下载，慢网时尤其明显。只做一次；浏览器开了省流量模式（Save-Data）时跳过。
 */
export function useCompute() {
  const i18n = useI18n();
  const clientRef = useRef(null);
  const warmedRef = useRef(false);
  const [loading, setLoading] = useState(false);

  const client = () => (clientRef.current ??= createComputeClient());
  useEffect(() => () => clientRef.current?.dispose(), []);

  const cancel = useCallback(() => {
    clientRef.current?.cancel();
    setLoading(false);
  }, []);

  const call = useCallback(async (fn, ...args) => {
    clientRef.current?.cancel();
    setLoading(true);
    try {
      return await client().call(fn, ...args);
    } finally {
      if (!clientRef.current?.busy) setLoading(false);
    }
  }, []);

  const describeError = useCallback(
    (error) =>
      error instanceof CancelledError ? "" : describeCalcError(error, i18n),
    [i18n]
  );

  const warm = useCallback((domain) => {
    if (warmedRef.current || navigator.connection?.saveData) return;
    warmedRef.current = true;
    client().warm(domain);
  }, []);

  return { call, cancel, loading, describeError, warm };
}

/**
 * 在 worker 中运行的计算工具，状态与 useTool 相同（output、error），另有 loading 与 cancel。
 * run(async (call) => …)：先同步校验（抛 InputError 显示其消息），再 await call("领域.函数名", ...args)。
 * 新的 run 会取消未完成的旧计算；取消时保留原有结果与提示。
 */
export function useComputeTool() {
  const { call, cancel, loading, describeError } = useCompute();
  const [state, setState] = useState({ output: null, error: "" });

  const run = useCallback(
    async (task) => {
      try {
        const output = await task(call);
        setState({ output, error: "" });
      } catch (error) {
        if (error instanceof CancelledError) return;
        setState({
          output: null,
          error:
            error instanceof InputError ? error.message : describeError(error)
        });
      }
    },
    [call, describeError]
  );

  return { ...state, run, loading, cancel };
}
