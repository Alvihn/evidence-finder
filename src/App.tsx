import { useEffect, useMemo, useRef, useState } from "react"
import { buildIndex, highlightRanges, search } from "./search/engine"
import { corpus, ORG } from "./search/corpus"
import type { Confidence, Doc, Result } from "./search/types"

const PORTFOLIO = "https://alvihn.github.io/alvihn-portfolio/"
const REPO = "https://github.com/Alvihn/evidence-finder"

const SAMPLES = [
  "Can I work from home?",
  "How much can I claim for meals?",
  "What do I do if my laptop is stolen?",
  "A parcel is 3 days late. What can I offer?",
  "What did we decide about upcountry deliveries?",
  "Quarterly dividend for shareholders",
]

const started = performance.now()
const index = buildIndex(corpus)
const indexMs = performance.now() - started
const docsById = new Map(corpus.map((d) => [d.id, d]))

const fmtDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })

function initialQuery(): string {
  return new URLSearchParams(window.location.search).get("q") ?? SAMPLES[0]
}

export default function App() {
  const [query, setQuery] = useState(initialQuery)
  const [open, setOpen] = useState<{ docId: string; passageId?: string } | null>(null)
  const response = useMemo(() => search(index, query), [query])
  const input = useRef<HTMLInputElement>(null)

  // Keep the question in the URL so a search can be shared
  useEffect(() => {
    const url = new URL(window.location.href)
    if (query.trim()) url.searchParams.set("q", query)
    else url.searchParams.delete("q")
    window.history.replaceState(null, "", url)
  }, [query])

  const ask = (q: string) => {
    setQuery(q)
    setOpen(null)
    input.current?.focus()
  }

  return (
    <div className="page">
      <header className="top">
        <a href={PORTFOLIO} className="brand mono">← ALVIN TAMALE</a>
        <span className="mono top__tag">LAB.02</span>
        <a href={REPO} className="mono top__link" target="_blank" rel="noreferrer">SOURCE ↗</a>
      </header>

      <section className="intro">
        <p className="eyebrow">LAB.02 · EVIDENCE FINDER</p>
        <h1>
          Answers you can <em>check.</em>
        </h1>
        <p className="lead">
          Ask a question about the handbook of {ORG}, a fictional company. Instead of making up an answer, it finds
          the passages that hold one, shows why each matched, warns when a document has been replaced, and says so
          when there is no good evidence.
        </p>
      </section>

      <form
        className="ask"
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          input.current?.select()
        }}
      >
        <label htmlFor="q" className="mono ask__label">
          QUESTION
        </label>
        <div className="ask__row">
          <input
            id="q"
            ref={input}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setOpen(null)
            }}
            placeholder="e.g. How many days of leave do I get?"
            autoComplete="off"
            spellCheck={false}
          />
          <span className="ask__stats mono" aria-live="polite">
            {response.results.length} passages · {response.tookMs.toFixed(1)} ms
          </span>
        </div>
        <div className="samples" role="group" aria-label="Example questions">
          {SAMPLES.map((s) => (
            <button key={s} type="button" className="chip" onClick={() => ask(s)}>
              {s}
            </button>
          ))}
        </div>
      </form>

      <main className="grid">
        <section className="panel" aria-labelledby="results-h">
          <PanelHead index="01" id="results-h">
            EVIDENCE
          </PanelHead>

          <ConfidenceBanner confidence={response.confidence} hasQuery={response.terms.length > 0} />

          {response.terms.length > 0 && (
            <p className="searched">
              <span className="mono">SEARCHED FOR</span>
              {response.terms.map((t) => (
                <span key={t} className="term">
                  {response.labels[t]}
                  {response.expanded[t] && <small> + {response.expanded[t].map((s) => response.labels[s]).join(", ")}</small>}
                </span>
              ))}
            </p>
          )}

          <ol className="results">
            {response.results.map((r, i) => (
              <ResultCard key={r.passage.id} r={r} rank={i + 1} labels={response.labels} onOpen={() => setOpen({ docId: r.doc.id, passageId: r.passage.id })} />
            ))}
          </ol>
        </section>

        <aside className="panel panel--side" aria-labelledby="side-h">
          {open ? (
            <DocViewer
              doc={docsById.get(open.docId)!}
              passageId={open.passageId}
              stems={new Set(response.results.flatMap((r) => r.hits.map((h) => h.matched)))}
              onClose={() => setOpen(null)}
              onOpen={(docId) => setOpen({ docId })}
            />
          ) : (
            <Library onOpen={(docId) => setOpen({ docId })} />
          )}
        </aside>
      </main>

      <footer className="foot mono">
        <span>Fictional company · Every document written for this demo · Runs in your browser</span>
        <span>
          Built by <a href={PORTFOLIO}>Alvin Tamale</a> · <a href={REPO}>Source on GitHub</a>
        </span>
      </footer>
    </div>
  )
}

/* ───────────── Results ───────────── */

const CONFIDENCE: Record<Confidence, { label: string; text: string }> = {
  strong: { label: "STRONG EVIDENCE", text: "The top passage covers most of the question. Read it to confirm." },
  partial: { label: "PARTIAL EVIDENCE", text: "These passages cover part of the question. The answer may be incomplete." },
  none: { label: "NO GOOD EVIDENCE", text: "Nothing in the handbook clearly answers this. Better to ask a person than to guess." },
}

function ConfidenceBanner({ confidence, hasQuery }: { confidence: Confidence; hasQuery: boolean }) {
  if (!hasQuery) return <p className="banner">Type a question, or pick an example above.</p>
  const c = CONFIDENCE[confidence]
  return (
    <div className={`banner banner--${confidence}`} role="status">
      <b className="mono">{c.label}</b>
      <span>{c.text}</span>
    </div>
  )
}

function ResultCard({ r, rank, labels, onOpen }: { r: Result; rank: number; labels: Record<string, string>; onOpen: () => void }) {
  const replacement = r.doc.supersededBy ? docsById.get(r.doc.supersededBy) : undefined
  const stems = new Set(r.hits.map((h) => h.matched))
  const max = Math.max(...r.hits.map((h) => h.weight), r.phraseBonus, 0.001)
  return (
    <li className={`result ${r.superseded ? "is-old" : ""}`}>
      <div className="result__meta mono">
        <span className="result__rank">{String(rank).padStart(2, "0")}</span>
        <span>{r.doc.kind.toUpperCase()}</span>
        <span>{r.doc.owner}</span>
        <span>{fmtDate(r.doc.date)}</span>
        <span className="result__score" title="Relevance score">
          {r.score.toFixed(1)}
        </span>
      </div>
      <h3>
        {r.doc.title} <span>› {r.passage.heading}</span>
      </h3>
      {replacement && (
        <p className="old-flag">
          Replaced by <b>{replacement.title}</b> ({fmtDate(replacement.date)}). Check the newer document before relying on this.
        </p>
      )}
      <p className="result__text">
        <Highlight text={r.passage.text} stems={stems} />
      </p>
      <details className="why">
        <summary className="mono">WHY IT MATCHED · {Math.round(r.coverage * 100)}% OF YOUR WORDS</summary>
        <ul>
          {r.hits.map((h) => (
            <li key={h.term}>
              <span>
                {h.term === h.matched ? (
                  <b>{labels[h.term]}</b>
                ) : (
                  <>
                    <b>{labels[h.term]}</b> → <b>{labels[h.matched]}</b> <small>synonym</small>
                  </>
                )}
                <small> ×{h.count}</small>
              </span>
              <i style={{ width: `${(h.weight / max) * 100}%` }} aria-hidden="true" />
              <em>{h.weight.toFixed(2)}</em>
            </li>
          ))}
          {r.phraseBonus > 0 && (
            <li>
              <span>
                <b>words side by side</b>
              </span>
              <i style={{ width: `${(r.phraseBonus / max) * 100}%` }} aria-hidden="true" />
              <em>{r.phraseBonus.toFixed(2)}</em>
            </li>
          )}
          {r.superseded && (
            <li className="why__penalty">
              <span>
                <b>replaced document</b>
              </span>
              <em>×0.55</em>
            </li>
          )}
        </ul>
      </details>
      <button type="button" className="mini" onClick={onOpen}>
        Open document →
      </button>
    </li>
  )
}

function Highlight({ text, stems }: { text: string; stems: Set<string> }) {
  const ranges = highlightRanges(text, stems)
  const parts: React.ReactNode[] = []
  let at = 0
  ranges.forEach(([a, b], i) => {
    if (a > at) parts.push(text.slice(at, a))
    parts.push(<mark key={i}>{text.slice(a, b)}</mark>)
    at = b
  })
  parts.push(text.slice(at))
  return <>{parts}</>
}

/* ───────────── Library / viewer ───────────── */

function Library({ onOpen }: { onOpen: (docId: string) => void }) {
  const docs = [...corpus].sort((a, b) => b.date.localeCompare(a.date))
  return (
    <>
      <PanelHead index="02" id="side-h">
        LIBRARY
      </PanelHead>
      <p className="note">
        {corpus.length} documents · {index.passages.length} passages · indexed in {indexMs.toFixed(1)} ms
      </p>
      <ul className="library">
        {docs.map((d) => (
          <li key={d.id}>
            <button type="button" onClick={() => onOpen(d.id)} className={d.supersededBy ? "is-old" : ""}>
              <span>{d.title}</span>
              <small className="mono">
                {d.kind.toUpperCase()} · {fmtDate(d.date)}
                {d.supersededBy ? " · REPLACED" : ""}
              </small>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

function DocViewer({
  doc,
  passageId,
  stems,
  onClose,
  onOpen,
}: {
  doc: Doc
  passageId?: string
  stems: Set<string>
  onClose: () => void
  onOpen: (docId: string) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.querySelector(".is-cited")?.scrollIntoView({ block: "nearest" })
    ref.current?.focus()
  }, [doc.id, passageId])
  const replacement = doc.supersededBy ? docsById.get(doc.supersededBy) : undefined
  const replaces = corpus.find((d) => d.supersededBy === doc.id)

  return (
    <div className="viewer" ref={ref} tabIndex={-1}>
      <PanelHead index="02" id="side-h">
        DOCUMENT
      </PanelHead>
      <button type="button" className="mini" onClick={onClose}>
        ← Library
      </button>
      <h2 className="viewer__title">{doc.title}</h2>
      <p className="mono viewer__meta">
        {doc.kind.toUpperCase()} · {doc.owner} · {fmtDate(doc.date)}
      </p>
      {replacement && (
        <p className="old-flag">
          Replaced by{" "}
          <button type="button" className="link" onClick={() => onOpen(replacement.id)}>
            {replacement.title}
          </button>
          .
        </p>
      )}
      {replaces && (
        <p className="note">
          Replaces{" "}
          <button type="button" className="link" onClick={() => onOpen(replaces.id)}>
            {replaces.title}
          </button>
          .
        </p>
      )}
      {doc.sections.map((s, i) => {
        const cited = `${doc.id}#${i}` === passageId
        return (
          <section key={i} className={`viewer__section ${cited ? "is-cited" : ""}`}>
            <h3>
              {s.heading}
              {cited && <small className="mono"> · CITED</small>}
            </h3>
            <p>{cited ? <Highlight text={s.text} stems={stems} /> : s.text}</p>
          </section>
        )
      })}
    </div>
  )
}

function PanelHead({ index, id, children }: { index: string; id: string; children: React.ReactNode }) {
  return (
    <div className="panel__head mono">
      <span className="panel__index">{index}</span>
      <h2 id={id}>{children}</h2>
      <i aria-hidden="true" />
    </div>
  )
}
