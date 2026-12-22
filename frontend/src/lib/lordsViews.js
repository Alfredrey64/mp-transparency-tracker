// The four ways the Peerages page colours the chamber, each a list of groups that adds up to every member.
import { hexOf } from "./lordsVotesView";

const pct = (n, of) => Math.round((n / of) * 100);
const WHY = { "Leave of Absence": "On leave of absence", Suspended: "Suspended", Disqualified: "Disqualified for now" };

export function lordsViews(now) {
  const { total, sitting, women } = now;
  const parties = now.parties.map((p) => ({ key: p.name, label: p.name, n: p.total, colour: hexOf(p.colour), say: `${p.women} of them are women.` }));
  const big = parties.filter((p) => p.n >= 10);
  const small = parties.filter((p) => p.n < 10);
  if (small.length) big.push({ key: "other", label: "Smaller groups", n: small.reduce((t, p) => t + p.n, 0), colour: "#9C6B30", say: small.map((p) => `${p.label} ${p.n}`).join(", ") + "." });
  return [
    { key: "party", label: "By party", head: { n: total, text: "members, none of them elected" }, groups: big },
    {
      key: "sex",
      label: "Women and men",
      head: { n: `${pct(women, total)}%`, text: `are women, against ${pct(now.commons.women, now.commons.total)}% of MPs` },
      groups: [
        { key: "f", label: "Women", n: women, colour: "#8A3FA0", say: `${pct(women, total)}% of the House.` },
        { key: "m", label: "Men", n: total - women, colour: "#3D6FB6", say: `${100 - pct(women, total)}% of the House.` },
      ],
    },
    {
      key: "sitting",
      label: "Who can sit today",
      head: { n: sitting, text: `of ${total} can sit and vote today` },
      groups: [
        { key: "yes", label: "Can sit today", n: sitting, colour: "#1F7A6E", say: "These members may attend, speak and vote." },
        ...now.away.map((a, i) => ({ key: a.why, label: WHY[a.why] ?? a.why, n: a.n, colour: ["#C9861F", "#9A3F55", "#5B6784"][i % 3], say: "They are still members but cannot take part at present." })),
      ],
    },
    {
      key: "kind",
      label: "How they got in",
      head: { n: now.kinds.hereditary, text: "sit because of who their parents were" },
      groups: [
        { key: "life", label: "Life peers", n: now.kinds.life, colour: "#6E4B6E", say: "Appointed for life. They cannot pass the title on." },
        { key: "judicial", label: "Judicial life peers", n: now.kinds.judicial, colour: "#C9861F", say: "Life peers who were appointed as senior judges (the Law Lords)." },
        { key: "bishop", label: "Bishops", n: now.kinds.bishop, colour: "#1F7A6E", say: "Senior Church of England bishops, who sit while they hold office." },
        ...(now.kinds.hereditary ? [{ key: "hereditary", label: "Hereditary peers", n: now.kinds.hereditary, colour: "#9A3F55", say: "Sitting because of an inherited title." }] : []),
      ].filter((g) => g.n > 0),
    },
  ];
}
