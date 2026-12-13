import { Buffer } from "node:buffer";
import { describe, expect, it } from "vitest";
import { findSecrets } from "./find-secrets.mjs";

// The examples are put together here as the test runs, so this file never holds anything that looks like a key.
const made = (start, length = 40) => start + "x".repeat(length);
const token = (role) => ["header-part-here", JSON.stringify({ role }), "signature-part"].map((part, i) => (i === 0 ? "eyJ" + "a".repeat(20) : i === 1 ? Buffer.from(part).toString("base64url") : "s".repeat(20))).join(".");

describe("the check for keys before a push", () => {
  it("spots each kind of key without repeating it", () => {
    for (const text of [made("sb_secret_"), made("sk-ant-"), made("AIza", 35), made("ghp_"), made("github_pat_", 60), ["-----BEGIN ", "PRIVATE KEY-----"].join("")]) {
      const found = findSecrets(`const key = "${text}";`);
      expect(found).toHaveLength(1);
      expect(found[0]).not.toContain(text);
    }
  });

  it("lets the website's read-only key through and stops any other token", () => {
    expect(findSecrets(token("anon"))).toEqual([]);
    expect(findSecrets(token("service_role"))).toEqual(["a signed access token"]);
  });

  it("says nothing about ordinary code", () => {
    expect(findSecrets('const url = process.env.SUPABASE_URL; // sk-ant-... and ghp_ are only named here')).toEqual([]);
  });
});
