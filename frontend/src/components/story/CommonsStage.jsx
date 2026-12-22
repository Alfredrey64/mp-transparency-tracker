/** @jsxImportSource react */
import { anchor, camera, project, scene, VIEW } from "./commonsScene";
import ChamberCanvas from "./ChamberCanvas";
import VotePlan from "./VotePlan";
import { STAGES } from "./voteWalk";
import { longDate, realSay } from "./realWords";

// The picture of the Commons Chamber, seen from the camera end: not to scale and not a count of seats. Everyone in it is placed by commonsScene and painted by ChamberCanvas;
// the words over it are ordinary text, so they stay sharp and can be read aloud.

// Each name points at the thing itself: the dot under its card (or to its left, for the two in the middle of the picture) sits on these spots.
const LABELS = [
  { text: "The Speaker", at: [0, 3.75, 15.6] },
  { text: "Government", at: [-3.5, 2.5, 9.6], tone: "g" },
  { text: "Opposition", at: [3.5, 2.5, 9.6], tone: "o" },
  { text: "Clerks", at: [0.6, 1.15, 13.9], beside: true },
  { text: "Despatch boxes", at: [0.6, 1, 10.2], beside: true },
  { text: "Red line", at: [-1.75, 0, 7], tone: "red" },
];

// Percent of the picture, so that words laid over it stay with what they name at any size and wherever the camera is. `crop` is the left edge and width of the part shown.
function spotOn([x, y], crop, cam) {
  return [((x * cam.zoom + cam.x - crop.x) / crop.w) * 100, ((y * cam.zoom + cam.y) / VIEW.h) * 100];
}
function place(point, crop, cam) {
  const [left, top] = spotOn(point, crop, cam);
  return { left: `${Math.min(84, Math.max(16, left))}%`, top: `${Math.max(9, top)}%` };
}
// A card that stands above its spot needs its own height of picture above it, however small the picture is.
const roomFor = (at) => ({ left: at.left, top: `max(${at.top}, 46px)` });

// A bubble sits the same share of the way along itself as it is along the picture (--p), so it can never run off either side and its tail still points at the speaker.
// It is also kept far enough down to fit: further the more lines its words are likely to take. The Speaker sits high in the picture, so on a narrow screen anything longer
// than one line hangs below them instead (`under` is the spot at their feet), rather than covering them.
function bubbleAt(point, words, note, crop, cam, under) {
  const [left, top] = spotOn(point, crop, cam);
  const narrow = crop.w < VIEW.w;
  const perLine = narrow ? 24 : 32;
  const lines = Math.max(words ? 1 : 0, Math.ceil(words.length / perLine)) + (note ? Math.ceil(note.length / perLine) : 0);
  const p = `${Math.min(94, Math.max(6, left)).toFixed(1)}%`;
  if (under && narrow && lines > 1) return { below: true, style: { "--p": p, top: `${spotOn(under, crop, cam)[1].toFixed(1)}%` } };
  return { below: false, style: { "--p": p, top: `max(${top.toFixed(1)}%, ${(lines * 1.3 + 1.9).toFixed(1)}em)` } };
}

// `record` is undefined for the usual words; in real examples it is this moment's entry from the record.
export default function CommonsStage({ moment, beat, run, crop, active, calm, record }) {
  // The vote is drawn from above instead: see VotePlan.
  if (moment.key in STAGES) {
    return (
      <div className="wp-screen" data-moment={moment.key} data-beat={beat} data-plan="1">
        <VotePlan key={`${moment.key}:${run}`} stage={moment.key} crop={crop} active={active} calm={calm} record={record} />
      </div>
    );
  }
  const s = scene(moment.key, beat);
  const cam = camera(s.cam, crop);
  // The usual words are [who, words]; a real example's are quoted words, our own note on them, or both.
  const say = record ? realSay(beat, record) : (moment.beats[beat]?.say ?? []).map(([as, words]) => ({ as, words, plain: true }));
  // While an MP has the floor, they are outlined and everyone else is dimmed, so it is plain who is talking.
  const talking = new Set(say.map((b) => s.actors[b.as]).filter(Boolean));
  const bright = talking.size > 0 ? talking : s.focus;
  return (
    <div className="wp-screen" data-moment={moment.key} data-beat={beat}>
      <ChamberCanvas id={`${moment.key}:${run}`} scene={s} cam={cam} lit={talking} bright={bright} calling={moment.key === "order" && beat >= 1} crop={crop} active={active} calm={calm}
        label="A drawing of the House of Commons Chamber from the far end to the Speaker’s chair: green benches facing each other, government MPs on the left, opposition MPs on the right, and the Table between them." />
      {moment.key === "room" && LABELS.map((l, i) => <span key={l.text} className="wp-call" data-tone={l.tone} data-beside={l.beside ? "1" : undefined} style={{ ...roomFor(place(project(...l.at), crop, cam)), "--i": i }}><i aria-hidden="true" />{l.text}</span>)}
      {s.note && <span className="wp-label" data-note="1" style={place(anchor(s.note.id, s), crop, cam)}>{s.note.text}</span>}
      {say.map((b, i) => {
        const under = b.as === "speaker" ? project(s.speakerAt.x, s.speakerAt.y - 0.15, s.speakerAt.z) : null;
        const at = bubbleAt(anchor(b.as, s), b.words ?? "", b.note, crop, cam, under);
        return (
          <span key={`${beat}-${b.as}`} className="wp-bubble" data-who={b.as} data-below={at.below ? "1" : undefined} data-real={record ? "1" : undefined} style={{ ...at.style, "--i": i }}>
            {b.words && (b.plain ? b.words : `“${b.words}”`)}
            {b.note && <small>{b.note}</small>}
          </span>
        );
      })}
      {record?.tag && <p className="wp-cite" data-low={moment.key === "room" ? "1" : undefined}>{record.tag}</p>}
      {s.tag && <span key={s.tag} className="wp-tag" data-at={moment.key === "result" ? "tc" : "bc"}>{s.tag}</span>}
      {moment.key === "pmqs" && !record && <span className="wp-tag" data-at="bl">Leader of the Opposition: {beat >= 2 ? 2 : 1} of 6</span>}
      {moment.key === "result" && beat >= 2 && <div className="wp-score"><span>Ayes <b>{record?.ayes ?? 312}</b></span><span>Noes <b>{record?.noes ?? 240}</b></span><small>{record ? `Real vote, ${longDate(record.date)}` : "Made-up numbers"}</small></div>}
    </div>
  );
}
