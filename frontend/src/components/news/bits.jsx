/** @jsxImportSource react */
import { STANCE } from "../../lib/newsStance";
import Portrait from "../Portrait";
import { PHOTOS } from "../../data/outletPeople";
import { OWNERS } from "../../data/outletOwners";
import { NAMES, MARK_FILE, initials } from "./words";
import "./faces.css";

// A small square logo for an outlet. Decorative: its name is always written beside it or given by the button it is in.
export function OutletMark({ source, size = 22 }) {
  return <img className="nw-mark" src={`/outlets/${MARK_FILE[source] ?? source}.png`} alt="" width={size} height={size} loading="lazy" decoding="async" style={{ width: size, height: size }} />;
}

// An editor or owner: their photo where a free one exists, otherwise their initials. Decorative, as the name is always written beside it.
export function Face({ name, size = 40 }) {
  const photo = PHOTOS[name];
  const box = { width: size, height: size };
  if (photo) return <img className="nw-face" src={`/outlets/people/${photo.file}.jpg`} alt="" width={size} height={size} loading="lazy" decoding="async" style={box} />;
  const hue = [...name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 360, 7);
  return <span className="nw-face" data-initials="1" aria-hidden="true" style={{ ...box, fontSize: Math.round(size * 0.36), "--hue": hue }}>{initials(name)}</span>;
}

// ownership with no owner to picture: a heart for charity and non-profit, people for members
const KIND_ICON = { trust: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" };

// An owner: a person's face, a company's logo, or for ownership that is no one in particular, a mark standing for it.
export function OwnerMark({ id, size = 40 }) {
  const o = OWNERS[id];
  const box = { width: size, height: size };
  if (PHOTOS[o.name]) return <Face name={o.name} size={size} />;
  if (o.logo) return <span className="nw-logo" data-wide={o.wide ? "1" : undefined} style={o.wide ? { width: Math.round(size * 1.7), height: size } : box}><img src={`/outlets/owners/${o.logo}.png`} alt="" loading="lazy" decoding="async" /></span>;
  if (o.mark) return <OutletMark source={o.mark} size={size} />;
  if (id === "charity" || id === "nonprofit") return <span className="nw-logo" data-icon="1" style={box} aria-hidden="true"><svg width="60%" height="60%" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d={KIND_ICON.trust} /></svg></span>;
  return <Face name={o.name} size={size} />;
}

// The MPs a headline is about, as faces with their names.
export function People({ people, size = 40, names = true }) {
  if (!people?.length) return null;
  return (
    <ul className="nw-people" aria-label="MPs named" data-names={names ? "1" : undefined}>
      {people.map((p) => (
        <li key={p.id} title={p.name}>
          <Portrait name={p.name} photo={p.photo} colour={p.colour} size={size} />
          {names ? <span>{p.name}</span> : <span className="nw-sr">{p.name}</span>}
        </li>
      ))}
    </ul>
  );
}

// The label beside an outlet's name: what kind of outlet it is, or which way it leans.
export function Stance({ source }) {
  const s = STANCE[source];
  return s ? <span className="nw-stance" data-flag={s.flag ? "1" : undefined} data-party={s.party} title={s.note}>{s.tag}</span> : null;
}

// Who published it: the outlet's name and when, then on a line of its own what kind of outlet it is. The same wherever a headline is shown.
export function Byline({ source, when }) {
  return (
    <span className="nw-byline">
      <b>{NAMES[source]}</b>
      {when && <span className="nw-when">{when}</span>}
      <Stance source={source} />
    </span>
  );
}

export const Out = ({ href, children, ...rest }) => <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>;
