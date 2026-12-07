import { COLORS, FONT_BODY } from "../theme";

// One manifesto promise, ticked in the party's colour.
export default function BulletLine({ children, small, color = COLORS.accent }) {
  return (
    <li style={{ display: "flex", gap: 9, alignItems: "flex-start" }}>
      <svg aria-hidden="true" width={small ? 14 : 15} height={small ? 14 : 15} viewBox="0 0 20 20" fill="none" style={{ flexShrink: 0, marginTop: small ? 1.5 : 2 }}>
        <circle cx="10" cy="10" r="10" fill={`${color}1c`} />
        <path d="M6 10.2 8.7 13 14 7.5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span style={{ fontFamily: FONT_BODY, fontSize: small ? 13.5 : 14.5, color: COLORS.ink, lineHeight: 1.6 }}>{children}</span>
    </li>
  );
}
