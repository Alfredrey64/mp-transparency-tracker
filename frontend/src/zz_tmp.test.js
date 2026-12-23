import { it } from "vitest";
import fs from "node:fs";
import { aboutEntity } from "./lib/aboutEntity";
import { getDonorSector } from "./lib/donorSectors";
import records from "./data/companyRecords.json";
import { companyNumberOf } from "./lib/companyNumber";
it("lists big donors with nothing said about them", () => {
  const rows = JSON.parse(fs.readFileSync("/private/tmp/claude-501/s/133710041387/scratchpad/don.json"));
  const by = new Map();
  for (const r of rows) {
    const e = by.get(r.donor_name) ?? { name: r.donor_name, status: r.donor_status, total: 0, number: r.company_registration_number, parties: new Set() };
    e.total += Number(r.value) || 0; e.parties.add(r.party_name); by.set(r.donor_name, e);
  }
  const all = [...by.values()].sort((a, b) => b.total - a.total);
  const out = [], seen = {};
  for (const d of all) {
    if (/Public Fund/i.test(d.status)) continue;
    const info = aboutEntity(d.name, { kind: "donor" });
    if (info.blurb || info.describedAs) continue;
    seen[d.status] = (seen[d.status] ?? 0) + 1;
    const rec = records[companyNumberOf(d.number ?? getDonorSector(d.name)?.companyNumber)];
    const limit = d.status === "Individual" ? 18 : d.status === "Company" || d.status === "Limited Liability Partnership" ? 22 : 30;
    if (seen[d.status] <= limit) out.push(`${d.status.slice(0, 5)}|${d.name}|${Math.round(d.total / 1000)}k|${[...d.parties].join("/").slice(0, 30)}|${rec ? "CH" : ""}`);
  }
  console.log(all.length, JSON.stringify(seen));
  console.log(out.sort().join("\n"));
});
