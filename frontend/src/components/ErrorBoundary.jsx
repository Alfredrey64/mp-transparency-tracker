import { Component } from "react";
import { COLORS, FONT_DISPLAY, FONT_BODY, FONT_MONO, PAGE_PADDING } from "../theme";
import { t } from "../lib/i18n";
import { isStaleFileError, isLeaving, reloadForUpdate, clearSavedFiles } from "../lib/chunkReload";
import Loading from "./Loading";
import { trackPageFailed } from "../lib/analytics";

const REPO_ISSUES_URL = "https://github.com/Alfredrey64/mp-transparency-tracker/issues";

// Without this, a bug in any single page — a shape the matching logic
// didn't expect, a bad response from one of the many APIs this site
// pulls from — takes down the entire app to a blank white screen, with
// no way back except a manual URL edit. React only exposes catching a
// render error to class components (there's no hook equivalent), so this
// has to be one. Placed once, around the routed page content in App.jsx,
// inside the same keyed element that already remounts on navigation — so
// picking any other page from the sidebar clears the crash on its own,
// no reset button or reset logic needed here.
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null, recovering: false };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // No error-tracking service: the Privacy page promises no cookies and only anonymous page counts. A failed page is counted the same way as a visit, by the
    // page's name alone (see trackPageFailed), and the detail stays in the visitor's own console. A visitor who wants to report it has the GitHub link below.
    console.error("Caught by ErrorBoundary:", error, info.componentStack);
    // A page whose file did not arrive is not a bug: load it again once, by itself. While that happens, or while the reader is on the way somewhere else, the loading
    // picture stays up rather than an error box flashing past.
    if (isStaleFileError(error)) { if (reloadForUpdate() || isLeaving()) this.setState({ recovering: true }); }
    else trackPageFailed(this.props.page ?? (window.location.pathname.split("/")[1] || "home"));
  }

  // `quiet`: for an optional extra (a footer, a dialog) whose own failure should not take anything else with it: it simply is not drawn.

  render() {
    if (!this.state.error) return this.props.children;
    if (this.props.quiet) return null;
    if (this.state.recovering) return <Loading />;

    if (isStaleFileError(this.state.error)) {
      return (
        <div style={{ maxWidth: 640, margin: "0 auto", padding: PAGE_PADDING }}>
          <div style={{ background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 14, padding: "28px 26px" }} role="status">
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, color: COLORS.ink, marginBottom: 8 }}>{t("This page could not finish loading")}</div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 14, color: COLORS.inkSoft, lineHeight: 1.6, marginBottom: 16 }}>
              {t("The connection may have dropped, or a newer version of the site was published while this page was open. Refreshing the page usually fixes it.")}
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                onClick={() => clearSavedFiles().then(() => window.location.reload())}
                style={{ fontFamily: FONT_BODY, fontSize: 13.5, fontWeight: 600, padding: "9px 18px", borderRadius: 999, border: "none", background: "#1E4FB8", color: "#fff", cursor: "pointer" }}
              >
                {t("Refresh the page")}
              </button>
              {this.props.onGoHome && (
                <button
                  onClick={this.props.onGoHome}
                  style={{ fontFamily: FONT_BODY, fontSize: 13.5, fontWeight: 600, padding: "9px 18px", borderRadius: 999, border: `1px solid ${COLORS.hairline}`, background: "transparent", color: COLORS.ink, cursor: "pointer" }}
                >
                  {t("Back to Overview")}
                </button>
              )}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div style={{ maxWidth: 640, margin: "0 auto", padding: PAGE_PADDING }}>
        <div
          style={{
            background: "#9C3B3B14", border: "1px solid #9C3B3B33", borderRadius: 14,
            padding: "28px 26px",
          }}
        >
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, color: COLORS.ink, marginBottom: 8 }}>
            {this.props.site ? t("The site hit a problem") : t("Something broke on this page")}
          </div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 14, color: COLORS.inkSoft, lineHeight: 1.6, marginBottom: 16 }}>
            {this.props.site ? t("Reloading usually fixes it. If it keeps happening, the report link below reaches the person who built the site.") : t("Not the rest of the site: just this one page hit a bug. Pick anything else from the menu, or reload to try this page again.")}
          </div>
          <div
            style={{
              fontFamily: FONT_MONO, fontSize: 12, color: "#9C3B3B", background: "#9C3B3B0c",
              border: "1px solid #9C3B3B22", borderRadius: 8, padding: "10px 13px", marginBottom: 18,
              wordBreak: "break-word",
            }}
          >
            {this.state.error?.message || String(this.state.error)}
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              onClick={() => (this.props.site ? clearSavedFiles().then(() => window.location.reload()) : window.location.reload())}
              style={{
                fontFamily: FONT_BODY, fontSize: 13.5, fontWeight: 600, padding: "9px 18px", borderRadius: 999,
                border: "none", background: "#9C3B3B", color: "#fff", cursor: "pointer",
              }}
            >
              {t("Reload this page")}
            </button>
            {this.props.onGoHome && (
              <button
                onClick={this.props.onGoHome}
                style={{
                  fontFamily: FONT_BODY, fontSize: 13.5, fontWeight: 600, padding: "9px 18px", borderRadius: 999,
                  border: `1px solid ${COLORS.hairline}`, background: "transparent", color: COLORS.ink, cursor: "pointer",
                }}
              >
                {t("Back to Overview")}
              </button>
            )}
            <a
              href={REPO_ISSUES_URL}
              target="_blank"
              rel="noreferrer"
              style={{
                fontFamily: FONT_BODY, fontSize: 13.5, fontWeight: 600, padding: "9px 18px", borderRadius: 999,
                border: `1px solid ${COLORS.hairline}`, background: "transparent", color: COLORS.inkSoft,
                textDecoration: "none", display: "inline-flex", alignItems: "center",
              }}
            >
              {t("Report this on GitHub")} ↗
            </a>
          </div>
        </div>
      </div>
    );
  }
}
