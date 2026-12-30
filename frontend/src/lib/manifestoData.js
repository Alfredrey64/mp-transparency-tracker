import { supabase } from "../supabaseClient";
import { stillListed } from "./billStatus";

// What the Manifesto tab reads for one MP: their votes and the bills to match them to. Kept once fetched, so the tab can be drawn in full the moment it is pressed.
const asked = new Map();
const arrived = new Map();

export function loadManifestoData(politicianId) {
  if (!asked.has(politicianId)) {
    asked.set(politicianId, (async () => {
      const [{ data: votes, error: ve }, { data: bills, error: be }] = await Promise.all([
        supabase.from("voting_records").select("division_id, title, date, voted_aye, voted_with_party_majority, aye_count, no_count, source_url").eq("politician_id", politicianId),
        supabase.from("bills").select("short_title, long_title, sponsoring_department, current_stage"),
      ]);
      if (ve || be) throw ve || be;
      const data = { votes: votes ?? [], bills: stillListed(bills) };
      arrived.set(politicianId, data);
      return data;
    })().catch((error) => {
      asked.delete(politicianId);
      throw error;
    }));
  }
  return asked.get(politicianId);
}

export const peekManifestoData = (politicianId) => arrived.get(politicianId) ?? null;
