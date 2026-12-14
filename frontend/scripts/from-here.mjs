// The datasets that GitHub's servers are refused: NHS England and NHS Digital put an anti-robot check in front of them, and the Environment Agency turns the
// shared addresses away as making too many requests. They are collected from a person's own computer instead (node pipeline/refresh-from-here.js, which the Monday task
// runs). Nothing tries to get round the check.
export const FROM_HERE = [
  { file: "rttWaits.json", script: "pipeline/statistics/fetch-rtt-waits.js", what: "NHS waiting lists by trust" },
  { file: "aeNearYou.json", script: "pipeline/statistics/fetch-ae-performance.js", what: "A&E performance by trust" },
  { file: "gpAppointments.json", script: "pipeline/statistics/fetch-gp-appointments.js", what: "GP appointments by NHS area" },
  { file: "bathingWater.json", script: "pipeline/statistics/fetch-bathing-water.js", what: "Bathing water ratings" },
  // Only the regional part of this file is refused; `stampName` is the date kept for that part.
  { file: "healthData.json", script: "frontend/scripts/build-health-data.mjs", what: "NHS waiting times by region", stampName: "healthData.json#regions" },
];

// A home computer is asked for a new copy after a few days, so the weekly task finds it due every time. GitHub only complains once two weeks have been missed.
export const DUE_AFTER_DAYS = { home: 5, github: 16 };

export function fromHereDue(files, now, onGitHub) {
  const limit = onGitHub ? DUE_AFTER_DAYS.github : DUE_AFTER_DAYS.home;
  return FROM_HERE.flatMap(({ file, what, stampName }) => {
    const read = Date.parse(files.find((f) => f.name === (stampName ?? file))?.stamp ?? "");
    const age = Number.isNaN(read) ? null : Math.floor((now - read) / 86400000);
    if (age !== null && age <= limit) return [];
    const since = age === null ? "has no date saying when it was collected" : `was last collected ${age} days ago`;
    return [{ name: what, problem: `${since}. GitHub cannot fetch it, so on a home computer run \`node pipeline/refresh-from-here.js\` in the top folder of the repository, then commit frontend/src/data/${file}` }];
  });
}
