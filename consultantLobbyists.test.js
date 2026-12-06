import { describe, it, expect } from "vitest";
import { csvLine, parseRegister, changes } from "./consultantLobbyists.js";

const make = (n) => ["    Name,Type,CreatedDate", ...Array.from({ length: n }, (_, i) => `Firm ${String(i).padStart(3, "0")} Ltd,Company,2025-01-${String((i % 28) + 1).padStart(2, "0")} 10:00:00`)].join("\n");

describe("consultant lobbyists register", () => {
  it("reads quoted fields", () => {
    expect(csvLine('"A, B & Co",Partnership,2020-01-02 09:00:00')).toEqual(["A, B & Co", "Partnership", "2020-01-02 09:00:00"]);
    expect(csvLine('"Say ""hi"" Ltd",Company,2020-01-02')).toEqual(['Say "hi" Ltd', "Company", "2020-01-02"]);
  });
  it("turns the download into the list the site shows, sorted by name", () => {
    const list = parseRegister(make(200));
    expect(list).toHaveLength(200);
    expect(list[0]).toEqual({ name: "Firm 000 Ltd", type: "Company", registeredSince: "2025-01-01" });
    expect(list.map((f) => f.name)).toEqual([...list.map((f) => f.name)].sort((a, b) => a.localeCompare(b)));
  });
  it("copes with a byte order mark and ignores repeated or odd rows", () => {
    const text = "﻿" + make(200) + "\nFirm 000 Ltd,Company,2026-01-01 00:00:00\nNo date,Company,\nStrange,Charity,2025-01-01 00:00:00";
    expect(parseRegister(text)).toHaveLength(200);
  });
  it("refuses a file that is not the register or is far too short", () => {
    expect(parseRegister("<html>Sorry</html>")).toBeNull();
    expect(parseRegister("Name,Colour\nA,red")).toBeNull();
    expect(parseRegister(make(20))).toBeNull();
    expect(parseRegister("")).toBeNull();
  });
  it("counts what changed", () => {
    expect(changes([{ name: "A" }, { name: "B" }], [{ name: "B" }, { name: "C" }, { name: "D" }])).toEqual({ added: 2, removed: 1 });
  });
});
