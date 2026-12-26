import { IconBills, IconHealth, IconDefence, IconCoin, IconTransport, IconBolt, IconGavel, IconLeaf, IconMortarboard, IconPension, IconHouse, IconGlobe, IconBroadcast, IconParliament } from "./icons";

// Each bill category has its own picture, so the list can be read at a glance as well as by colour.
const BILL_ICONS = {
  Health: IconHealth, Defence: IconDefence, "Economy & Finance": IconCoin, Transport: IconTransport, "Science & Tech": IconBolt,
  "Justice & Home Affairs": IconGavel, "Environment & Energy": IconLeaf, Education: IconMortarboard, "Work & Pensions": IconPension,
  "Housing & Communities": IconHouse, "Foreign Affairs": IconGlobe, "Culture & Media": IconBroadcast, "Politics & Government": IconParliament, General: IconBills,
};
export default function CategoryIcon({ label, size }) {
  const Icon = BILL_ICONS[label] ?? IconBills;
  return <Icon size={size} />;
}
