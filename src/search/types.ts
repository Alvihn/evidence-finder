export type Doc = {
  id: string
  title: string
  kind: "Policy" | "Runbook" | "Meeting notes" | "Guide" | "FAQ"
  owner: string
  date: string // ISO date the document took effect / was written
  supersededBy?: string // id of a newer document that replaces this one
  sections: { heading: string; text: string }[]
}

// The unit of retrieval: one section of one document.
export type Passage = {
  id: string // `${docId}#${index}`
  docId: string
  heading: string
  text: string
  tokens: string[]
}

export type TermHit = {
  term: string // normalised query term
  matched: string // the form found in the passage (may be a synonym)
  count: number
  weight: number // contribution to the score
}

export type Result = {
  passage: Passage
  doc: Doc
  score: number
  hits: TermHit[]
  phraseBonus: number
  superseded: boolean
  coverage: number // share of query terms found, 0–1
}

export type Confidence = "strong" | "partial" | "none"

export type SearchResponse = {
  query: string
  terms: string[] // normalised query terms actually searched
  expanded: Record<string, string[]> // term → synonyms also searched
  labels: Record<string, string> // stem → readable word, for display
  results: Result[]
  confidence: Confidence
  tookMs: number
}
