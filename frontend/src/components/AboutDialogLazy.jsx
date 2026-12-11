import { lazy } from "react";

// The box is loaded the first time a name is pressed, so it is not part of a first visit.
const AboutDialogLazy = lazy(() => import("./AboutDialog"));
export default AboutDialogLazy;
