import donorSectorData from "../data/donorSectors.json";
import donorSectorMeta from "../data/donorSectorsMeta.json";
import { COLORS } from "../theme";
import { donorKey } from "./donorIdentity";

export const SECTOR_COLORS = {
  "Energy & Oil/Gas": "#B5533C",
  "Mining & Extractives": "#8A6D1F",
  "Water & Waste": "#2C7A99",
  "Agriculture & Food": "#4C7A6B",
  "Tobacco": "#7A4B4B",
  "Alcohol": "#8C3F5D",
  "Gambling": "#B0508A",
  "Pharma & Healthcare": "#2F6F4E",
  "Education": "#9C6B30",
  "Construction & Property": "#A0522D",
  "Retail & Wholesale": "#C08A2E",
  "Hospitality, Arts & Sport": "#8E4E9C",
  "Transport & Logistics": "#5B4E8A",
  "Media & Publishing": "#2E6F6F",
  "Tech & Telecoms": "#3A6EA5",
  "Finance & Banking": "#425073",
  "Legal Services": "#6B5B95",
  "Business & Professional Services": "#55708A",
  "Chemicals & Manufacturing": "#7A4B63",
  "Defence & Arms": "#4A4A4A",
  "Trade Unions": "#A63A50",
  "Other / Uncategorised": COLORS.inkSoft,
};

// "Other / Uncategorised" marks a company that was found but whose industry cannot be told. It is not an industry, so nothing counts it as one.
export const industryOf = (tag) => (tag && tag.sector !== "Other / Uncategorised" ? tag.sector : null);
// A donor identified as one registered company: matched at Companies House, or checked by hand with its number.
export const isRegisteredCompany = (tag) => Boolean(tag?.companyNumber);

// In words, where a donor's label came from.
export function labelSource(tag) {
  if (tag?.source === "checked-by-hand") return "Checked by hand against a published account of the business";
  if (tag?.source === "register-description") return `An MP described this business in the register as: ${tag.described}`;
  if (tag?.source === "donor-status") return "Recorded as a trade union in the registers";
  if (tag?.source === "known-union-list") return "A known UK trade union";
  if (tag?.source === "manual-override") return "Set by hand, because automatic matching was unreliable for this name";
  if (tag?.companyNumber && industryOf(tag)) return `Matched to ${tag.companyName} (Companies House ${tag.companyNumber}), industry code ${tag.sicCode}`;
  if (tag?.companyNumber) return `Matched to ${tag.companyName} (Companies House ${tag.companyNumber}), which does not point to one industry`;
  return "Not matched to an industry";
}

export function sectorColor(sector) {
  return SECTOR_COLORS[sector] ?? COLORS.inkSoft;
}

export const donorSectorMetadata = donorSectorMeta;

// One file covers both registers, so a donor has the same label wherever it appears.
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
