/** @jsxImportSource react */
import { useState } from "react";
import FaceImg from "../FaceImg";
import { logoFor } from "../../lib/companyLogos";
import { badgeHue } from "../../lib/holdingsView";
import "../../holdings.css";
import blank from "../../data/blankPortraits.json";

// members Parliament has no photograph of (it sends a grey outline): their initials are shown instead
const NO_PHOTO = new Set(blank);

// Two small pieces shared by the Shares and investments page's pictures and its list: a member's face, and a company's mark.

const initials = (name) => String(name ?? "").replace(/^(the |rt hon |dr |sir |dame |lord |lady |baroness |baron |viscount |earl |countess )+/i, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

// A member's portrait in a ring that says the House (blue for the Commons, gold for the Lords). The sharpest copy kept on this site is drawn (see FaceImg), and a member without a picture shows their initials.
export function HolderFace({ person, size = 44 }) {
  const [failed, setFailed] = useState(false);
  const url = person.id && !NO_PHOTO.has(person.id) ? `/portraits/${person.id}.webp` : null;
  return (
    <span className="hxb-face" data-house={person.house} style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }} aria-hidden="true">
      {url && !failed ? <FaceImg src={url} size={size} width={size} height={size} loading="lazy" onError={() => setFailed(true)} /> : <b>{initials(person.name)}</b>}
    </span>
  );
}

// A few faces overlapping in a row, for "who declares this", with "+n" for the rest.
export function FaceStack({ people, max = 5, size = 30 }) {
  const shown = people.slice(0, max);
  const more = people.length - shown.length;
  return (
    <span className="hxb-stack" aria-hidden="true" style={{ "--s": `${size}px` }}>
      {shown.map((p) => <HolderFace key={`${p.house}${p.id}`} person={p} size={size} />)}
      {more > 0 && <span className="hxb-more">+{more}</span>}
    </span>
  );
}

// A company's own icon (saved on this site, see lib/companyLogos.js), or a lettered badge in a colour that is the same every time for that company.
export function CompanyMark({ k, name, size = 40 }) {
  const src = logoFor(k);
  const [bad, setBad] = useState(false);
  return (
    <span className="hxb-mark" data-logo={src && !bad ? "1" : undefined} style={{ "--h": badgeHue(k), width: size, height: size, fontSize: Math.round(size * 0.42) }} aria-hidden="true">
      {src && !bad ? <img src={src} alt="" width={size} height={size} loading="lazy" decoding="async" onError={() => setBad(true)} /> : String(name).trim().charAt(0).toUpperCase()}
    </span>
  );
}

// How many members declare a holding in a company, as a number and, beside it, who they are: the two are set apart so neither crowds the other.
export function HolderStat({ holders, mps, peers }) {
  return (
    <span className="hxb-stat">
      <span className="hxb-stat-n"><b>{holders}</b><small>{holders === 1 ? "member" : "members"}</small></span>
      <span className="hxb-stat-who">
        {mps > 0 && <span style={{ "--c": "#2C7DA0" }}><i aria-hidden="true" />{mps} MP{mps === 1 ? "" : "s"}</span>}
        {peers > 0 && <span style={{ "--c": "#B7791F" }}><i aria-hidden="true" />{peers} peer{peers === 1 ? "" : "s"}</span>}
      </span>
      <Chevron />
    </span>
  );
}

// The arrow at the end of a row that turns over when the row is open.
export function Chevron() {
  return <svg className="hx-chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6" /></svg>;
}
