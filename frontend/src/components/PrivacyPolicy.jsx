/** @jsxImportSource react */
import { COLORS, FONT_DISPLAY, FONT_BODY, PAGE_PADDING } from "../theme";
import { PageHeader } from "./shared";
import { IconShield } from "./icons";
import { CONTACT_EMAIL } from "../lib/contact";

function Section({ title, children }) {
  return (
    <section style={{ marginBottom: 16, padding: "16px 20px 18px", background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderLeft: "4px solid var(--page-accent, #2F80ED)", borderRadius: 12, boxShadow: "var(--shadow-1)" }}>
      <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 20, color: COLORS.ink, margin: "0 0 8px" }}>{title}</h2>
      <div style={{ fontFamily: FONT_BODY, fontSize: 15, color: COLORS.inkSoft, lineHeight: 1.7 }}>{children}</div>
    </section>
  );
}

export default function PrivacyPolicy({ onNavigate }) {
  return (
    <div style={{ padding: PAGE_PADDING }}>
      <PageHeader icon={IconShield} title="Privacy Policy" subtitle="Last updated 18 December 2026." maxWidth={760} />

      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <Section title="The short version">
          This site does not have user accounts, does not ask you to log in, and does not collect names, emails, or
          payment details from visitors. It's a read-only tool for browsing public UK Parliament data. The “personal
          data” you'll see on this site is about Members of Parliament, public figures acting in their public role,
          published under the UK Parliament's own official registers.
        </Section>

        <Section title="What we don't do">
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li style={{ marginBottom: 8 }}>No advertising, and no tracking of you across other sites.</li>
            <li style={{ marginBottom: 8 }}>No cookies.</li>
            <li style={{ marginBottom: 8 }}>No account creation, sign-in, or password storage.</li>
            <li>No sale or sharing of visitor data. There isn't any to sell.</li>
          </ul>
        </Section>

        <Section title="What is stored, and where">
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li style={{ marginBottom: 8 }}>
              <strong style={{ color: COLORS.ink }}>Your device only:</strong> a few preferences are saved in your
              browser's local storage: light or dark mode if you choose dark, your text and display choices, the MPs you follow, a postcode or
              constituency you pick, and whether help boxes are open. They never leave your device and aren't visible to us.
            </li>
            <li style={{ marginBottom: 8 }}>
              <strong style={{ color: COLORS.ink }}>Saved copies of pages:</strong> so the site can open without a
              connection, your browser keeps copies of the site's files and of figures you have looked at. They stay on
              your device, you can clear them in your browser's site settings, and they are not sent anywhere.
            </li>
            <li style={{ marginBottom: 8 }}>
              <strong style={{ color: COLORS.ink }}>Standard web infrastructure:</strong> like any website, the
              hosting provider may log basic technical request data (such as IP address) as part of normal web
              delivery. The fonts are served from this site, so no request goes to a font provider. This site doesn't request or process that data itself.
            </li>
          </ul>
        </Section>

        <Section title="Postcode lookups">
          Some pages can look up a postcode: your MP, your area, your council, when you next vote, and who is on your ballot. When you press Find, your
          browser sends the postcode straight to the service that answers it, and we never see it and do not keep it. The services are postcodes.io (which
          turns a postcode into the areas it sits in) and, only on the Who is on my ballot page, Democracy Club (which says which elections a postcode votes in
          and who is standing). Each has its own privacy policy, and they may keep ordinary request logs. We do not send your name or anything else with the postcode.
        </Section>

        <Section title="Other services your browser contacts">
          <p style={{ marginTop: 0 }}>
            A page that shows something near you turns your postcode into a point on the map (a latitude and longitude) in your browser, and the cards below ask these
            services about that point. The postcode itself is not sent to them. Each may keep ordinary request logs, and each has its own privacy policy.
          </p>
          <ul style={{ margin: "0 0 12px", paddingLeft: 20 }}>
            <li style={{ marginBottom: 8 }}>data.police.uk (street crime within about a mile).</li>
            <li style={{ marginBottom: 8 }}>The Food Standards Agency's ratings service (food hygiene ratings nearby).</li>
            <li style={{ marginBottom: 8 }}>The Environment Agency (flood warnings near the point).</li>
            <li>Map layers hosted on ArcGIS (Scottish Parliament constituencies, and water company sewage overflow records).</li>
          </ul>
          <p>
            Two more are used whether or not you give a postcode. Our database host, Supabase, answers the requests for MP and peer records, so it sees the
            same technical details any web host does, such as your IP address. The Carbon Intensity service supplies the live electricity figures on the pages that show them. Where a photograph
            is not stored on this site, a picture may be fetched from UK Parliament's Members' service or from Wikimedia.
          </p>
          <p style={{ marginBottom: 0 }}>We do not add your name or anything that identifies you to any of these requests.</p>
        </Section>

        <Section title="Visit counts">
          We count visits with Vercel Web Analytics, which is built to be private. It uses no cookies and does not follow
          you across other sites. It counts which page was opened and gives rough, anonymous totals, such as the country
          and the type of browser or device. It records no names or other personal details. The only thing sent about
          where you are on this site is the name of the page. We never send the postcode, search, donor name or MP you
          look up. If a page fails to draw on your device, that is counted the same way, under the page’s name, so it can be found and
          fixed; the error message itself is not sent. If your browser sends a Do Not Track or Global Privacy Control signal, we switch counting off.
        </Section>

        <Section title="Where the MP data comes from">
          All MP, financial interest, voting, and bill data comes from official public sources: UK Parliament's own
          published records on its members, the Register of Members' Financial Interests, and its record of Commons
          votes. Donor industry tags are additionally cross-referenced against public UK Companies House records.
          Nothing here is submitted by site visitors. See Data & Methodology for the full list of sources.
        </Section>

        <Section title="Third-party links">
          This site links out to official sources (parliament.uk, Companies House, news outlets, and similar) for
          verification. Once you follow a link, that site's own privacy policy applies. We have no control over
          external sites.
        </Section>

        <Section title="Changes to this policy">
          If this site's data practices change (for example, if a comment feature is ever added), this
          page will be updated and the "last updated" date above will change accordingly.
        </Section>

        <Section title="Questions or corrections">
          If you believe information about you (or anyone) is displayed inaccurately, see the{" "}
          <button
            onClick={() => onNavigate("terms")}
            style={{ background: "none", border: "none", padding: 0, font: "inherit", color: COLORS.accentText, fontWeight: 600, cursor: "pointer" }}
          >
            Terms & Conditions
          </button>{" "}
          page for how source data and corrections are handled. To ask a question about your information, or to ask for something to be corrected, write to{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: COLORS.accentText, fontWeight: 600 }}>{CONTACT_EMAIL}</a>.
        </Section>
      </div>
    </div>
  );
}
