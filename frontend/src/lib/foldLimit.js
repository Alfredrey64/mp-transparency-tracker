import { createContext } from "react";

// How far down a profile's left column should reach before it is folded: the foot of the summary card it is lined up with (see ProfileGrid.jsx). Null away from that layout.
export const FoldLimit = createContext(null);
