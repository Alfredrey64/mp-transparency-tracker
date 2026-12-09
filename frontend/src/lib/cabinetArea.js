// Which part of government an office belongs to, read from the office's own title.

const AREA_RULES = [
  { area: "Whips Office", test: /whip|treasurer of hm household|vice-chamberlain|lord[s]? in waiting|parliamentary secretary to the treasury/i },
  { area: "Prime Minister & Cabinet Office", test: /prime minister|cabinet office|duchy of lancaster/i },
  { area: "Treasury & Economy", test: /treasury|exchequer/i },
  { area: "Foreign, Commonwealth & Defence", test: /foreign|defence|commonwealth|development office|fcdo/i },
  { area: "Home Office & Justice", test: /home office|home secretary|justice|attorney general|solicitor general|lord chancellor/i },
  { area: "Leader of the House", test: /leader of the house/i },
  { area: "Health & Social Care", test: /health|social care/i },
  { area: "Education", test: /education|skills/i },
  { area: "Business, Trade & Energy", test: /business|trade|energy|net zero|industrial strategy/i },
  { area: "Housing & Local Government", test: /housing|communities|local government|levelling up/i },
  { area: "Transport", test: /transport/i },
  { area: "Environment, Food & Rural Affairs", test: /environment|rural affairs|\bfood\b|defra/i },
  { area: "Culture, Media, Digital & Sport", test: /culture|media|digital|sport|dcms/i },
  { area: "Work & Pensions", test: /work and pensions|\bpensions\b/i },
  { area: "Science, Innovation & Technology", test: /science|technology|innovation/i },
  { area: "Scotland, Wales & Northern Ireland", test: /scotland|wales|northern ireland/i },
];

// "Minister of State (Home Office) (Security) (Jointly with the Cabinet Office)" is a Home Office post, so the second department is not read.
const ownDepartment = (role) => String(role ?? "").replace(/\(jointly with[^)]*\)/gi, "");

export function inferArea(role) {
  if (!role) return "Other Cabinet Roles";
  const hit = AREA_RULES.find((rule) => rule.test.test(ownDepartment(role)));
  return hit ? hit.area : "Other Cabinet Roles";
}
