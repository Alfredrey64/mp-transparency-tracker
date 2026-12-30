import { useGo } from "./useGo";
import Glyph from "../Glyph";

// The top of the dark money page: the DUP's £435,000 followed backwards, from what the register shows to what it cannot. The panel itself goes from daylight to black,
// and the pointer can be used as a torch over the black part, which finds nothing there. Coins travel the line the way the money went, out of the dark and on to the party,
// and the file in the black corner is the funder's, with every line blacked out.
const BLANK = Array.from({ length: 60 }, () => "no record").join("   ");

function torch(e) {
  if (e.pointerType === "touch") return;
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${((e.clientX - box.left) / box.width) * 100}%`);
  e.currentTarget.style.setProperty("--my", `${((e.clientY - box.top) / box.height) * 100}%`);
  e.currentTarget.dataset.lit = "1";
}

const FILE = [["Name", 82], ["Address", 100], ["Business", 58], ["Why they gave", 72]];

const Coin = () => <span className="dkt-coin" aria-hidden="true"><b><Glyph text="£" /></b></span>;

const Icon = ({ children }) => <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;

export default function DarkTrail() {
  const [ref, go] = useGo(0.25);
  return (
    <section ref={ref} className="dkt" data-go={go} aria-label="At a glance">
      <div className="dkt-fade">
        <header>
          <h2>Follow <b>£435,000</b> back, and the trail goes black</h2>
          <p>The DUP&rsquo;s 2016 EU referendum donation, then the largest single political donation in UK history.</p>
          <div className="dkt-file" aria-hidden="true">
            <b>The original funder</b>
            {FILE.map(([label, width], i) => <span key={label}>{label}<i style={{ width: `${width}%`, "--i": i }} /></span>)}
            <em>Not disclosed</em>
          </div>
        </header>
        <ol className="dkt-trail">
          <li className="dkt-stop" style={{ "--i": 0 }}>
            <span className="dkt-node"><Icon><path d="M4 20h16M6 20v-8m4 8v-8m4 8v-8m4 8v-8M3 9l9-5 9 5z" /></Icon></span>
            <div className="dkt-card">
              <h3>The party</h3>
              <strong>Democratic Unionist Party</strong>
              <p>Received £435,000 and spent most of it campaigning in England.</p>
              <span className="dkt-tag">On the public register</span>
            </div>
          </li>
          <li className="dkt-stop" style={{ "--i": 1 }}>
            <Coin />
            <span className="dkt-node"><Icon><path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5" /></Icon></span>
            <div className="dkt-card">
              <h3>Who gave it</h3>
              <strong>Constitutional Research Council</strong>
              <p>An unincorporated association, chaired by Richard Cook. Only its name is published.</p>
              <span className="dkt-tag">On the public register</span>
            </div>
          </li>
          <li className="dkt-stop dkt-dark" style={{ "--i": 2 }} onPointerMove={torch} onPointerLeave={(e) => { delete e.currentTarget.dataset.lit; }}>
            <span className="dkt-blank" aria-hidden="true">{BLANK}</span>
            <Coin />
            <span className="dkt-node" aria-hidden="true">?</span>
            <div className="dkt-card">
              <h3>Who gave them the money</h3>
              <strong>Never named</strong>
              <p>The Council was fined £6,000 for not cooperating, but the Electoral Commission could not make it say.</p>
              <span className="dkt-tag">On no record</span>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
