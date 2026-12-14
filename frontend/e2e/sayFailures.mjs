// What a failing audit found. GitHub shows a job's log only to people who are signed in, but shows its error notes to anyone, so on GitHub the findings are said twice: once in the log
// and once in a single error note (GitHub keeps only ten notes from a step, so one line for each finding would lose most of them).
const MOST = 40;
const escape = (s) => s.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");

export function errorNote(failures) {
  const more = failures.length > MOST ? [`and ${failures.length - MOST} more, in the job's log`] : [];
  return `::error::${escape([...failures.slice(0, MOST), ...more].join("\n"))}`;
}

export function sayFailures(failures, env = process.env, log = console.log) {
  for (const f of failures) log(f);
  if (env.GITHUB_ACTIONS && failures.length) log(errorNote(failures));
}
