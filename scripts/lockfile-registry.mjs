// 在无法访问淘宝源的网络中增删依赖时使用，保证提交的 lockfile 只含淘宝源地址和 sha512。
//
//   node scripts/lockfile-registry.mjs local  <本机 registry>   # 安装前：淘宝源 → 本机 registry
//   npm install ...                                             # 正常增删依赖
//   node scripts/lockfile-registry.mjs mirror <本机 registry>   # 提交前：还原为淘宝源，并把 sha1 升级为 sha512
//
// 本机 registry 例：https://packagefeedproxy.microsoft.io/npm/（以 / 结尾）
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const MIRROR = "https://registry.npmmirror.com/";
const LOCKFILE = new URL("../package-lock.json", import.meta.url);

const [mode, registry] = process.argv.slice(2);
if (!["local", "mirror"].includes(mode) || !registry?.endsWith("/")) {
  console.error(
    "用法: node scripts/lockfile-registry.mjs <local|mirror> <以 / 结尾的 registry>"
  );
  process.exit(1);
}

const raw = readFileSync(LOCKFILE, "utf8");

if (mode === "local") {
  writeFileSync(LOCKFILE, raw.split(MIRROR).join(registry));
  console.log(`已将 ${MIRROR} 替换为 ${registry}`);
  process.exit(0);
}

// 包在 registry 内的相对路径，如 "vitest/-/vitest-3.2.7.tgz"。
// 本机 registry 可能把地址解析成其后端（如 Azure Artifacts 的 .../npm/registry/），需一并识别。
const packagePath = (resolved) => {
  for (const prefix of [MIRROR, registry]) {
    if (resolved.startsWith(prefix)) return resolved.slice(prefix.length);
  }
  const marker = "/npm/registry/";
  const i = resolved.indexOf(marker);
  if (i >= 0) return resolved.slice(i + marker.length);
  throw new Error(`无法识别的 resolved 地址: ${resolved}`);
};

const sha = (algo, buf) =>
  `${algo}-${createHash(algo).update(buf).digest("base64")}`;

const lock = JSON.parse(raw);
let out = raw;
const upgraded = new Map();
for (const pkg of Object.values(lock.packages)) {
  if (!pkg.resolved) continue;
  const path = packagePath(pkg.resolved);
  out = out
    .split(`"resolved": "${pkg.resolved}"`)
    .join(`"resolved": "${MIRROR}${path}"`);

  if (pkg.integrity?.startsWith("sha1-") && !upgraded.has(pkg.integrity)) {
    const res = await fetch(registry + path);
    if (!res.ok) throw new Error(`${res.status} ${registry}${path}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (sha("sha1", buf) !== pkg.integrity)
      throw new Error(`sha1 校验失败: ${path}`);
    upgraded.set(pkg.integrity, sha("sha512", buf));
  }
}
for (const [from, to] of upgraded) {
  out = out.split(`"integrity": "${from}"`).join(`"integrity": "${to}"`);
}
writeFileSync(LOCKFILE, out);

const foreign = [...out.matchAll(/"resolved": "(https?:\/\/[^/]+\/)/g)]
  .map((m) => m[1])
  .filter((host) => host !== MIRROR);
if (foreign.length || out.includes('"integrity": "sha1-')) {
  throw new Error("lockfile 中仍有非淘宝源地址或 sha1，请检查");
}
console.log(
  `已还原为 ${MIRROR}，升级 ${upgraded.size} 个 sha1 → sha512（已校验）`
);
