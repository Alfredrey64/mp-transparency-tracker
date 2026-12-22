// The biggest change on the list, drawn: Parliament's two Houses as they are, and as the government proposes. One dot is ten members. The new Senate's size has not been
// set, so it is drawn as an open space, not as a number of dots. Facts from the government's announcement (data/proposals.js).

const dots = (n) => Array.from({ length: n }, (_, i) => <i key={i} style={{ "--i": i }} />);

function House({ name, note, seats, kind }) {
  return (
    <div className="nw-house" data-kind={kind}>
      <p><b>{name}</b><span>{note}</span></p>
      {seats ? <div className="nw-seats" aria-hidden="true">{dots(seats)}</div> : <div className="nw-unset" aria-hidden="true"><span>Size not yet set</span></div>}
    </div>
  );
}

export default function SenatePlan({ progress, track }) {
  return (
    <section className="nw-senate" aria-labelledby="nw-senate-h">
      <h2 id="nw-senate-h">A Senate in place of the House of Lords</h2>
      <p className="nw-intro">The government says it will legislate in this Parliament to replace the Lords with an elected Senate of the Nations and Regions.</p>
      <div className="nw-houses">
        <div className="nw-then">
          <h3>Parliament now</h3>
          <House name="House of Commons" note="650 MPs, elected" seats={65} kind="commons" />
          <House name="House of Lords" note="About 800 members, none elected" seats={80} kind="lords" />
        </div>
        <span className="nw-arrow" aria-hidden="true" />
        <div className="nw-after">
          <h3>As proposed</h3>
          <House name="House of Commons" note="650 MPs, and still has the last word" seats={65} kind="commons" />
          <House name="Senate of the Nations and Regions" note="Significantly smaller than the Lords, drawn from the votes cast at the next general election" kind="senate" />
        </div>
      </div>
      <p className="nw-key">One dot is ten members.</p>
      {track}
      {progress.link && <p className="nw-seen"><a href={progress.link} target="_blank" rel="noopener noreferrer">{progress.note}</a></p>}
      <p className="nw-still">Still to be decided: how many senators, how they are chosen from those votes, which nations and regions get how many, and what the Senate can do.</p>
    </section>
  );
}
