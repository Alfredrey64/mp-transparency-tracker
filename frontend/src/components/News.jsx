import { useEffect, useState } from "react";
import { PageHeader } from "./shared";
import { IconNews } from "./icons";
import Headlines from "./news/Headlines";
import Proposals from "./news/Proposals";
import Owners from "./news/Owners";
import Compare from "./news/Compare";
import { usePeople } from "./news/usePeople";
import { PAGE_PADDING } from "../theme";
import "../news.css";

// "In the news": what the outlets are leading on, grouped by story, and what the government is proposing. The headlines come live from the publishers' own feeds (api/news.js);
// the proposals move on by themselves as bills and consultations appear in the records. Only headlines and links are shown, never the articles.

const FRESH_FOR = 10 * 60e3;
const KEPT = "news:last"; // the last good answer on this device, shown (and said to be older) if a live read fails
const KEEP_FOR = 24 * 3600e3;
let saved = null; // the last answer, so coming back to the page does not load it again

const lastKept = () => {
  if (saved) return saved.data;
  try { const data = JSON.parse(window.localStorage.getItem(KEPT)); return Array.isArray(data?.stories) && Date.now() - data.at < KEEP_FOR ? data : null; } catch { return null; }
};

function useNews() {
  const [fresh] = useState(() => (saved && Date.now() - saved.got < FRESH_FOR ? saved.data : null));
  const [state, setState] = useState({ data: fresh, failed: false });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (attempt === 0 && fresh) return undefined;
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 12000);
    let alive = true;
    fetch("/api/news", { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => {
        if (!Array.isArray(data?.stories)) throw new Error("not the headlines");
        saved = { data, got: Date.now() };
        try { window.localStorage.setItem(KEPT, JSON.stringify(data)); } catch { /* private window, or no room: nothing kept */ }
        if (alive) setState({ data, failed: false });
      })
      .catch(() => { if (alive) setState({ data: lastKept(), failed: true }); })
      .finally(() => clearTimeout(timer));
    return () => { alive = false; clearTimeout(timer); stop.abort(); };
  }, [attempt]); // eslint-disable-line react-hooks/exhaustive-deps
  // what is showing stays while it is read again, so nothing collapses under the button that was pressed
  return { ...state, again: () => { setState((s) => ({ ...s, busy: true })); setAttempt((n) => n + 1); } };
}

const VIEWS = [
  { key: "headlines", title: "Headlines", sub: "What the outlets are reporting", colour: "#2F80ED" },
  { key: "compare", title: "Same story, compared", sub: "How each outlet words it", colour: "#1F8A70" },
  { key: "proposals", title: "What’s being proposed", sub: "Plans, bills and announcements", colour: "#7A5AF0" },
  { key: "owners", title: "Who owns the news", sub: "The owners behind the outlets", colour: "#C2611C" },
];
const viewOf = (param) => (VIEWS.some((v) => v.key === param) ? param : "headlines");

export default function News({ param = null }) {
  const [view, setView] = useState(() => viewOf(param));
  const [seen, setSeen] = useState(param);
  if (param !== seen) { setSeen(param); setView(viewOf(param)); }
  const news = useNews();
  const people = usePeople();
  const pick = (key) => {
    setView(key);
    try { window.history.replaceState(null, "", key === "headlines" ? "/news" : `/news/${key}`); } catch { /* the address stays as it was */ }
  };
  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: PAGE_PADDING }}>
      <PageHeader icon={IconNews} title="In the news" subtitle="The day’s political headlines from across the press, side by side, and the proposals now on the way." />
      <div className="nw-views" role="group" aria-label="Choose what to see">
        {VIEWS.map((v) => <button key={v.key} type="button" aria-pressed={view === v.key} style={{ "--sc": v.colour }} onClick={() => pick(v.key)}><b>{v.title}</b><span>{v.sub}</span></button>)}
      </div>
      <div className="nw-view" key={view}>
        {view === "headlines" && <Headlines news={news} people={people} />}
        {view === "compare" && <Compare news={news} />}
        {view === "proposals" && <Proposals news={news} people={people} />}
        {view === "owners" && <Owners />}
      </div>
    </div>
  );
}
