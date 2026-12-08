import donorSectorData from "../data/donorSectors.json";
import donorSectorMeta from "../data/donorSectorsMeta.json";
import partyDonorSectorData from "../data/partyDonorSectors.json";
import partyDonorSectorMeta from "../data/partyDonorSectorsMeta.json";
import { COLORS } from "../theme";
import { donorKey } from "./donorIdentity";

export const SECTOR_COLORS = {
  "Energy & Oil/Gas": "#B5533C",
  "Mining & Extractives": "#8A6D1F",
  "Agriculture & Food": "#4C7A6B",
  "Tobacco": "#7A4B4B",
  "Alcohol & Gambling": "#B0508A",
  "Pharma & Healthcare": "#2F6F4E",
  "Construction & Property": "#A0522D",
  "Retail & Consumer": "#C08A2E",
  "Transport & Logistics": "#5B4E8A",
  "Media & Publishing": "#2E6F6F",
  "Tech & Telecoms": "#3A6EA5",
  "Finance & Banking": "#425073",
  "Legal & Professional Services": "#6B5B95",
  "Chemicals & Manufacturing": "#7A4B63",
  "Defence & Arms": "#4A4A4A",
  "Trade Unions": "#B5533C",
  "Other / Uncategorised": COLORS.inkSoft,
};

// "Other / Uncategorised" marks a company that was found but whose industry cannot be told. It is not an industry, so nothing counts it as one.
export const industryOf = (tag) => (tag && tag.sector !== "Other / Uncategorised" ? tag.sector : null);
export const fromCompaniesHouse = (tag) => Boolean(tag?.source?.startsWith("companies-house"));

export function sectorColor(sector) {
  return SECTOR_COLORS[sector] ?? COLORS.inkSoft;
}

export const donorSectorMetadata = donorSectorMeta;

// Built once: donor -> tag, so a spelling the tagging script never saw still
// gets its donor's tag.
const normalizedLookup = new Map();
for (const [name, tag] of Object.entries(donorSectorData)) {
  const key = donorKey(name);
  if (key && !normalizedLookup.has(key)) normalizedLookup.set(key, tag);
}

export function getDonorSector(donorName) {
  if (!donorName) return null;
  const trimmed = donorName.trim();
  if (donorSectorData[trimmed]) return donorSectorData[trimmed];
  return normalizedLookup.get(donorKey(trimmed)) ?? null;
}

export const partyDonorSectorMetadata = partyDonorSectorMeta;

// Same lookup as getDonorSector, but for the separate top-donor set tagged
// from party_donations (donations made directly to parties, not MPs) —
// kept as its own file since it's a different donor universe.
const partyNormalizedLookup = new Map();
for (const [name, tag] of Object.entries(partyDonorSectorData)) {
  const key = donorKey(name);
  if (key && !partyNormalizedLookup.has(key)) partyNormalizedLookup.set(key, tag);
}

export function getPartyDonorSector(donorName) {
  if (!donorName) return null;
  const trimmed = donorName.trim();
  if (partyDonorSectorData[trimmed]) return partyDonorSectorData[trimmed];
  return partyNormalizedLookup.get(donorKey(trimmed)) ?? null;
}

