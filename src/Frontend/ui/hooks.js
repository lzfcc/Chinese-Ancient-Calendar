import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "./i18n";
import commonMessages from "./common-messages";
import { CancelledError, createComputeClient } from "../../workers/client";

// 输入不合法时抛出，消息直接显示给用户（不加"計算出錯"前缀）
export class InputError extends Error {}

/**
 * 同步计算工具的状态：结果、错误提示。
 * run(compute) 执行计算；compute 抛 InputError 时显示其消息，其他错误显示为"計算出錯：…"。
 * 出错时清空旧结果，避免旧答案看起来像新输入的结果。
 */
export function useTool() {
  const { t } = useTranslation(commonMessages);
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
            : t("calcError", { message: error?.message ?? String(error) });
        setState({ output: null, error: message });
        return undefined;
      }
    },
    [t]
  );

  const fail = useCallback(
    (message) => setState({ output: null, error: message }),
    []
  );
  return { ...state, run, fail };
}

/**
 * 在计算 worker 中运行引擎函数（协议见 src/workers/compute.js）。
 * 每个组件一个 worker，首次计算时创建。同一时间只处理一个请求：新请求会先取消尚未返回的旧请求。
 * cancel() 立即终止 worker，loading 结束；取消不算错误（describeError 返回空串）。
 * 用法：const data = await compute.call("congruence.ExhauDenom", ...args)
 */
export function useCompute() {
  const { t } = useTranslation(commonMessages);
  const clientRef = useRef(null);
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
      error instanceof CancelledError
        ? ""
        : t("calcError", { message: error?.message ?? String(error) }),
    [t]
  );

  return { call, cancel, loading, describeError };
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
