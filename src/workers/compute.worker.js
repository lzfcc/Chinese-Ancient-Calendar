// 通用计算 worker 入口。协议与白名单见 compute.js；前端通过 client.js 调用。
import { handleRequest } from "./compute.js";

self.onmessage = async ({ data }) => {
  self.postMessage(await handleRequest(data));
};
