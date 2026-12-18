/** @jsxImportSource react */
import { COLORS, FONT_DISPLAY, FONT_BODY, PAGE_PADDING } from "../theme";
import { PageHeader } from "./shared";
import { IconBook } from "./icons";
import { CONTACT_EMAIL } from "../lib/contact";

function Section({ title, children }) {
  return (
    <section style={{ marginBottom: 16, padding: "16px 20px 18px", background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderLeft: "4px solid var(--page-accent, #2F80ED)", borderRadius: 12, boxShadow: "var(--shadow-1)" }}>
      <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 20, color: COLORS.ink, margin: "0 0 8px" }}>{title}</h2>
      <div style={{ fontFamily: FONT_BODY, fontSize: 15, color: COLORS.inkSoft, lineHeight: 1.7 }}>{children}</div>
    </section>
  );
}

export default function TermsConditions() {
  return (
    <div style={{ padding: PAGE_PADDING }}>
      <PageHeader icon={IconBook} title="Terms & Conditions" subtitle="Last updated 18 December 2026." maxWidth={760} />

      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <Section title="What this site is">
          Domesday Live is an independent, non-commercial project that aggregates publicly available UK
          Parliament data, declared financial interests, voting records, bills, and All-Party Parliamentary Group
          information, into one place. It is not affiliated with, endorsed by, or operated by the UK Parliament,
          the Houses of Commons or Lords, any political party, or Companies House.
        </Section>

        <Section title="Accuracy and data sources">
          <p>
            Data comes from official public registers and, in the case of donor industry tags, is cross-referenced
            against Companies House records by matching names. That matching can be wrong. Specifically:
          </p>
          <ul style={{ margin: "0 0 12px", paddingLeft: 20 }}>
            <li style={{ marginBottom: 8 }}>Source registers are updated on their own schedule. This site may lag behind the live official record.</li>
            <li style={{ marginBottom: 8 }}>Donor “sector” tags reflect a company's registered industry classification, not a statement about that donor's or MP's views, intentions, or conduct.</li>
            <li style={{ marginBottom: 8 }}>Where a donor is not confidently identified, no sector is shown. That is not the same as confirming they have no industry ties.</li>
            <li>Always check the linked official source before relying on any figure for a decision.</li>
          </ul>
          <p style={{ marginBottom: 0 }}>
            This site is provided "as is," without warranty of any kind, express or implied, including accuracy,
            completeness, or fitness for a particular purpose.
          </p>
        </Section>

        <Section title="Not legal, financial, or professional advice">
          Nothing on this site constitutes legal, financial, journalistic, or professional advice. Aggregated
          correlations shown between donations and voting records are descriptive, not evidence of intent or
          wrongdoing, correlation is not causation.
        </Section>

        <Section title="Who owns this site">
          <p>
            Domesday Live, including its name, design, source code, diagrams, illustrations, original writing, plain-English explanations and the way the
            data is gathered, checked and put together, is the work of Alfred Reynolds and is © 2026 Alfred Reynolds. All rights are reserved.
          </p>
          <p>
            You may not copy, mirror, re-host, republish, sell or build a copy or lookalike of this site or any substantial part of it, and you may not
            present its work as your own, without written permission. A short quotation or a screenshot with a clear credit to Domesday Live and a link
            to the page is welcome for news, study and comment. The code can be read on GitHub so that anyone can check how the figures are put together. Reading it does not give
            anyone a licence to reuse it.
          </p>
          <p style={{ marginBottom: 0 }}>
            The official data underneath belongs to its publishers and stays under their licences, such as the Open Parliament Licence and the Open
            Government Licence. Anyone can use that data straight from its source. To ask for permission to reuse anything of ours, write to{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: COLORS.accentText, fontWeight: 600 }}>{CONTACT_EMAIL}</a>.
          </p>
        </Section>

        <Section title="Acceptable use">
          You may browse and reference this site for personal, educational, or journalistic purposes. You may not
          use it to harass, defame, or make unfounded accusations against any individual named on it. Heavy automated
          scraping or copying of this site is not allowed. For bulk data, please go to the original official registers
          directly.
        </Section>

        <Section title="Limitation of liability">
          To the fullest extent permitted by law, this site's operator is not liable for any loss or damage arising
          from reliance on information presented here, including inaccuracies inherited from source data or
          introduced by automated processing.
        </Section>

        <Section title="Corrections">
          If you identify an inaccuracy, including a misapplied donor sector tag, it can be corrected at the data
          level and republished. This is a best-effort independent project, not a newsroom with a formal complaints
          process, but errors are taken seriously. To report one, write to{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: COLORS.accentText, fontWeight: 600 }}>{CONTACT_EMAIL}</a>.
        </Section>

        <Section title="Changes to these terms">
          These terms may be updated as the site's features change. Continued use after an update means you accept
          the revised terms.
        </Section>
      </div>
    </div>
  );
}
