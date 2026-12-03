import { describe, expect, it } from "vitest"
import { buildIndex, highlightRanges, search } from "./engine"
import { corpus } from "./corpus"
import { stem, tokenize } from "./text"
import type { Doc } from "./types"

const index = buildIndex(corpus)
const top = (q: string) => search(index, q).results[0]

describe("text", () => {
  it("stems common inflections to the same root", () => {
    expect(stem("approve")).toBe(stem("approved"))
    expect(stem("claims")).toBe(stem("claim"))
    expect(stem("policies")).toBe(stem("policy"))
    expect(stem("carried")).toBe(stem("carry"))
  })
  it("drops stopwords and punctuation", () => {
    expect(tokenize("What is the policy on sick-leave?")).toEqual(["policy", "sick", "leav"])
  })
})

describe("search", () => {
  it("finds the passage that answers the question", () => {
    expect(top("how many days of annual leave do I get").passage.heading).toBe("Annual leave")
    expect(top("lost laptop").passage.heading).toBe("Lost or stolen devices")
    expect(top("when is salary paid").passage.heading).toBe("When am I paid?")
  })

  it("matches everyday words through synonyms, and says so", () => {
    const res = search(index, "vacation carry over")
    expect(res.expanded[stem("vacation")]).toContain(stem("leave"))
    const r = res.results[0]
    expect(r.passage.heading).toBe("Annual leave")
    expect(r.hits.some((h) => h.term === stem("vacation") && h.matched === stem("leave"))).toBe(true)
  })

  it("ranks the current policy above the one it replaced, and flags the old one", () => {
    const res = search(index, "meal allowance travel per day")
    const current = res.results.findIndex((r) => r.doc.id === "expenses-2026")
    const old = res.results.findIndex((r) => r.doc.id === "expenses-2024")
    expect(current).toBeGreaterThanOrEqual(0)
    expect(old === -1 || old > current).toBe(true)
    if (old >= 0) expect(res.results[old].superseded).toBe(true)
  })

  it("says there is no evidence rather than guessing", () => {
    const res = search(index, "quarterly dividend for shareholders")
    expect(res.confidence).toBe("none")
  })

  it("reports strong confidence for a well-covered question", () => {
    expect(search(index, "report phishing email").confidence).toBe("strong")
  })

  it("rewards query words that appear next to each other", () => {
    const docs: Doc[] = [
      { id: "a", title: "A", kind: "Guide", owner: "x", date: "2026-01-01", sections: [{ heading: "h", text: "sick leave rules here" }] },
      { id: "b", title: "B", kind: "Guide", owner: "x", date: "2026-01-01", sections: [{ heading: "h", text: "sick people should rest and leave early" }] },
    ]
    const res = search(buildIndex(docs), "sick leave")
    expect(res.results[0].doc.id).toBe("a")
    expect(res.results[0].phraseBonus).toBeGreaterThan(0)
  })

  it("handles an empty query", () => {
    const res = search(index, "the and of")
    expect(res.results).toEqual([])
    expect(res.confidence).toBe("none")
  })
})

describe("highlightRanges", () => {
  it("marks every word whose stem matched", () => {
    const text = "Claims are approved by your manager."
    const ranges = highlightRanges(text, new Set([stem("claim"), stem("approve")]))
    expect(ranges.map(([a, b]) => text.slice(a, b))).toEqual(["Claims", "approved"])
  })
})
