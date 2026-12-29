// What the screens inside Parliament are showing, for "On now" on the Watching Parliament page. Reads the official annunciator service (now-api.parliament.uk) and returns the
// words, who is speaking and whether a vote is on. When the Commons is not sitting it also reads back the last day it did, so the page has something real to show.
// Nothing about the visitor is read, kept or passed on. The host shares each answer between visitors, so Parliament is asked a few times a minute at most.

import { isOn, parseScreen, replayOf, REPLAY_TIMES } from "../src/lib/commonsNow.js";

const SERVICE = "https://now-api.parliament.uk/api/Message/message";

async function read(path) {
  try {
    const r = await fetch(`${SERVICE}/${path}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(6000) });
    return r.ok ? parseScreen(await r.json()) : null;
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  const [commons, lords] = await Promise.all([read("CommonsMain/current"), read("LordsMain/current")]);
  if (!commons) {
    res.setHeader("Cache-Control", "no-store");
    res.status(502).json({ error: "the screens could not be read" });
    return;
  }
  const on = isOn(commons);
  let replay = null;
  // the screen last changed on the last sitting day, so that is the day to read back
  if (!on) {
    const day = commons.published.slice(0, 10);
    const screens = replayOf(await Promise.all(REPLAY_TIMES.map((time) => read(`CommonsMain/${day}T${time}:00`))), day);
    if (screens.length) replay = { day, screens };
  }
  res.setHeader("Cache-Control", on ? "public, max-age=0, s-maxage=20, stale-while-revalidate=40" : "public, max-age=0, s-maxage=900, stale-while-revalidate=3600");
  res.status(200).json({ at: Date.now(), commons, lords, replay });
}
