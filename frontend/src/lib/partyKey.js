// A party's name as stored with each MP, turned into the key the manifesto and vote data use. No imports: the daily votes fetcher
// (partyLine.js, run by Node) reads this file too.
const KEYS = {
  labour: "labour",
  "labour (co-op)": "labour",
  conservative: "conservative",
  "liberal democrat": "liberal-democrat",
  "reform uk": "reform-uk",
  "green party": "green",
  "scottish national party": "snp",
  "plaid cymru": "plaid-cymru",
  "democratic unionist party": "dup",
};

export const partyKeyOf = (name) => KEYS[String(name ?? "").toLowerCase()] ?? null;
