/** @jsxImportSource react */

// A name that opens the box when pressed. It reads as a link (underlined), but is a button: it does something on this page rather than going to another.
export default function AboutName({ name, kind, description, register, more, open, style, children }) {
  return (
    <button type="button" style={{ font: "inherit", color: "inherit", background: "none", border: 0, padding: 0, margin: 0, textAlign: "left", cursor: "pointer", textDecoration: "underline", textDecorationColor: "currentColor", textDecorationThickness: 1, textUnderlineOffset: 3, overflowWrap: "anywhere", ...style }} onClick={(e) => open({ name, kind, description, register, more }, e.currentTarget)} aria-haspopup="dialog">
      {children ?? name}
    </button>
  );
}
