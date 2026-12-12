/** @jsxImportSource react */
import { useState } from "react";
import Unfold from "./Unfold";
import "../ministers.css";

// The register's details for one entry. A long set opens in place, so a list of many entries stays readable.
const SHOWN = 4;

export default function RegisterLines({ lines }) {
  const [open, setOpen] = useState(false);
  const fits = lines.length <= SHOWN + 1;
  const first = fits ? lines : lines.slice(0, SHOWN);
  const list = (items) => <ul className="mi-details">{items.map((line) => <li key={line}>{line}</li>)}</ul>;
  return (
    <>
      {list(first)}
      {!fits && (
        <>
          <Unfold open={open}>{list(lines.slice(SHOWN))}</Unfold>
          <button type="button" className="mi-more" aria-expanded={open} onClick={() => setOpen((v) => !v)}>{open ? "Show fewer details" : `Show all ${lines.length} details`}</button>
        </>
      )}
    </>
  );
}
