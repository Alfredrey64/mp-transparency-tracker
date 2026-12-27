// The front page's next three dated changes, each opening the full list.
import { useState } from "react";
import SoonCard from "./SoonCard";
import { useSeen } from "../lib/useSeen";
import { CHANGES } from "../data/comingChanges";
import { wageChanges, splitChanges } from "../lib/comingChanges";
import payWork from "../data/payWork.json";

export default function NextChanges() {
  const [today] = useState(() => new Date());
  // the cards arrive, and their calendars turn, when the row first comes into view
  const [ref, seen] = useSeen("0px");
  const next = splitChanges([...CHANGES, ...wageChanges(payWork)], today).coming.slice(0, 3);
  return (
    <div className="soon-row" ref={ref}>
      {next.map((c, i) => <SoonCard key={c.id} change={c} today={today} seen={seen} order={i} />)}
    </div>
  );
}
