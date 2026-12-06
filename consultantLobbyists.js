// consultantLobbyists.js
//
// Reads the Registrar of Consultant Lobbyists' own "Download Current Yearly Register" file (a small CSV with the columns Name, Type, CreatedDate)
// into the list the site shows: [{ name, type, registeredSince }], sorted by name. Pure, so it is tested without a network (see consultantLobbyists.test.js).
// "CreatedDate" is the day the firm's entry was created on the register, which is what the site has always shown as "registered since".

// One CSV line -> its fields, with "double quotes" and doubled quotes inside them understood.
export function csvLine(line) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((f) => f.trim());
}

const TYPES = new Set(["Company", "Individual", "Partnership", "Other"]);

// The whole file -> the list, or null when it does not look like the register (wrong columns, or far too few firms to trust).
export function parseRegister(text) {
  const lines = String(text ?? "").replace(/^﻿/, "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return null;
  const head = csvLine(lines[0]).map((h) => h.toLowerCase());
  const iName = head.indexOf("name");
  const iType = head.indexOf("type");
  const iDate = head.indexOf("createddate");
  if (iName < 0 || iType < 0 || iDate < 0) return null;
  const seen = new Map();
  for (const line of lines.slice(1)) {
    const f = csvLine(line);
    const name = f[iName];
    const type = f[iType];
    const day = /^(\d{4}-\d{2}-\d{2})/.exec(f[iDate] ?? "")?.[1];
    if (!name || !day || !TYPES.has(type)) continue;
    if (!seen.has(name)) seen.set(name, { name, type, registeredSince: day });
  }
  const list = [...seen.values()].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base", numeric: true }));
  return list.length >= 150 ? list : null;
}

// How the new list differs from the old one, for the log: { added, removed }.
export function changes(before, after) {
  const was = new Set((before ?? []).map((f) => f.name));
  const now = new Set(after.map((f) => f.name));
  return { added: after.filter((f) => !was.has(f.name)).length, removed: (before ?? []).filter((f) => !now.has(f.name)).length };
}
