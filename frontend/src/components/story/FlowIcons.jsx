/** @jsxImportSource react */
// Small line drawings for the boxes of the funding route (FundingDetail.jsx, Cascade). The drawing is picked from the box's name, so a new box gets a sensible one without being told.
const PATHS = {
  bank: "M3 9 12 4l9 5M4 9h16M6 12v6M10 12v6M14 12v6M18 12v6M4 21h16",
  office: "M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3M3 21h18",
  people: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.500 20c0-3.500 2.500-6 5.500-6s5.500 2.500 5.500 6M17 11a2.500 2.500 0 1 0 0-5M16.500 14c3 0 5 2.200 5 5.500",
  person: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 21c0-4.500 3.300-7.500 7.500-7.500s7.500 3 7.500 7.500",
  hospital: "M4 21V6h16v15M12 9v6M9 12h6M2 21h20M9 21v-3h6v3",
  medicine: "M10 4h4v4h4v4h-4v4h-4v-4H6V8h4zM5 20h14",
  steth: "M6 3v6a4 4 0 0 0 8 0V3M10 13v3a5 5 0 0 0 10 0v-2M20 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  shop: "M4 9l1.500-5h13L20 9M4 9h16M5 9v12h14V9M10 21v-6h4v6",
  book: "M12 6c-2-1.500-5-2-9-1.500v14c4-.500 7 0 9 1.500 2-1.500 5-2 9-1.500v-14c-4-.500-7 0-9 1.500zM12 6v14",
  star: "M12 3l2.700 5.600 6.100.800-4.500 4.300 1.200 6.100L12 16.800 6.500 19.800l1.200-6.100L3.200 9.400l6.100-.800z",
  child: "M12 8.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 13l4-2 4 2M12 11v5M9 21l3-5 3 5",
  home: "M3 11 12 4l9 7M5 10v11h14V10M10 21v-6h4v6",
  coin: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15 8.500c-.700-1-1.700-1.500-3-1.500-1.800 0-3 1.200-3 3v6h6M8 12.500h6",
  map: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14",
  flame: "M12 3c1 4 6 5.500 6 11a6 6 0 0 1-12 0c0-2.500 1.500-4 2.500-5 .200 2 1 3 2.500 3.500C10 9 10 6 12 3z",
  care: "M12 20S4 15 4 9.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15 12 20 12 20z",
  bin: "M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6",
  shield: "M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5",
  road: "M9 3 4 21M15 3l5 18M12 4v3M12 11v3M12 18v3",
  trend: "M3 17l6-6 4 4 8-9M15 6h6v6",
  wrench: "M14.500 6.500a4.500 4.500 0 0 0-6 5.700L3 17.700 6.300 21l5.500-5.500a4.500 4.500 0 0 0 5.700-6l-3 3-2.800-.700-.700-2.800z",
  jam: "M5 16V11l2-5h10l2 5v5M3 16h18M7 16v3M17 16v3M7.500 12.500h.010M16.500 12.500h.010",
  atom: "M12 13.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3zM12 8c5 0 9 1.800 9 4s-4 4-9 4-9-1.800-9-4 4-4 9-4zM8.500 10c2.500-4.300 6-6.900 7.900-5.800 1.900 1.100 1.400 5.500-1.100 9.800s-6 6.900-7.900 5.800C5.500 18.700 6 14.300 8.500 10z",
  shell: "M9 21h6M9.500 17h5M10 17V9c0-3 1-5 2-6 1 1 2 3 2 6v8M9 21v-4h6v4",
  jet: "M12 3c1 0 1.500 2 1.500 4v3l7.500 5v2l-7.500-2v3l2 1.500V21L12 20l-3.500 1v-1.500l2-1.500v-3L3 17v-2l7.500-5V7c0-2 .500-4 1.500-4z",
  drone: "M9 10h6v4H9zM9 10 6 7M15 10l3-3M9 14l-3 3M15 14l3 3M6 7a2.500 2.500 0 1 0-.010 0M18 7a2.500 2.500 0 1 0-.010 0",
  sigma: "M17 6V4H6l6.500 8L6 20h11v-2",
  flag: "M5 21V4M5 4h11l-2 4 2 4H5",
  scales: "M12 4v16M7 20h10M4 7h16M4 7l-2.500 6h5zM20 7l-2.500 6h5z",
  lock: "M6 11h12v10H6zM8.500 11V7.500a3.500 3.500 0 0 1 7 0V11M12 15v2.500",
  doc: "M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7",
  crane: "M6 21V4h2l12 4H8M8 8v13M17 8v4M15.500 12h3v3h-3zM3 21h10",
  cap: "M2 9l10-5 10 5-10 5zM6 11.500V16c1.500 1.700 3.500 2.500 6 2.500s4.500-.800 6-2.500v-4.500M22 9v5",
  flask: "M10 3h4M10.500 3v6L5 19a1.500 1.500 0 0 0 1.300 2h11.400a1.500 1.500 0 0 0 1.300-2l-5.500-10V3M8 15h8",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  network: "M12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 7v6M12 13l-6 4.500M12 13l6 4.500",
  search: "M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500 21 21M8 10.500l2 2 3.500-3.500",
  jar: "M7 7h10M8 3h8v4H8zM7 7c-1.500 1-2 2.500-2 4v10h14V11c0-1.500-.500-3-2-4M9 14h6M9 17h6",
  list: "M9 6h12M9 12h12M9 18h12M4 6h.010M4 12h.010M4 18h.010",
};

// First match wins, so the particular comes before the general.
const BY_NAME = [
  [/treasury/i, "bank"], [/watchdog/i, "search"], [/parliament/i, "bank"], [/formula/i, "sigma"], [/forum/i, "people"], [/commissioner/i, "person"], [/police part/i, "home"], [/police force/i, "shield"],
  [/grant(s)?$|government grant/i, "coin"], [/scottish|welsh|northern ireland/i, "flag"],
  [/core services/i, "hospital"], [/specialised/i, "star"], [/primary|gp /i, "steth"], [/trusts/i, "hospital"], [/independent/i, "shop"],
  [/schools block/i, "book"], [/central school/i, "network"], [/high needs/i, "care"], [/early years|children/i, "child"], [/academies|council-run|health, schools/i, "book"],
  [/settlement|core spending/i, "list"], [/council tax/i, "home"], [/business rates/i, "shop"], [/counties|unitary|boroughs/i, "map"], [/district/i, "home"], [/fire/i, "flame"],
  [/adult social/i, "care"], [/neighbourhood/i, "bin"], [/homeless/i, "home"],
  [/investment strategy|investment plan|programme/i, "list"], [/national highways/i, "road"], [/growth/i, "trend"], [/resilient/i, "shield"], [/congestion/i, "jam"], [/worn/i, "wrench"],
  [/nuclear/i, "atom"], [/munitions/i, "shell"], [/combat air/i, "jet"], [/drones/i, "drone"],
  [/courts/i, "scales"], [/prison/i, "lock"], [/legal aid/i, "doc"],
  [/homes england|greater london|social housing|housing association|landlord/i, "home"], [/housing department/i, "crane"],
  [/loans/i, "cap"], [/office for students/i, "coin"], [/research england|research and innovation/i, "flask"], [/graduates/i, "cap"],
  [/foreign office/i, "globe"], [/bilateral/i, "flag"], [/multilateral/i, "globe"],
  [/workers/i, "person"], [/employers/i, "office"], [/insurance fund/i, "jar"], [/state pension/i, "people"],
  [/nhs england/i, "medicine"], [/ministry|department|home office|government|council/i, "office"],
];

const iconFor = (name) => BY_NAME.find(([test]) => test.test(name))?.[1] ?? "office";

export default function FlowIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[iconFor(name)]} />
    </svg>
  );
}
