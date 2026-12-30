/** @jsxImportSource react */
import { useState } from "react";
import DonorFace from "./DonorFace";
import { shortParty } from "../lib/seatElections";
import { formatDate } from "../lib/format";
import { donorFace } from "../lib/donorFaces";

const FIRST = 12;

// Everything declared in one industry, one card for each pair of giver and MP: both pictures, what the entries add up to, and a bar against the largest.
export default function DonorPairs({ pairs, mpInfo }) {
  const [all, setAll] = useState(false);
  const lead = Math.max(1, pairs[0]?.total ?? 1);
  const shown = all ? pairs : pairs.slice(0, FIRST);
  // some marks are used under a licence that asks for the credit to be shown
  const credits = [...new Set(shown.flatMap((p) => { const c = donorFace(p.donor)?.credit; return c ? [`${p.donor}: ${c}`] : []; }))];
  return (
    <>
      <ul className="dp-list">
        {shown.map((p) => {
          const info = mpInfo.get(p.mpName);
          return (
            <li key={p.key} className="dp-card" style={{ "--pc": p.partyColor }}>
              <div className="dp-top">
                <DonorFace name={p.donor} size={46} />
                <span className="dp-arrow" aria-hidden="true" />
                <DonorFace name={p.mpName} photo={info?.thumbnail_url} status="Individual" size={46} />
                <b className="dp-sum">£{Math.round(p.total).toLocaleString()}</b>
              </div>
              <p className="dp-from">{p.donor}</p>
              <p className="dp-to"><span>to</span> <b>{p.mpName}</b>{info?.party ? `, ${shortParty(info.party)}` : ""}</p>
              <p className="dp-when">{p.count === 1 ? "1 entry" : `${p.count} entries added together`}{p.last ? `, ${p.count === 1 ? "registered" : "latest"} ${formatDate(p.last)}` : ""}</p>
              <i className="dp-bar" aria-hidden="true" style={{ "--w": p.total / lead }} />
            </li>
          );
        })}
      </ul>
      {credits.length > 0 && <p className="dp-credit">{credits.join(". ")}</p>}
      {pairs.length > FIRST && (
        <button type="button" className="dp-all" aria-expanded={all} onClick={() => setAll((v) => !v)}>
          {all ? "Show the largest only" : `Show all ${pairs.length}`}
        </button>
      )}
    </>
  );
}
