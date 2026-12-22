/** @jsxImportSource react */
import Portrait from "../Portrait";
import { NAMES, WITH_ICON } from "./words";

const LETTERS = { sky: ["SKY", "#0f2c63"], scotsman: ["TS", "#1f4b7a"], newsletter: ["NL", "#7a1f2b"] };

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

export const Out = ({ href, children, ...rest }) => <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>;
