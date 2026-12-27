/** @jsxImportSource react */
import { STANCE } from "../../lib/newsStance";
import Portrait from "../Portrait";
import { NAMES, WITH_ICON } from "./words";

const LETTERS = {
  sky: ["SKY", "#0f2c63"], scotsman: ["TS", "#1f4b7a"], newsletter: ["NL", "#7a1f2b"], c4: ["C4", "#111111"], stv: ["STV", "#0a1f8f"], ft: ["FT", "#8a3b12"], herald: ["HE", "#5b2a86"],
  national: ["TN", "#0b5fa5"], beltel: ["BT", "#14532d"], walesonline: ["WO", "#a4161a"], conhome: ["CH", "#0a5ea8"], libdemvoice: ["LV", "#9a5b00"], guido: ["GF", "#3f3f46"], novara: ["NM", "#b3261e"],
};

// A small square logo for an outlet. Decorative: its name is always written beside it or given by the button it is in.
export function OutletMark({ source, size = 22 }) {
  const [letters, colour] = LETTERS[source] ?? [(NAMES[source] ?? "?").slice(0, 2).toUpperCase(), "#475467"];
  return WITH_ICON.has(source)
    ? <img className="nw-mark" src={`/outlets/${source}.png`} alt="" width={size} height={size} loading="lazy" decoding="async" style={{ width: size, height: size }} />
    : <span className="nw-mark" aria-hidden="true" style={{ width: size, height: size, background: colour, fontSize: size * (letters.length > 2 ? 0.34 : 0.44) }}>{letters}</span>;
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
