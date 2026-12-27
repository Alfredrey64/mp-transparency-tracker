// The front page's next three dated changes, each opening the full list.
import { useState } from "react";
import TopicMark from "./TopicMark";
import SoonCard from "./SoonCard";
import { usePhone } from "../lib/usePhone";
import { CHANGES, TOPICS } from "../data/comingChanges";
import { wageChanges, splitChanges, daysTo, inWords } from "../lib/comingChanges";
import { formatDate } from "../lib/format";
import payWork from "../data/payWork.json";

const card = { display: "grid", gap: 6, alignContent: "start", minHeight: 132, boxSizing: "border-box", padding: "14px 16px", textAlign: "center", justifyItems: "center", textDecoration: "none", font: "500 13px/1.5 'Public Sans', system-ui, sans-serif", color: "var(--c-ink)", background: "var(--c-paper-card)", border: "1px solid var(--c-hairline)", borderTop: "5px solid var(--t)", borderRadius: 16, boxShadow: "var(--shadow-1)" };

export default function NextChanges() {
  const [today] = useState(() => new Date());
  const phone = usePhone();
  const next = splitChanges([...CHANGES, ...wageChanges(payWork)], today).coming.slice(0, 3);
  if (phone) return next.map((c) => <SoonCard key={c.id} change={c} today={today} />);
  return next.map((c) => (
    <a key={c.id} href="#/thisWeek/changes" style={{ ...card, "--t": TOPICS[c.topic].colour }}>
      <span style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 700, color: "var(--t)" }}><TopicMark topic={c.topic} size={15} />{c.when ?? formatDate(c.date)}, {inWords(daysTo(c.date, today))}</span>
      <b style={{ font: "700 17px/1.3 'Newsreader', Georgia, serif" }}>{c.title}</b>
      {c.to && <span>{c.from && <>{c.from} to </>}<b>{c.to}</b> {c.unit}</span>}
    </a>
  ));
}
