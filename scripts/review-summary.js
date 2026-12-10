// 彙總作者在 docs/author-review.md 中的回覆：npm run review:summary
// 每條（## R01 …，以及「已經修好的問題」一節）讀取打勾的選項與「回覆：」後的文字。
// 同一條勾選多項時視為填寫錯誤，以非零狀態退出，方便及時發現。
import { readFileSync } from "node:fs";

const file = new URL("../docs/author-review.md", import.meta.url);
const lines = readFileSync(file, "utf8").split(/\r?\n/);

const items = [];
let current = null;
let inReply = false;

for (const line of lines) {
  const heading = line.match(/^## (R\d+)\s+(.*)$/);
  if (heading || /^# 二、/.test(line)) {
    current = heading
      ? { id: heading[1], title: heading[2], checked: [], reply: [] }
      : { id: "F", title: "已經修好的問題（過目）", checked: [], reply: [] };
    items.push(current);
    inReply = false;
    continue;
  }
  if (!current) continue;
  if (/^---\s*$/.test(line) || /^#{1,2} /.test(line)) {
    inReply = false;
    continue;
  }
  const option = line.match(/^- \[([ xX])\] (.*)$/);
  if (option) {
    if (option[1] !== " ") current.checked.push(option[2].trim());
    continue;
  }
  const reply = line.match(/^回覆[：:](.*)$/);
  if (reply) {
    inReply = true;
    if (reply[1].trim()) current.reply.push(reply[1].trim());
    continue;
  }
  if (inReply && line.trim()) current.reply.push(line.trim());
}

const status = (item) => {
  if (item.checked.length > 1) return "❌ 勾選了多項";
  if (item.checked.length === 1) return "✅ 已回覆";
  return item.reply.length ? "💬 僅有回覆" : "⬜ 未回覆";
};

const rows = items.map((item) => ({
  id: item.id,
  status: status(item),
  title: item.title,
  choice: item.checked.join(" / "),
  reply: item.reply.join(" ")
}));

console.log("| 編號 | 狀態 | 問題 | 選擇 | 回覆 |");
console.log("| --- | --- | --- | --- | --- |");
for (const r of rows) {
  console.log(
    `| ${r.id} | ${r.status} | ${r.title} | ${r.choice} | ${r.reply} |`
  );
}

const count = (prefix) =>
  rows.filter((r) => r.status.startsWith(prefix)).length;
console.log(
  `\n共 ${rows.length} 條：已回覆 ${count("✅")}，僅有回覆 ${count("💬")}，未回覆 ${count("⬜")}，填寫錯誤 ${count("❌")}`
);
if (count("❌")) process.exit(1);
