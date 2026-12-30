/** @jsxImportSource react */
import { useState } from "react";
import { initials } from "../lib/partyHistory";
import "../leaderface.css";

// A party leader's face in a small circle, beside an amount of money. Initials sit behind it in case the photo cannot load, and a party with no leader held gets a
// plain group of people. It is decoration: the words beside it say which party and, in the pop-up, who leads it.
export default function LeaderFace({ leader, size = 36, colour }) {
  const [broken, setBroken] = useState(null);
  return (
    <span className="lf" aria-hidden="true" style={{ "--ls": `${size}px`, "--lc": colour }}>
      {leader ? <span>{initials(leader.name)}</span> : (
        <svg width="62%" height="62%" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="7.500" r="3.500" /><path d="M6 19c0-4 2.500-6 6-6s6 2 6 6z" /><circle cx="5" cy="10" r="2.200" /><circle cx="19" cy="10" r="2.200" /></svg>
      )}
      {leader?.photo && broken !== leader.photo && <img src={leader.photo} alt="" width={size} height={size} decoding="async" onError={() => setBroken(leader.photo)} />}
    </span>
  );
}
