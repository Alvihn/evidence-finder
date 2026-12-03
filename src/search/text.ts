// Text normalisation shared by indexing and querying, so both sides see the same tokens.

const STOPWORDS = new Set(
  (
    "a an and are as at be been but by can could do does did for from had has have how i if in into is it its " +
    "me my of on or our should so than that the their them then there these they this to too us was we were " +
    "what when where which who whom why will with would you your about any all also am up out over under more " +
    "most some such only own same just get got need needs much many may might must shall without long often"
  ).split(" "),
)

// Deliberately light suffix stripping: enough to match "approvals"/"approved"/"approve",
// predictable enough to explain to a user.
export function stem(word: string): string {
  let w = word
  if (w.length <= 3) return w
  // 1. Plurals
  if (w.endsWith("ies") && w.length > 4) w = w.slice(0, -3) + "y"
  else if (w.endsWith("sses")) w = w.slice(0, -2)
  else if (w.endsWith("s") && !w.endsWith("ss") && !w.endsWith("us")) w = w.slice(0, -1)
  // 2. One common suffix
  if (w.endsWith("ied") && w.length > 4) w = w.slice(0, -3) + "y"
  else if (w.endsWith("ing") && w.length > 5) w = w.slice(0, -3)
  else if (w.endsWith("ed") && w.length > 4) w = w.slice(0, -2)
  else if (w.endsWith("ment") && w.length > 6) w = w.slice(0, -4)
  else if (w.endsWith("ly") && w.length > 5) w = w.slice(0, -2)
  // 3. Trailing e, so "approve" and "approved" meet at "approv"
  if (w.endsWith("e") && w.length > 4) w = w.slice(0, -1)
  return w
}

export function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’']/g, "")
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

export function tokenize(text: string): string[] {
  return tokenizeWithSurface(text).map(([s]) => s)
}

// [stem, the word as written] pairs, so stems can be shown to people as real words.
export function tokenizeWithSurface(text: string): [string, string][] {
  return words(text)
    .filter((w) => !STOPWORDS.has(w))
    .map((w) => [stem(w), w])
}

// Everyday words people search with → the words the documents actually use.
// Keys and values are raw words; they are stemmed when used.
const SYNONYM_GROUPS: string[][] = [
  ["leave", "vacation", "holiday", "pto", "time off"],
  ["laptop", "computer", "device", "machine"],
  ["remote", "home", "wfh", "hybrid"],
  ["expense", "reimburse", "reimbursement", "claim", "spend"],
  ["password", "passphrase", "credential", "login"],
  ["sick", "illness", "ill", "unwell"],
  ["manager", "supervisor", "lead", "boss"],
  ["incident", "outage", "downtime"],
  ["phishing", "scam", "suspicious"],
  ["salary", "pay", "paid", "payday", "payroll", "wage"],
  ["decide", "decision", "agreed", "agree"],
  ["doctor", "medical", "clinic"],
  ["travel", "trip", "flight"],
  ["new", "starter", "onboarding", "joiner"],
  ["delivery", "shipment", "parcel", "consignment"],
  ["late", "delay", "delayed", "overdue"],
]

const SYNONYMS = new Map<string, string[]>()
for (const group of SYNONYM_GROUPS) {
  const stems = [...new Set(group.flatMap((g) => tokenize(g)))]
  for (const s of stems) SYNONYMS.set(s, stems.filter((x) => x !== s))
}

export function synonymsOf(stemmed: string): string[] {
  return SYNONYMS.get(stemmed) ?? []
}
