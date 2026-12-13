/** @jsxImportSource react */
import { CardShell } from "./MpCards";
import MinisterSections from "./story/MinisterSections";
import { useDataFile } from "../lib/useDataFile";
import { ministersInterests } from "../lib/dataFiles";
import { ministerFor, jobsOf } from "../lib/ministersView";

// The card on a minister's profile (MP or peer). Nothing is drawn for anyone who is not on the government's List of Ministers' Interests.
export default function MinisterBox({ memberId }) {
  const { data } = useDataFile(ministersInterests);
  const minister = ministerFor(data, memberId);
  if (!minister) return null;
  return (
    <CardShell title="Declared as a minister">
      <p className="mi-intro">As {jobsOf(minister).join("; and as ")}. From the government's List of Ministers' Interests, {data.edition}. It includes what the government's adviser judges relevant about their family, and gives no amounts.</p>
      <MinisterSections minister={minister} heading="h2" />
      <p className="mi-intro mi-links">
        <a href={data.url} target="_blank" rel="noreferrer">The list on GOV.UK ↗<span className="sr-only"> (opens in a new tab)</span></a>
        <a href="#/ministersInterests">Every minister's interests</a>
      </p>
    </CardShell>
  );
}
