// A written vote line that reads the wrong way round for its kind of vote would be worse than none, so it is not shown. No imports: the
// line checker (check-lines.js, run by Node) reads this file too.
export function backwards(title, line) {
  const t = String(title ?? "");
  if (/reasoned amendment/i.test(t)) return !/^(Block|Stop|Reject)\b/.test(line);
  if (/(second|third) reading/i.test(t)) return !/^(Back|Pass|Let)\b/.test(line);
  if (/disagree/i.test(t) && /lords/i.test(t)) return !/^(Overturn|Drop|Reject|Remove)\b/.test(line);
  return false;
}
