/** @jsxImportSource react */
import { useCallback, useEffect, useRef, useState } from "react";
import { MockElection, BudgetGame, PetitionGame } from "./Classroom";
import CoverArt from "./CoverArt";
import WhoDecides from "./games/WhoDecides";
import MakeALaw from "./games/MakeALaw";
import BuildMajority from "./games/BuildMajority";
import RoleDetective from "./games/RoleDetective";
import FollowTenPounds from "./games/FollowTenPounds";
import ElectionDay from "./games/ElectionDay";
import SpotTheLayer from "./games/SpotTheLayer";
import TeamQuiz from "./games/TeamQuiz";
import LordsPingPong from "./games/LordsPingPong";
import CoalitionNegotiator from "./games/CoalitionNegotiator";
import LetterToMP from "./games/LetterToMP";
import ParliamentBingo from "./games/ParliamentBingo";
import JargonMatcher from "./games/JargonMatcher";
import SpotTheSpin from "./games/SpotTheSpin";
import WhereToGo from "./games/WhereToGo";
import BiggerBudget from "./games/BiggerBudget";
import { HowTo } from "./games/kit";
import ClassCode from "./ClassCode";
import { GAME_KEYS, decode, encode, gamePath } from "../../lib/classCode";
import "../../classroom.css";
import "../../games.css";
import { glide } from "../../lib/scrollBehavior";

// Every classroom activity and game, as a grid of cards. Pick one to play it in place, with a way back to the grid. All of them run in the browser, on a big
// screen or a pupil's own device, and nothing a pupil does is saved or sent anywhere.
const ACTIVITIES = [
  { key: "decide", title: "Who decides?", kind: "Game", time: "10 min", colour: "#C7871A", learn: "Sort everyday decisions into the council, the devolved governments and the UK Parliament, over three rounds.", how: ["Read the decision.", "Tap the layer that makes it.", "Earn up to three stars in each round."], Component: WhoDecides },
  { key: "spot", title: "Spot the layer", kind: "Game", time: "12 min", colour: "#E8741A", learn: "Sort the things in a town by who decides, then collect a stamp for every nation as some answers change.", how: ["Pick England, Scotland, Wales or Northern Ireland.", "Tap things in the town and say who decides.", "Sort all four towns to fill your passport."], Component: SpotTheLayer },
  { key: "law", title: "Make a law", kind: "Game", time: "10 min", colour: "#1E4FB8", learn: "Put the eight steps of a bill in order, then face three challenges where the bill gets into trouble.", how: ["Tap the step that comes next and watch the bill move.", "When it is a law, take the challenge.", "Pick what really happens to the bill."], Component: MakeALaw },
  { key: "pingpong", title: "Lords and Commons ping-pong", kind: "Game", time: "8 min", colour: "#C13A4E", learn: "Send a bill back and forth between the two Houses and find out who has the final say.", how: ["The Lords suggest a change.", "Say yes, say no, or offer a smaller change.", "Count the trips before the bill reaches the King."], Component: LordsPingPong },
  { key: "majority", title: "Build a majority", kind: "Game", time: "12 min", colour: "#2F9E6B", learn: "Join parties together to reach 326 of 650 seats, then test whether your government can survive three votes.", how: ["Tap parties to put them in the government.", "Reach 326 seats, with as few parties as you can.", "Test it: will it win each vote?"], Component: BuildMajority },
  { key: "coalition", title: "Coalition negotiator", kind: "Game", time: "12 min", colour: "#7A5AF0", learn: "Nobody won enough seats. Find the one government that works, and the policies every party will accept.", how: ["Invite parties until you have 326 seats.", "Pick up to four policies for the deal.", "Propose it and see who walks out."], Component: CoalitionNegotiator },
  { key: "role", title: "Role detective", kind: "Game", time: "10 min", colour: "#7A5AF0", learn: "Work out who is who in politics from three clues, then find where they work for a bonus point.", how: ["Read the first clue and guess who it is.", "A wrong guess turns over the next clue.", "Pick the right building for a bonus point."], Component: RoleDetective },
  { key: "day", title: "Election day", kind: "Game", time: "12 min", colour: "#E0367A", learn: "Put ten events in order from the poll card to the new Prime Minister, then count the votes yourself.", how: ["Read each event and pick when it happens.", "Then you are the counting officer.", "Sort twelve ballot papers into piles and find the winner."], Component: ElectionDay },
  { key: "letter", title: "Letter to your MP", kind: "Game", time: "10 min", colour: "#1E4FB8", learn: "Pick a problem, work out who can fix it, write the letter in the right order and send it.", how: ["Pick a problem to write about.", "Choose who to write to.", "Build the letter, then send it and see what happens next."], Component: LetterToMP },
  { key: "ten", title: "Follow the £10", kind: "Game", time: "12 min", colour: "#0E9AA7", learn: "Share out ten pounds of public spending, see where it really goes, then play higher or lower.", how: ["Place all ten coins on the slices you think get most.", "Find out where the money really goes.", "Play higher or lower with five pairs."], Component: FollowTenPounds },
  { key: "bingo", title: "Parliament bingo", kind: "Game", time: "10 min", colour: "#E8741A", learn: "A clue rolls out of the bingo machine. Find the word on your card and stamp it. Get a line, then a full house.", how: ["Read the clue.", "Tap the word on your card that it describes.", "Make a line for a bingo, then fill the card."], Component: ParliamentBingo },
  { key: "jargon", title: "Jargon matcher", kind: "Game", time: "8 min", colour: "#0E9AA7", learn: "Match hard political words with their plain-English meanings, over three rounds.", how: ["Tap a word on the left.", "Tap the meaning on the right.", "Match all six to finish the round."], Component: JargonMatcher },
  { key: "spin", title: "Spot the spin", kind: "Game", time: "15 min", colour: "#D4577A", learn: "Read nine made-up news claims, name the trick that makes each one misleading, ask the question that gets to the truth, then trace where a number really came from.", how: ["Read the made-up claim and look at its picture.", "Name the trick, then pick the best question to ask.", "Watch the picture flip to the fair version."], Component: SpotTheSpin },
  { key: "route", title: "Who handles it?", kind: "Game", time: "10 min", colour: "#1F6F5C", learn: "Work out where to go first for everyday problems: the council, an ombudsman, your MP, the police or a freedom of information request.", how: ["Read the problem.", "Tap where you would go first.", "Learn why, then move on to the next problem."], Component: WhereToGo },
  { key: "bigger", title: "Which budget is bigger?", kind: "Game", time: "8 min", colour: "#2C5F9E", learn: "Guess which of two government departments is planned to spend more, then see the real amounts from the Treasury.", how: ["Read the two departments.", "Tap the one you think is bigger.", "Watch the bars show the real amounts."], Component: BiggerBudget },
  { key: "quiz", title: "Team quiz", kind: "Class activity", time: "15 min", colour: "#7A5AF0", learn: "Run a buzzer quiz for two to four teams, with a countdown and a scoreboard.", how: ["Split the class into teams.", "Tap the team that calls out first.", "Tap the answer they give."], Component: TeamQuiz },
  { key: "election", title: "Run a mock election", kind: "Class activity", time: "20 min", colour: "#E0367A", learn: "Hold a vote by area, then announce the results like a real election night.", how: ["Name the parties and areas.", "Count the class's votes.", "Announce the results area by area."], Component: MockElection },
  { key: "budget", title: "Build the budget", kind: "Class activity", time: "20 min", colour: "#E8741A", learn: "Share out the real public budget, and see what every choice costs.", how: ["Move the sliders to share out the money.", "Watch what is left to place.", "Try the challenges."], Component: BudgetGame },
  { key: "petition", title: "Run a petition", kind: "Class activity", time: "10 min", colour: "#0E9AA7", learn: "Gather signatures and see what 10,000 and 100,000 really do in Parliament.", how: ["Tap who signs.", "Watch the signatures climb.", "See what happens at 10,000 and 100,000."], Component: PetitionGame },
];


// A class code opens a game with its setup. `code` is one that came in the address. `pupil` is true when the page was opened from a class link, so the pupil
// sees the game and a way to more, and not the teacher's tabs.
export default function Activities({ code = null, pupil = false }) {
  const start = code ? decode(code, GAME_KEYS) : null;
  const [picked, setPicked] = useState(start?.key ?? null);
  const [settings, setSettings] = useState(start?.settings ?? {});
  const [kind, setKind] = useState("All");
  const [typed, setTyped] = useState(code && !start ? code : "");
  const [bad, setBad] = useState(Boolean(code && !start));
  const shown = ACTIVITIES.filter((x) => kind === "All" || x.kind === kind);
  const a = ACTIVITIES.find((x) => x.key === picked);
  const current = a ? encode(a.key, settings) : null;
  // Opening a game, or going back to the list, brings the top of what is now shown into view, so a card clicked far down the page does not leave its game below the fold.
  const top = useRef(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = top.current;
    el?.scrollIntoView({ behavior: glide(), block: "start" });
    el?.querySelector("h2")?.focus({ preventScroll: true });
    // A glide on a busy device can be cut short when the list above is swapped for the game. If the top has still not arrived a moment later, jump there.
    const check = setTimeout(() => {
      const gap = el?.getBoundingClientRect().top;
      if (gap != null && (gap < 0 || gap > window.innerHeight * 0.4)) el.scrollIntoView({ behavior: "auto", block: "start" });
    }, 1200);
    return () => clearTimeout(check);
  }, [picked]);

  // The address follows the game and its setup, so a link copied from the browser is the same as the class code.
  useEffect(() => {
    window.history.replaceState(null, "", current ? gamePath(current) : "#/teacher/activities");
  }, [current]);
  const report = useCallback((s) => setSettings((prev) => (JSON.stringify(prev) === JSON.stringify(s) ? prev : s)), []);
  const open = (key, given = {}) => { setSettings(given); setPicked(key); setBad(false); };
  const join = (e) => {
    e.preventDefault();
    const found = decode(typed, GAME_KEYS);
    if (!found) { setBad(true); return; }
    setTyped("");
    open(found.key, found.settings);
  };

  if (a) {
    const Component = a.Component;
    return (
      <section ref={top} className="cr act" aria-labelledby="h-tm-act" style={{ "--ac": a.colour, scrollMarginTop: "calc(var(--header-h, 70px) + 12px)" }}>
        {pupil
          ? <a className="act-back" href="#/teacher/activities">More activities and games</a>
          : <button type="button" className="act-back" onClick={() => setPicked(null)}>All activities and games</button>}
        <h2 id="h-tm-act" tabIndex={-1}>{a.title}</h2>
        <p>{a.learn}</p>
        <HowTo steps={a.how} />
        {!pupil && <ClassCode code={current} />}
        <Component key={a.key} settings={settings} onSettings={report} />
      </section>
    );
  }
  return (
    <section ref={top} className="cr act" aria-labelledby="h-tm-acts" style={{ scrollMarginTop: "calc(var(--header-h, 70px) + 12px)" }}>
      <h2 id="h-tm-acts" tabIndex={-1}>Activities and games</h2>
      <p>Pick one. Each runs on a big screen or on pupils' own tablets, and nothing anyone does is saved or sent anywhere. The games teach one idea each, with a picture that moves as you play. The class activities are bigger and work well in groups. Every one has a class code to write on the board.</p>
      <form className="act-join" onSubmit={join}>
        <label htmlFor="act-code">Got a class code?</label>
        <div>
          <input id="act-code" value={typed} onChange={(e) => { setTyped(e.target.value); setBad(false); }} placeholder="For example BINGO-12" autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-invalid={bad ? "true" : undefined} aria-describedby={bad ? "act-code-err" : undefined} />
          <button type="submit" className="btn btn-primary">Open the game</button>
        </div>
        {bad && <p id="act-code-err" role="alert">That code is not one of ours. A code starts with the name of a game, such as BINGO or QUIZ, and you can find each game's code on its card below.</p>}
      </form>
      <div className="act-filter" role="group" aria-label="Show">
        {["All", "Game", "Class activity"].map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>{k === "Game" ? "Games" : k === "Class activity" ? "Class activities" : "All"} <i>{ACTIVITIES.filter((x) => k === "All" || x.kind === k).length}</i></button>)}
      </div>
      <ul className="act-grid">
        {shown.map((x, n) => (
          <li key={x.key}>
            <button type="button" className="act-card" data-pat={n % 4} style={{ "--ac": x.colour }} onClick={() => open(x.key)}>
              <span className="act-cover">
                <CoverArt name={x.key} />
                <span className="act-tags"><i>{x.kind}</i><i>{x.time}</i></span>
                <b>{x.title}</b>
              </span>
              <small>{x.learn}</small>
              <span className="act-stub">
                <span className="act-code">Class code <code>{encode(x.key)}</code></span>
                <em>Play</em>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
