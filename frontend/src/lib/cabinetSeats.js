// Which department a government post belongs to, read from the post's own title, so that "works for" is only ever said about people in the same department.
//
// The list is in the order the Cabinet table seats them. `short` is what fits under a seat; `what` is one plain line about the department's job.
export const DEPARTMENTS = [
  { key: "pm", name: "Prime Minister", short: "Prime Minister", colour: "#C0182B", what: "Leads the government, chairs Cabinet and chooses every minister." },
  { key: "cabinet-office", name: "Cabinet Office", short: "Cabinet Office", colour: "#1E4FB8", what: "The centre of government. It joins up the work of the other departments and supports Cabinet." },
  { key: "treasury", name: "HM Treasury", short: "Treasury", colour: "#0B7F8A", what: "Sets taxes, decides how much every other department can spend and looks after the economy." },
  { key: "foreign", name: "Foreign Office", short: "Foreign", colour: "#6A45D6", what: "Runs diplomacy, relations with other countries and overseas aid." },
  { key: "defence", name: "Ministry of Defence", short: "Defence", colour: "#4A5D23", what: "Runs the armed forces and national security." },
  { key: "home", name: "Home Office", short: "Home Office", colour: "#C42A6B", what: "Policing, immigration, borders and counter-terrorism." },
  { key: "justice", name: "Ministry of Justice", short: "Justice", colour: "#8A3B8F", what: "Courts, prisons, probation and the wider justice system." },
  { key: "health", name: "Health and Social Care", short: "Health", colour: "#B85B0B", what: "The NHS, social care and public health in England." },
  { key: "education", name: "Education", short: "Education", colour: "#14805E", what: "Schools, colleges, universities and apprenticeships in England." },
  { key: "business", name: "Business and Trade", short: "Business", colour: "#96690F", what: "Business rules, industry and trade deals with other countries." },
  { key: "energy", name: "Energy Security and Net Zero", short: "Energy", colour: "#3F7D20", what: "The UK's energy supply and its climate targets." },
  { key: "housing", name: "Housing, Communities and Local Government", short: "Housing", colour: "#B0364B", what: "Housing, planning and councils in England." },
  { key: "transport", name: "Transport", short: "Transport", colour: "#23719F", what: "Roads, rail, aviation and shipping." },
  { key: "environment", name: "Environment, Food and Rural Affairs", short: "Environment", colour: "#7A4A9E", what: "Farming, fishing, food and the natural environment." },
  { key: "culture", name: "Culture, Media and Sport", short: "Culture", colour: "#2F7A2F", what: "The arts, media, sport and tourism." },
  { key: "work", name: "Work and Pensions", short: "Work", colour: "#9C4A17", what: "Benefits, the State Pension and help into work." },
  { key: "science", name: "Science and Technology", short: "Science", colour: "#1F766B", what: "Research, innovation and technology." },
  { key: "scotland", name: "Scotland Office", short: "Scotland", colour: "#1F5FA8", what: "Speaks for Scotland inside the UK government, and for the government in Scotland." },
  { key: "wales", name: "Wales Office", short: "Wales", colour: "#1C7A52", what: "Speaks for Wales inside the UK government, and for the government in Wales." },
  { key: "ni", name: "Northern Ireland Office", short: "N. Ireland", colour: "#4C6A86", what: "Looks after the UK government's part in running Northern Ireland." },
  { key: "law", name: "Attorney General's Office", short: "Law officers", colour: "#5B4A8A", what: "The government's own lawyers, who advise it on what the law allows." },
  { key: "leader", name: "Leader of the House of Commons", short: "Commons Leader", colour: "#2F6B4F", what: "Plans the government's business in the Commons." },
  { key: "equalities", name: "Women and Equalities", short: "Equalities", colour: "#9A3D7A", what: "Equality policy across government." },
  { key: "whips", name: "Whips' Office", short: "Chief Whip", colour: "#4A5568", what: "Gets the government's own side to turn up and vote." },
];

const OTHER = { key: "other", name: "Other posts", short: "Other", colour: "#5B6B84", what: "Posts that do not sit inside one department." };

// Tried in this order against the post's department (or its whole title when it names none). First match wins.
const RULES = [
  ["foreign", /foreign|commonwealth|development office/i],
  ["defence", /defence|armed forces|veterans/i],
  ["home", /home office|home secretary|home department/i],
  ["justice", /justice|lord chancellor/i],
  ["health", /health|social care/i],
  ["education", /education|skills/i],
  ["business", /business|trade|industrial strategy/i],
  ["energy", /energy|net zero/i],
  ["housing", /housing|communities|local government|levelling up/i],
  ["transport", /transport/i],
  ["environment", /environment|rural affairs|\bfood\b|defra/i],
  ["culture", /culture|media|sport|dcms/i],
  ["work", /work and pensions|\bpensions\b/i],
  ["science", /science|technology|innovation/i],
  ["scotland", /scotland|scottish/i],
  ["wales", /\bwales\b|welsh/i],
  ["ni", /northern ireland/i],
  ["treasury", /treasury|exchequer/i],
  ["equalities", /equalit/i],
];

const byKey = new Map(DEPARTMENTS.map((d) => [d.key, d]));

export function departmentOf(role) {
  const text = String(role ?? "").replace(/\(jointly with[^)]*\)/gi, "").trim();
  if (!text) return OTHER;
  // Posts that are known by their title, whatever department the brackets name.
  if (/whip|vice.?chamberlain|lords? in waiting|lord commissioner|comptroller|treasurer of hm household|parliamentary secretary to the treasury/i.test(text)) return byKey.get("whips");
  if (/^prime minister/i.test(text)) return byKey.get("pm");
  if (/attorney general|solicitor general|advocate general/i.test(text)) return byKey.get("law");
  if (/leader of the house|lord president/i.test(text)) return byKey.get("leader");
  // "Minister of State (Home Office) (Security)" is a Home Office post: the first brackets name the department.
  const bracket = /\(([^)]*)\)/.exec(text)?.[1] ?? null;
  const where = bracket ?? text;
  if (/cabinet office|duchy of lancaster|first secretary of state|prime minister and cabinet/i.test(where)) return byKey.get("cabinet-office");
  const hit = RULES.find(([, test]) => test.test(where));
  if (hit) return byKey.get(hit[0]);
  // A department that did not exist when this list was written keeps its own seat, under its own name, rather than being folded into another.
  if (bracket && /department|ministry|office/i.test(bracket)) {
    const name = bracket.replace(/^(department|ministry) (for|of) (the )?/i, "");
    return { key: `new-${name.toLowerCase().replace(/[^a-z]+/g, "-")}`, name, short: name.split(/[ ,]/)[0], colour: OTHER.colour, what: "" };
  }
  return OTHER;
}

// People grouped by department, in seating order. New departments come after the known ones, and "Other posts" last.
export function byDepartment(members) {
  const groups = new Map();
  for (const m of members) {
    const dept = departmentOf(m.cabinet_role);
    if (!groups.has(dept.key)) groups.set(dept.key, { ...dept, members: [] });
    groups.get(dept.key).members.push(m);
  }
  const order = (g) => {
    const at = DEPARTMENTS.findIndex((d) => d.key === g.key);
    if (at >= 0) return at;
    return g.key === "other" ? DEPARTMENTS.length + 1 : DEPARTMENTS.length;
  };
  return [...groups.values()].sort((a, b) => order(a) - order(b)).map((g) => calledNow(g, g.members));
}

// A department renamed by a reshuffle still seats in the same place, but is called what its own Secretary of State's title now calls it. These words say nothing about
// what a department is called, so a difference in them alone is not a new name.
const PLAIN_WORDS = new Set(["the", "for", "and", "of", "department", "office", "ministry", "affairs", "commonwealth", "development", "hm"]);
const wordsIn = (text) => String(text).toLowerCase().split(/[^a-z]+/).filter((w) => w && !PLAIN_WORDS.has(w));
// what to add to the line about a department that has taken on a subject its old name did not have
const TAKEN_ON = { digital: "digital policy", science: "science and research", technology: "technology" };
// only departments led by a Secretary of State are named this way
const KEEPS_ITS_NAME = new Set(["pm", "cabinet-office", "treasury", "law", "leader", "whips", "equalities", "other"]);

export function calledNow(dept, members) {
  if (KEEPS_ITS_NAME.has(dept.key)) return dept;
  const titles = members.map((m) => /(?:^|\band )Secretary of State for (?:the )?([^()]+?)\s*(?:\(|$)/i.exec(m.cabinet_role ?? "")?.[1]).filter(Boolean);
  if (titles.length === 0) return dept;
  const name = titles[0].split(/,? and Minister\b/i)[0].trim();
  const now = wordsIn(name), before = wordsIn(dept.name);
  const gained = now.filter((w) => !before.includes(w));
  if (gained.length === 0 && before.every((w) => now.includes(w))) return dept;
  const extra = gained.map((w) => TAKEN_ON[w]).filter(Boolean);
  return {
    ...dept,
    name,
    short: now.includes(wordsIn(dept.short)[0]) ? dept.short : name.split(/[ ,]/)[0],
    what: [dept.what, extra.length ? `It also covers ${extra.join(" and ")}.` : ""].filter(Boolean).join(" "),
  };
}

// What a minister looks after inside the department, from the extra brackets in the title ("Security", "Minister for the Armed Forces"), or nothing.
export function briefOf(role) {
  const parts = [...String(role ?? "").replace(/\(jointly with[^)]*\)/gi, "").matchAll(/\(([^)]*)\)/g)].map((m) => m[1].trim());
  return parts.slice(1).join(", ");
}
