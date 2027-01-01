import { describe, expect, it } from "vitest";
import { decode, pageTurn, pager, parseClients, parseList, parsePeople, parseProfile, sameName, viewState } from "./lobbyistProfiles.js";

const table = (id, rows) => `<table class="x" id="page:form:${id}"><tbody id="t">${rows.map((r) => `<tr>${r.map((c) => `<td><span>${c}</span></td>`).join("")}</tr>`).join("")}</tbody></table>`;
const PROFILE = `<h2>Key registration information</h2><table><tr><th>Company Number</th><td>1234567</td></tr></table>
<span>Website</span><span>www.example.co.uk</span><span>Alternative trading names</span><span>Registered since</span>
<h3>Current client list (July to September 2026)</h3>
<p>Is there in place an undertaking to comply with a code of conduct?</p><span>Yes</span>
<p>Details of where the code of conduct can be found</p><a>https://example.org/code</a>
${table("clientsTableLeft", [["Alpha &amp; Sons"], ["Beta"]])}${table("clientsTableRight", [["Gamma"]])}
${table("affiliatesTableLeft", [["Ann Person", "Director"], ["", "Director"]])}`;

describe("the Registrar's public register", () => {
  it("turns page codes back into characters", () => {
    expect(decode("A &amp; B &#39;C&#39; &#x2013;")).toBe("A & B 'C' –");
  });
  it("reads the firms in the search list", () => {
    const html = `<tr><td><a href="/CLR_Public_Profile?id=001abc">Alpha Ltd</a></td></tr><tr><td>No link</td></tr>`;
    expect(parseList(html)).toEqual([{ name: "Alpha Ltd", id: "001abc" }]);
  });
  it("reads a firm's profile", () => {
    expect(parseProfile(PROFILE)).toEqual({ number: "01234567", website: "https://www.example.co.uk", quarter: "July to September 2026", code: true, codeLink: "https://example.org/code" });
    expect(parseProfile("<h1>Something went wrong</h1>")).toBeNull();
  });
  it("reads clients and the people named, leaving out empty rows", () => {
    expect(parseClients(PROFILE)).toEqual(["Alpha & Sons", "Beta", "Gamma"]);
    expect(parsePeople(PROFILE)).toEqual([["Ann Person", "Director"]]);
  });
  it("finds the link that turns a page and sends back the page's hidden fields", () => {
    const html = `<a href="#" id="p:clientsForm:j_id9" onclick="x()">Next clients</a><input type="hidden" name="com.salesforce.visualforce.ViewState" value="abc&amp;d" />`;
    const next = pager(html, "clientsForm", "Next clients");
    expect(next).toEqual({ form: "p:clientsForm", link: "p:clientsForm:j_id9" });
    expect(pager(html, "otherForm", "Next clients")).toBeNull();
    const body = new URLSearchParams(pageTurn(viewState(html), next));
    expect(body.get("AJAXREQUEST")).toBe("_viewRoot");
    expect(body.get("com.salesforce.visualforce.ViewState")).toBe("abc&d");
    expect(body.get("p:clientsForm:j_id9")).toBe("p:clientsForm:j_id9");
  });
  it("matches a firm's name whether it says Ltd or Limited", () => {
    expect(sameName("Alpha & Sons Limited", "Alpha and Sons Ltd.")).toBe(true);
    expect(sameName("Alpha Ltd", "Alpha Group Ltd")).toBe(false);
    expect(sameName("", "")).toBe(false);
  });
});
