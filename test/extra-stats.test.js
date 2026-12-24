import test from "node:test"
import assert from "node:assert/strict"
import { normalizeExtraStats, normalizeFreeReview } from "../src/free-review.mjs"

test("normalizeExtraStats keeps valid entries, enforces cap 6, and drops empty items", () => {
  const raw = [
    { id: "expensive-line", title: "年度最贵的一句话", source: "local", metric: "18 字 · 142 次调用", summary: "一句核查指令触发完整盘点。", definition: "按单条指令触发工具调用总数排序。" },
    { id: "company-2022", title: "2022 年的你开得起多大一家公司？", source: "ai-estimate", metric: "约 2–3 人月", summary: "等效于工程师、研究员与编辑。", definition: "AI 估算。" },
    { title: "无指标也无摘要" },
    { title: "项目3", metric: "3 天" },
    { title: "项目4", metric: "4 天" },
    { title: "项目5", metric: "5 天" },
    { title: "项目6", metric: "6 天" },
    { title: "项目7", metric: "7 天" },
  ]
  const out = normalizeExtraStats(raw)
  assert.equal(out.length, 6)
  assert.equal(out[0].source, "local")
  assert.equal(out[0].definition, "按单条指令触发工具调用总数排序。")
  assert.equal(out[1].source, "ai-estimate")
  assert.equal(out[2].title, "项目3")
})

test("normalizeFreeReview preserves extraStats optionally without breaking legacy payloads", () => {
  const legacy = normalizeFreeReview({ title: "旧版", cards: [{ type: "stamp", text: "仅仅是研究，不要开始删", note: "提前拉闸" }] })
  assert.ok(legacy)
  assert.equal(legacy.extraStats, undefined)

  const modern = normalizeFreeReview({
    title: "新版",
    cards: [{ type: "stamp", text: "仅仅是研究，不要开始删", note: "提前拉闸" }],
    extraStats: [{ id: "longest", title: "年度最长战线", source: "local", metric: "105 天", summary: "从 9 月延续到 12 月。" }],
  })
  assert.ok(modern)
  assert.equal(modern.extraStats.length, 1)
  assert.equal(modern.extraStats[0].title, "年度最长战线")
})
