import { describe, it } from "vitest";
import { RuleTester } from "eslint";
import rule from "./no-early-read.js";

RuleTester.describe = describe;
RuleTester.it = it;

new RuleTester({ languageOptions: { ecmaVersion: 2024, sourceType: "module" } }).run("no-early-read", rule, {
  valid: [
    "const a = 1; const b = a + 1;",
    "const onClick = () => later(); const later = () => 1;",
    "function f() { return X; } const X = 1; f();",
    "const id = setInterval(() => clearInterval(id), 10);",
    "const format = (v) => (v > 1 ? format(v - 1) : v);",
  ],
  invalid: [
    // The shape of the bug that blanked a page: one value in the arm of a condition, declared on the next line.
    { code: "function Picture(tall) { const H = tall ? sr + 44 : 240; const sr = tall ? 44 : 46; return H + sr; }", errors: [{ messageId: "early" }] },
    { code: "const b = a + 1; const a = 1;", errors: [{ messageId: "early" }] },
    { code: "const a = a + 1;", errors: [{ messageId: "early" }] },
  ],
});
