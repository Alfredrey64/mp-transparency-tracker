import { FONT_BODY, readable } from "../theme";

// What a section says when its figures could not be fetched. Kept on its own so that the home page, which needs only this, does not bring the whole of the MP cards with it on a first visit.
export function LoadFailedNote({ item = "this" }) {
  return (
    <div
      style={{
        fontFamily: FONT_BODY, fontSize: 14.5, color: readable("#9C3B3B"), background: "#9C3B3B14",
        border: "1px solid #9C3B3B33", borderRadius: 8, padding: "10px 13px", lineHeight: 1.5,
      }}
    >
      Couldn't load {item}. This looks like a connection problem, not an empty record. Try refreshing the page.
    </div>
  );
}
