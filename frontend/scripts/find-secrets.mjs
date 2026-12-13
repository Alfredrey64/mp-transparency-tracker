import { Buffer } from "node:buffer";

// Looks for passwords and keys in text about to leave this computer. The repository is public: anything pushed to it has to be treated as read by everyone, and
// taking it out again afterwards does not help. Used by push-check.mjs on everything a push would send.
const SHAPES = [
  ["a database service key", /sb_secret_[A-Za-z0-9_-]{20,}/g],
  ["an Anthropic key", /sk-ant-[A-Za-z0-9_-]{20,}/g],
  ["a Google key", /AIza[0-9A-Za-z_-]{35}/g],
  ["a GitHub token", /(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})/g],
  ["a private key", /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/g],
];
const SIGNED = /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g;

// The website's own read-only database key is meant to be public; a signed token with any other role is not.
function isPublicKey(token) {
  try {
    return JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()).role === "anon";
  } catch {
    return false;
  }
}

/** What kinds of secret the text holds, never the secrets themselves. */
export function findSecrets(text) {
  const found = SHAPES.filter(([, shape]) => new RegExp(shape.source).test(text)).map(([what]) => what);
  if ((String(text).match(SIGNED) ?? []).some((token) => !isPublicKey(token))) found.push("a signed access token");
  return found;
}
