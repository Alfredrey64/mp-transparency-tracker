// fetch-peers.js
//
// What this does, in plain terms:
// 1. Fetches every current member of the House of Lords from the Members
//    API (House=2), paged, since there are ~800.
// 2. For each peer, fetches a short official biography, their current
//    government post if they hold one (several ministers sit in the
//    Lords, not just the Commons), their full ministerial history, and
//    their Lords committee service — the last two come from the same
//    Biography response, just reading more of it.
// 3. Saves/updates it all into Supabase — safely re-runnable, no duplicates.
//
// 4. Also fetches each peer's most recent debate contributions and written
//    questions — this data IS available for the Lords (unlike interests
//    and votes, below), so it's a real answer to "what have they actually
//    been doing lately".
//
// What this deliberately doesn't do: fetch declared financial interests or
// a voting record. interests-api.parliament.uk and commonsvotes-api.parliament.uk
// are Commons-only. The Lords register IS available from the Members API
// (/Members/{id}/RegisteredInterests, one line of text per entry, grouped by
// the register's own categories); fetch-shareholdings.js reads its share and
// investment categories for the Shares and investments page. The other
// categories and a voting record are not summarised here (the Lords has no
// attendance percentage), so the Lords tab says so.
//
// Run it with: node pipeline/people/fetch-peers.js

import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { fetchRecentContributions, fetchRecentWrittenQuestions } from "./memberActivity.js";
import { fetchRetry, mapLimit, tooManyFailed } from "../shared/httpFetch.js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function stripHtml(text) {
  if (!text) return text;
  return text
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .trim();
}

// The API's own "membershipFrom" field doubles as a peerage-type label for
// the Lords (it's the constituency name for the Commons) — three values
// currently appear: "Life peer", "Life Peer (judicial)", and "Bishops"
// (the Lords Spiritual).
function peerageType(membershipFrom) {
  if (!membershipFrom) return null;
  if (/bishop/i.test(membershipFrom)) return "Bishop";
  return membershipFrom;
}

async function fetchAllCurrentPeers() {
  const peers = [];
  let skip = 0;
  const take = 20;
  let total = Infinity;

  while (skip < total) {
    const url = `https://members-api.parliament.uk/api/Members/Search?House=2&IsCurrentMember=true&skip=${skip}&take=${take}`;
    const res = await fetchRetry(url);
    if (!res.ok) throw new Error(`Members API error: ${res.status}`);
    const data = await res.json();
    total = data.totalResults ?? 0;

    for (const item of data.items ?? []) {
      const v = item.value;
      peers.push({
        id: v.id,
        name: v.nameDisplayAs,
        party: v.latestParty?.name ?? null,
        party_colour: v.latestParty?.backgroundColour ?? null,
        peerage_type: peerageType(v.latestHouseMembership?.membershipFrom),
        membership_start_date: v.latestHouseMembership?.membershipStartDate?.slice(0, 10) ?? null,
        thumbnail_url: v.thumbnailUrl ?? null,
        gender: v.gender ?? null,
      });
    }
    skip += take;
    await sleep(120);
  }
  return peers;
}

async function fetchSynopsis(memberId) {
  try {
    const res = await fetchRetry(`https://members-api.parliament.uk/api/Members/${memberId}/Synopsis`);
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data.value === "string" ? stripHtml(data.value) || null : null;
  } catch {
    return null;
  }
}

// Pulls three things out of the one Biography call: the current government
// post (if any), a full history of every government post ever held (not
// just the current one), and Lords committee service. All three come from
// fields the API already returns here — no extra request needed.
async function fetchBiographyDetails(memberId) {
  try {
    const res = await fetchRetry(`https://members-api.parliament.uk/api/Members/${memberId}/Biography`);
    if (!res.ok) return { role: null, startDate: null, ministerialHistory: [], committees: [] };
    const data = await res.json();

    const posts = data.value?.governmentPosts ?? [];
    const current = posts.find((p) => p.endDate === null) ?? null;
    const ministerialHistory = [...posts]
      .sort((a, b) => new Date(b.startDate) - new Date(a.startDate))
      .map((p) => ({
        role: p.name ?? null,
        department: p.additionalInfo ?? null,
        startDate: p.startDate?.slice(0, 10) ?? null,
        endDate: p.endDate?.slice(0, 10) ?? null,
      }));

    // Lords committees only — Commons committee service (for peers who were
    // previously MPs) is a different career and already surfaced via the
    // "Previously an MP" callout, not this Lords-activity section.
    const committees = (data.value?.committeeMemberships ?? [])
      .filter((c) => c.house === 2)
      .sort((a, b) => new Date(b.startDate) - new Date(a.startDate))
      .map((c) => ({
        name: c.name ?? null,
        role: c.additionalInfo ?? null,
        startDate: c.startDate?.slice(0, 10) ?? null,
        endDate: c.endDate?.slice(0, 10) ?? null,
      }));

    return {
      role: current?.name ?? null,
      startDate: current?.startDate?.slice(0, 10) ?? null,
      ministerialHistory,
      committees,
    };
  } catch {
    return { role: null, startDate: null, ministerialHistory: [], committees: [] };
  }
}


async function main() {
  console.log("Fetching all current members of the House of Lords...");
  const peers = await fetchAllCurrentPeers();
  console.log(`Found ${peers.length} current peers. Fetching biography and government role for each...\n`);

  // A few peers at a time (one at a time took over two hours). A peer whose lookup fails is skipped, and keeps the row already saved for them, rather than
  // overwriting it with blanks; the run is reported as failed only if more than one in ten fail.
  let done = 0;
  const failed = [];
  const results = await mapLimit(peers, 4, async (peer) => {
    try {
      const [biography, bioDetails, contributions, writtenQuestions] = await Promise.all([
        fetchSynopsis(peer.id),
        fetchBiographyDetails(peer.id),
        fetchRecentContributions(peer.id),
        fetchRecentWrittenQuestions(peer.id),
      ]);
      return {
        ...peer,
        biography,
        government_role: bioDetails.role,
        government_role_start_date: bioDetails.startDate,
        ministerial_history: bioDetails.ministerialHistory,
        committees: bioDetails.committees,
        recent_activity: { contributions, writtenQuestions },
      };
    } catch (err) {
      failed.push(peer.id);
      console.error(`  ⚠ Failed for peer ${peer.id}: ${err.message}`);
      return null;
    } finally {
      done += 1;
      if (done % 50 === 0) console.log(`  ...${done}/${peers.length} done`);
    }
  }, { pauseMs: 100 });
  const rows = results.filter(Boolean);

  const BATCH_SIZE = 200;
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    const { error } = await supabase.from("peers").upsert(batch, { onConflict: "id" });
    if (error) throw error;
  }

  console.log(`\nDone. Saved ${rows.length} peers, ${failed.length} failed.`);
  if (tooManyFailed(failed.length, peers.length)) throw new Error(`${failed.length} of ${peers.length} peers failed`);
}

main().catch((err) => {
  console.error("Something went wrong:", err.message);
  process.exit(1);
});
