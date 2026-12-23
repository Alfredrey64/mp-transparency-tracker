import { describe, it, expect } from "vitest";
import { reportSource, instrumentSource, voteSource, checkRewrite, fromCache, toCache, userMessage, hash, SYSTEM, NOT_ENOUGH, checkExplained, explainSource, entrySource } from "./plainEnglish.js";

const report = { id: 7, committee: "Health and Social Care Committee", title: "Obesity", about: ["The committee looked into how the Government could cut obesity among the 29% of adults it affects."] };
const instrument = { id: "abc", name: "The Fishing (Quotas) Regulations 2026", department: "Defra", summary: ["These Regulations set the 2026 quota for 14 stocks of fish."] };

describe("sources", () => {
  it("builds one from the official wording and skips records with none", () => {
    expect(reportSource(report)).toMatchObject({ key: "report:7", kind: "report", by: "Health and Social Care Committee" });
    expect(instrumentSource(instrument)).toMatchObject({ key: "si:abc", kind: "instrument", by: "Defra" });
    expect(reportSource({ ...report, about: [] })).toBeNull();
    expect(instrumentSource({ ...instrument, summary: undefined })).toBeNull();
  });
  it("sends the model the title, the body and the official text, and a different instruction for each kind", () => {
    const msg = userMessage(reportSource(report));
    expect(msg).toContain("Report: Obesity");
    expect(msg).toContain("Committee: Health and Social Care Committee");
    expect(msg).toContain("29%");
    expect(SYSTEM.report).not.toBe(SYSTEM.instrument);
    expect(SYSTEM.report).toMatch(/Use only facts that are in the text/);
  });
});

describe("checkRewrite", () => {
  const s = reportSource(report);
  const good = "The committee looked at how the Government could bring down obesity, which affects 29% of adults. It asked what is working and what is not.";
  it("accepts a plain paragraph that uses only figures from the source", () => {
    expect(checkRewrite(good, s)).toBe(good);
    expect(checkRewrite(`“${good}”`, s)).toBe(good);
  });
  it("rejects a figure the source does not contain", () => {
    expect(checkRewrite(good.replace("29%", "31%"), s)).toBeNull();
  });
  it("rejects the model declining, links, markdown, chatter and the wrong length", () => {
    expect(checkRewrite(NOT_ENOUGH, s)).toBeNull();
    expect(checkRewrite("", s)).toBeNull();
    expect(checkRewrite(`${good} See https://example.org`, s)).toBeNull();
    expect(checkRewrite(`**${good}**`, s)).toBeNull();
    expect(checkRewrite(`Here is a plain English version: ${good}`, s)).toBeNull();
    expect(checkRewrite("Too short.", s)).toBeNull();
    expect(checkRewrite(`${good} ${good} ${good} ${good}`, s)).toBeNull();
  });
});

describe("cache", () => {
  const s = instrumentSource(instrument);
  it("reuses a rewrite while the source is unchanged and asks again when it changes", () => {
    const cache = toCache({}, s, "Sets this year's fishing limits.");
    expect(fromCache(cache, s)).toBe("Sets this year's fishing limits.");
    expect(fromCache(cache, { ...s, text: `${s.text} And more.` })).toBeUndefined();
    expect(fromCache({}, s)).toBeUndefined();
  });
  it("remembers a rewrite that was not fit to show as empty, so it is not asked for every day", () => {
    expect(fromCache(toCache({}, s, ""), s)).toBe("");
  });
  it("hashes the same wording the same way", () => {
    expect(hash(s)).toBe(hash({ ...s }));
    expect(hash(s)).not.toBe(hash({ ...s, title: "Another" }));
  });
});

describe("the authors' own wording", () => {
  it("is what a rewrite is made from once it has been read", () => {
    expect(reportSource(report, { t: "The committee found that waits are too long." })).toMatchObject({ kind: "summary", text: "The committee found that waits are too long." });
    expect(instrumentSource(instrument, { t: "It sets this year's fishing limits." }).text).toBe("It sets this year's fishing limits.");
    expect(userMessage(reportSource(report, { t: "Found something." }))).toContain("Committee: Health and Social Care Committee");
  });
  it("includes the change, the reason and the clause for a Lords vote", () => {
    const s = voteSource("9", "A Bill", { does: "Take out clause 6.", why: "To keep appeals." }, { t: "It limits appeals." });
    expect(s).toMatchObject({ key: "vote:9", kind: "vote" });
    expect(s.text).toContain("Take out clause 6.");
    expect(s.text).toContain("It limits appeals.");
    expect(SYSTEM[s.kind]).toBeTruthy();
    expect(voteSource("9", "A Bill", {})).toBeNull();
  });
});

describe("vote explanations", () => {
  const source = explainSource("commons", 1, "Test Bill", { does: "Add a new clause.", why: "This would require a register of 3 kinds of company within six months." });

  it("is not asked for when there is nothing to read beyond the change's number", () => {
    expect(explainSource("lords", 1, "Test Bill", { does: "Leave out Clause 3." })).toBeNull();
  });

  it("reads the three labelled lines, leaving out an empty one", () => {
    const got = checkExplained("NOW:\nCHANGE: The government would have to keep a list of 3 kinds of company.\nWHO: Companies that would be on the list.", source);
    expect(got).toEqual({ change: "The government would have to keep a list of 3 kinds of company.", who: "Companies that would be on the list." });
  });

  it("is thrown away without both the change and who it affects, or with a made-up figure", () => {
    expect(checkExplained("CHANGE: The government would have to keep a list of companies.", source)).toBeNull();
    expect(checkExplained("CHANGE: The government would have to list 40 companies each year.\nWHO: Companies that would be on the list.", source)).toBeNull();
    expect(checkExplained("NOT_ENOUGH", source)).toBeNull();
  });
});

describe("one-line accounts of other entries", () => {
  const source = entrySource("motion", 7, "Safer sleep", "", "That this House calls on the Government to run a safer sleep campaign for parents of babies.");

  it("keys each line by its kind and id, and needs some wording", () => {
    expect(source).toMatchObject({ key: "motion:7", kind: "motion" });
    expect(entrySource("audit", 1, "A report", "", "  ")).toBeNull();
  });

  it("tells the model what it is reading", () => {
    expect(userMessage(source)).toContain("Early day motion: Safer sleep");
    for (const kind of ["audit", "consultation", "motion", "standards"]) expect(SYSTEM[kind]).toMatch(/Use only facts that are in the text/);
  });

  it("holds a line to the same checks as every other rewrite", () => {
    expect(checkRewrite("Asks the government to run a campaign telling parents how to put babies to sleep safely.", source)).toBeTruthy();
    expect(checkRewrite("Asks the government to run a campaign, because 12 babies die each week.", source)).toBeNull();
  });
});
