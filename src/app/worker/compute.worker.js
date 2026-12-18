// 通用计算 worker 入口。协议与白名单见 compute.js；前端通过 client.js 调用。
// { warm: "领域" } 只预先加载该领域的模块：成功不回复，失败回复 { warmFailed: "领域" }。
import { handleRequest, warmDomain } from "./compute.js";

self.onmessage = async ({ data }) => {
  if (data?.warm) {
    if (!(await warmDomain(data.warm)))
      self.postMessage({ warmFailed: data.warm });
    return;
  }
  self.postMessage(await handleRequest(data));
};
