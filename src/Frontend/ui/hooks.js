import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "./i18n";
import commonMessages from "./common-messages";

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
 * 在 Web Worker 中计算。同一时间只处理一个请求：新请求会取消（重建 worker）尚未返回的旧请求。
 * worker 约定：成功时回传结果；出错时回传 { error: "消息" }。
 * @param {() => Worker} createWorker
 */
export function useWorker(createWorker) {
  const { t } = useTranslation(commonMessages);
  const workerRef = useRef(null);
  const pendingRef = useRef(null);
  const createRef = useRef(createWorker);
  const [loading, setLoading] = useState(false);

  const settle = useCallback((handler) => {
    const pending = pendingRef.current;
    pendingRef.current = null;
    setLoading(false);
    if (pending) handler(pending);
  }, []);

  const start = useCallback(() => {
    const worker = createRef.current();
    worker.onmessage = ({ data }) =>
      settle((p) =>
        data && data.error ? p.reject(new Error(data.error)) : p.resolve(data)
      );
    worker.onerror = (event) => {
      event.preventDefault?.();
      settle((p) => p.reject(new Error(event.message || "worker error")));
    };
    workerRef.current = worker;
  }, [settle]);

  const stop = useCallback(() => {
    workerRef.current?.terminate();
    workerRef.current = null;
  }, []);

  useEffect(() => {
    start();
    return stop;
  }, [start, stop]);

  const cancel = useCallback(() => {
    if (!pendingRef.current) return;
    stop();
    settle((p) =>
      p.reject(Object.assign(new Error("cancelled"), { cancelled: true }))
    );
    start();
  }, [start, stop, settle]);

  const call = useCallback(
    (message) => {
      cancel();
      return new Promise((resolve, reject) => {
        pendingRef.current = { resolve, reject };
        setLoading(true);
        workerRef.current.postMessage(message);
      });
    },
    [cancel]
  );

  // 把 worker 的错误转成可显示的文字；取消不算错误
  const describeError = useCallback(
    (error) =>
      error?.cancelled
        ? ""
        : t("calcError", { message: error?.message ?? String(error) }),
    [t]
  );

  return { call, cancel, loading, describeError };
}
