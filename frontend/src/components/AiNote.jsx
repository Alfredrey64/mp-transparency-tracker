import { COLORS, FONT_BODY } from "../theme";

// Said wherever a list of votes or bills is explained in plain words.
export default function AiNote({ style }) {
  return (
    <p style={{ margin: 0, fontFamily: FONT_BODY, fontSize: 12, lineHeight: 1.55, color: COLORS.inkSoft, ...style }}>
      The plain summaries are written by AI from Parliament’s official wording, or taken from the proposer’s own explanation. <a href="#/methodology" style={{ color: "inherit", fontWeight: 700, whiteSpace: "nowrap" }}>How they are checked</a>
    </p>
  );
}
