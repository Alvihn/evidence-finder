# Evidence Finder — Lab.02

**Live demo:** https://alvihn.github.io/evidence-finder/

Ask a question about the handbook of a fictional company and get **the passages that answer it**, not a made-up answer. Each result shows why it matched, warns when its document has been replaced by a newer one, and the page says plainly when there is no good evidence. Everything runs in the browser.

## What it shows

- **Evidence, not generation.** Results are real passages with the matching words highlighted and a link into the full document with the cited section marked.
- **Explainable ranking.** "Why it matched" breaks each score into the words found, synonyms used, words found side by side, and any penalty.
- **Knows what is out of date.** Documents can replace older ones. Passages from a replaced document still appear, ranked lower and flagged with a link to the current version, because outdated answers are the most common way knowledge bases mislead people.
- **Honest confidence.** Strong / partial / no good evidence, judged on how much of the question the top passage covers and how distinctive its matches are. The best of a bad set is still reported as bad.
- **Everyday language.** A small synonym map (vacation → leave, laptop → device, wfh → remote) with synonym matches discounted, so the word you typed counts most.
- **Shareable searches.** The question is kept in the URL.

## How it works

```
documents ──► sections (passages) ──► tokens (lowercase, stopwords, light stemming)
                                           │
question ──► tokens ──► + synonyms ──► BM25 per passage ──► + side-by-side bonus
                                                         ──► × 0.55 if the document was replaced
                                                         ──► top 6 + confidence + per-term reasons
```

- `src/search/text.ts`: tokenising, stemming, stopwords and synonyms
- `src/search/engine.ts`: index, BM25 search, confidence and highlighting
- `src/search/corpus.ts`: the fictional *Harbor & Pine Logistics* handbook (13 documents, 42 passages)
- `src/search/engine.test.ts`: tests (stemming, retrieval, synonyms, replaced documents, no-evidence, phrases)
- `src/App.tsx`: the page

Keyword retrieval is deliberate: it is fast, runs anywhere without a server or API key, and every ranking decision can be explained. The same interface could sit in front of embedding search or a language model that must cite these passages.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # search tests
npm run build    # production build in dist/
```

Built with React, TypeScript and Vite. Deployed to GitHub Pages by `.github/workflows/pages.yml`.

## About the documents

Harbor & Pine Logistics is fictional. Every document, name and number was written for this demo.

---

Built by [Alvin Tamale](https://alvihn.github.io/alvihn-portfolio/).
