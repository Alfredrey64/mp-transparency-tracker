// The site's peers table is added to each day but leavers are never taken out of it. lordsNow.json holds the ids Parliament lists as members today, so anyone
// else is hidden. A peer who joined after that file was written is kept, so a day when the count fails cannot hide a new member.
import NOW from "../data/lordsNow.json";

const CURRENT = new Set(NOW.ids);

export const stillPeers = (rows, now = NOW, current = now === NOW ? CURRENT : new Set(now.ids)) =>
  (rows ?? []).filter((p) => current.has(Number(p.id)) || (p.membership_start_date ?? "") > now.generatedAt);
