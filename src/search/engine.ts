import { synonymsOf, tokenize, tokenizeWithSurface } from "./text"
import type { Confidence, Doc, Passage, Result, SearchResponse, TermHit } from "./types"

// BM25 parameters (standard defaults)
const K1 = 1.2
const B = 0.75
// A synonym match counts for less than the word the person typed
const SYNONYM_WEIGHT = 0.6
// Passages from a replaced document still show, but rank lower and are flagged
const SUPERSEDED_FACTOR = 0.55
// Bonus per adjacent pair of query terms found next to each other in the passage
const PHRASE_BONUS = 0.8

export type Index = {
  docs: Map<string, Doc>
  passages: Passage[]
  df: Map<string, number> // in how many passages each token appears
  avgLength: number
  surface: Map<string, string> // stem → shortest word in the documents that produced it, for display
}

export function buildIndex(docs: Doc[]): Index {
  const passages: Passage[] = []
  for (const doc of docs) {
    doc.sections.forEach((section, i) => {
      passages.push({
        id: `${doc.id}#${i}`,
        docId: doc.id,
        heading: section.heading,
        text: section.text,
        // The heading and title count as part of the passage: they say what it is about
        tokens: tokenize(`${doc.title} ${section.heading} ${section.text}`),
      })
    })
  }
  const df = new Map<string, number>()
  for (const p of passages) for (const t of new Set(p.tokens)) df.set(t, (df.get(t) ?? 0) + 1)
  const avgLength = passages.reduce((s, p) => s + p.tokens.length, 0) / Math.max(passages.length, 1)
  const surface = new Map<string, string>()
  for (const doc of docs)
    for (const s of doc.sections)
      for (const [st, word] of tokenizeWithSurface(`${s.heading} ${s.text}`)) {
        const seen = surface.get(st)
        if (!seen || word.length < seen.length) surface.set(st, word)
      }
  return { docs: new Map(docs.map((d) => [d.id, d])), passages, df, avgLength, surface }
}

function idf(index: Index, token: string): number {
  const n = index.passages.length
  const df = index.df.get(token) ?? 0
  return Math.log(1 + (n - df + 0.5) / (df + 0.5))
}

function bm25(index: Index, tf: number, length: number, token: string): number {
  if (!tf) return 0
  return idf(index, token) * ((tf * (K1 + 1)) / (tf + K1 * (1 - B + (B * length) / index.avgLength)))
}

export function search(index: Index, query: string, limit = 6): SearchResponse {
  const started = performance.now()
  const pairs = tokenizeWithSurface(query)
  const terms = [...new Set(pairs.map(([s]) => s))]
  // Readable word for every stem involved: as typed for query words, as written in the documents otherwise
  const labels: Record<string, string> = {}
  for (const [s, w] of pairs) labels[s] ??= w
  const expanded: Record<string, string[]> = {}
  for (const t of terms) {
    const syn = synonymsOf(t).filter((s) => !terms.includes(s))
    if (syn.length) expanded[t] = syn
  }

  const results: Result[] = []
  for (const passage of index.passages) {
    const counts = new Map<string, number>()
    for (const tok of passage.tokens) counts.set(tok, (counts.get(tok) ?? 0) + 1)

    const hits: TermHit[] = []
    for (const term of terms) {
      // Best of: the term itself, or its strongest synonym (discounted)
      let best: TermHit | null = null
      const direct = counts.get(term) ?? 0
      if (direct) best = { term, matched: term, count: direct, weight: bm25(index, direct, passage.tokens.length, term) }
      for (const syn of expanded[term] ?? []) {
        const c = counts.get(syn) ?? 0
        if (!c) continue
        const w = bm25(index, c, passage.tokens.length, syn) * SYNONYM_WEIGHT
        if (!best || w > best.weight) best = { term, matched: syn, count: c, weight: w }
      }
      if (best) hits.push(best)
    }
    if (!hits.length) continue

    // Reward query words that appear side by side, e.g. "sick leave"
    let phraseBonus = 0
    const matchedForms = new Set(hits.map((h) => h.matched))
    for (let i = 0; i < passage.tokens.length - 1; i++) {
      const a = passage.tokens[i]
      const b = passage.tokens[i + 1]
      if (a !== b && matchedForms.has(a) && matchedForms.has(b)) phraseBonus += PHRASE_BONUS
    }

    const doc = index.docs.get(passage.docId)!
    const superseded = Boolean(doc.supersededBy)
    const raw = hits.reduce((s, h) => s + h.weight, 0) + phraseBonus
    results.push({
      passage,
      doc,
      score: raw * (superseded ? SUPERSEDED_FACTOR : 1),
      hits: hits.sort((x, y) => y.weight - x.weight),
      phraseBonus,
      superseded,
      coverage: hits.length / terms.length,
    })
  }

  results.sort((a, b) => b.score - a.score)
  const top = results.slice(0, limit)
  for (const syns of Object.values(expanded)) for (const s of syns) labels[s] ??= index.surface.get(s) ?? s
  return {
    query,
    terms,
    expanded,
    labels,
    results: top,
    confidence: confidenceOf(top, terms.length),
    tookMs: performance.now() - started,
  }
}

// How much to trust the top result. Judged on how much of the question it covers and how
// distinctive its matches are, not just rank: the best of a bad set is still bad evidence.
export function confidenceOf(results: Result[], termCount: number): Confidence {
  const top = results[0]
  if (!top || termCount === 0) return "none"
  if (top.coverage >= 0.66 && top.score >= 4) return "strong"
  if (top.coverage >= 0.34 && top.score >= 2) return "partial"
  return "none"
}

// Character ranges in `text` whose word stems are in `stems`, for highlighting.
export function highlightRanges(text: string, stems: Set<string>): [number, number][] {
  const ranges: [number, number][] = []
  const re = /[A-Za-z0-9’']+/g
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    const t = tokenize(m[0])[0]
    if (t && stems.has(t)) ranges.push([m.index, m.index + m[0].length])
  }
  return ranges
}
