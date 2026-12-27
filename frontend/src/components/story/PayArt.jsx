/** @jsxImportSource react */
import { useState } from "react";
import CountUp from "../CountUp";
import { useGo } from "./useGo";
import { money, peopleText, pctText, oneIn, grossPay } from "../../lib/payWorkView";
import "../../payart.css";

// The pictures on the Pay and insecure work page. Each is drawn from the same figures as the words beside it, plays once when it scrolls into view, and is hidden from screen readers
// wherever the text already says the same.
//   PayBoard    the three headline figures at the top: an hour on a clock face, one worker in 28 and one young worker in 7.
//   RateLadder  the minimum wage for each age group, as columns, with next April's rise stacked on top.
//   PaySlip     pick an age group and the hours worked and see the least a week, a month and a year come to.
//   RateRise    the top rate each April since 2019, with the age it starts at marked underneath.
//   ShiftWeeks  an illustration (not data) of what "no guaranteed hours" means: the same worker in a busy week and a quiet one.
//   AgeColumns  the share of each age group on a zero-hours contract, against the share of all workers.
//   LawTrack    where the law stands today and when the new rules are expected.

const GOLD = "#B7791F";
const ORANGE = "#C2410C";
const BLUE = "#2C7DA0";
const monthYear = (from) => new Date(`${from}-01T12:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const poundsWhole = (v) => `£${Math.round(v).toLocaleString("en-GB")}`;

// One person: a head and shoulders in a 20 by 30 box.
function Person({ x, y, k, lit }) {
  return (
    <g className={lit ? "pw-person on" : "pw-person"} style={{ "--k": k }} transform={`translate(${x} ${y})`}>
      <circle cx="10" cy="7" r="5.6" />
      <path d="M2 30V20a8 8 0 0 1 16 0v10z" />
    </g>
  );
}

// `count` people in rows of `perRow`; the one at `at` is lit.
function People({ count, perRow, at, w = 24, h = 34 }) {
  const rows = Math.ceil(count / perRow);
  return (
    <svg className="pw-people" viewBox={`0 0 ${perRow * w} ${rows * h}`} focusable="false" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      {Array.from({ length: count }, (_, i) => (
        <Person key={i} k={i} x={(i % perRow) * w + 2} y={Math.floor(i / perRow) * h} lit={i === at} />
      ))}
    </svg>
  );
}

// An hour on a clock face: the ring draws round as the hand sweeps once.
function Dial() {
  return (
    <svg className="pw-dial" viewBox="0 0 120 120" focusable="false" aria-hidden="true">
      <circle className="pw-dial-face" cx="60" cy="60" r="54" />
      <circle className="pw-dial-ring" cx="60" cy="60" r="54" pathLength="100" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M60 10v6" className={i % 3 === 0 ? "pw-tick big" : "pw-tick"} transform={`rotate(${i * 30} 60 60)`} />
      ))}
      <g className="pw-hand"><path d="M60 62V22" /><circle cx="60" cy="60" r="4.5" /></g>
      <text x="60" y="96" textAnchor="middle" className="pw-dial-text">1 hour</text>
    </svg>
  );
}

export function PayBoard({ wage, zero, young }) {
  const [ref, go] = useGo(0.2);
  const many = oneIn(zero.pct);
  const youngMany = young ? oneIn(young.pct) : null;
  const times = young ? Math.round((young.pct / zero.pct) * 10) / 10 : null;
  const million = zero.people >= 995000;
  return (
    <section ref={ref} className="pw-board" data-go={go} aria-label="At a glance">
      {wage && (
        <article className="pw-card pw-wage" style={{ "--c": GOLD }}>
          <p className="pw-label">Minimum wage, {wage.band.toLowerCase()}</p>
          <div className="pw-wage-row">
            <Dial />
            <div>
              <b className="pw-big"><CountUp value={wage.rate} format={(v) => money(v)} duration={1.4} /></b>
              <span className="pw-sub"><span className="pw-sub1">an hour since {monthYear(wage.from)}</span></span>
            </div>
          </div>
          {wage.next && (
            <div className="pw-rise">
              <div className="pw-rise-bar" aria-hidden="true"><i style={{ width: `${(wage.rate / wage.next.rate) * 100}%` }} /></div>
              <p><strong>+{money(wage.next.rate - wage.rate)}</strong> an hour from {monthYear(wage.next.from)}, to {money(wage.next.rate)}</p>
            </div>
          )}
        </article>
      )}
      <article className="pw-card pw-zero" style={{ "--c": ORANGE }}>
        <p className="pw-label">On zero-hours contracts</p>
        <People count={28} perRow={14} at={many ? 8 : -1} />
        <b className="pw-big">
          {million ? <><CountUp value={zero.people} format={(v) => (Math.round(v / 1e4) / 100).toFixed(2).replace(/0$/, "")} anchor="end" duration={1.4} /><span className="pw-unit">million</span></> : peopleText(zero.people)}
        </b>
        <span className="pw-sub"><span className="pw-sub1"><strong>{pctText(zero.pct)}</strong> of people in work, {zero.period}</span>{many && <span className="pw-sub2">About 1 worker in {many}</span>}</span>
      </article>
      {young && (
        <article className="pw-card pw-young" style={{ "--c": BLUE }}>
          <p className="pw-label">Young workers on them</p>
          <People count={7} perRow={7} at={youngMany ? 3 : -1} w={34} h={48} />
          <b className="pw-big"><CountUp value={young.pct} format={(v) => `${v.toFixed(1)}%`} duration={1.4} /></b>
          <span className="pw-sub"><span className="pw-sub1">Of workers aged {young.name}{youngMany ? <>, about <strong>1 in {youngMany}</strong></> : ""}</span><span className="pw-sub2">That is {times} times the rate for all workers ({pctText(zero.pct)})</span></span>
        </article>
      )}
    </section>
  );
}

// The rate for each age group as a column. The part drawn striped on top is next April's rise, where the next rates are known.
export function RateLadder({ current, next }) {
  const [ref, go] = useGo(0.25);
  const nextOf = (band) => next?.bands.find((b) => b.band === band) ?? null;
  const top = Math.max(...current.bands.map((b) => Math.max(b.rate, nextOf(b.band)?.rate ?? 0)));
  const H = 190;
  return (
    <figure ref={ref} className="pw-ladder" data-go={go}>
      <div className="pw-ladder-cols">
        {current.bands.map((b, i) => {
          const n = nextOf(b.band);
          const rise = n && n.rate > b.rate ? n.rate - b.rate : 0;
          return (
            <div className="pw-lcol" key={b.band} style={{ "--k": i }}>
              <div className="pw-lstack" style={{ height: H + 30 }}>
                {rise > 0 && <span className="pw-lnext">{money(n.rate)}</span>}
                {rise > 0 && <i className="pw-lghost" style={{ height: (rise / top) * H }} />}
                <i className="pw-lfill" style={{ height: (b.rate / top) * H }}><b>{money(b.rate)}</b></i>
              </div>
              <span className="pw-lname">{b.band}</span>
            </div>
          );
        })}
      </div>
      <figcaption>
        The least an hour's work can legally pay, from {monthYear(current.from)}.{next ? ` The striped part is the rise already announced for ${monthYear(next.from)}.` : ""} The age groups are the law's own; the youngest and apprentice rates are the same this year.
      </figcaption>
    </figure>
  );
}

// Pick an age group and the hours worked: the least the week, month and year come to, before tax and National Insurance.
export function PaySlip({ current, next }) {
  const [ref, go] = useGo(0.2);
  const [band, setBand] = useState(current.bands[0].band);
  const [hours, setHours] = useState(37.5);
  const now = current.bands.find((b) => b.band === band) ?? current.bands[0];
  const later = next?.bands.find((b) => b.band === now.band) ?? null;
  const pay = grossPay(now.rate, hours);
  const payLater = later ? grossPay(later.rate, hours) : null;
  const rise = pay && payLater ? payLater.week - pay.week : null;
  const fill = ((hours - 1) / 47) * 100;
  return (
    <figure ref={ref} className="pw-slip" data-go={go}>
      <div className="pw-slip-in">
        <div role="group" aria-label="Age group" className="pw-chips chipgrid">
          {current.bands.map((b) => (
            <button key={b.band} type="button" aria-pressed={b.band === now.band} onClick={() => setBand(b.band)}>{b.band}</button>
          ))}
        </div>
        <label className="pw-hours">
          <span>Hours a week <strong>{hours}</strong></span>
          <input type="range" min="1" max="48" step="0.5" value={hours} onChange={(e) => setHours(Number(e.target.value))} style={{ "--fill": `${fill}%` }} aria-valuetext={`${hours} hours a week`} />
        </label>
      </div>
      {pay && (
        <div className="pw-slip-out" aria-live="polite">
          <div><span>A week</span><b>{money(pay.week)}</b></div>
          <div><span>A month</span><b>{poundsWhole(pay.month)}</b></div>
          <div><span>A year</span><b>{poundsWhole(pay.year)}</b></div>
        </div>
      )}
      <figcaption>
        At {money(now.rate)} an hour, the {now.band.toLowerCase()} rate, before tax and National Insurance. A month is a twelfth of 52 weeks.{rise && rise > 0 ? ` From ${monthYear(next.from)} the same hours would pay ${money(rise)} more a week.` : ""}
      </figcaption>
    </figure>
  );
}

// The top rate each April, as columns, with the age it applies from marked underneath (it has come down from 25 to 23 to 21).
export function RateRise({ series, today = new Date() }) {
  const [ref, go] = useGo(0.25);
  const W = 460;
  const H = 300;
  const padX = 4;
  const col = (W - padX * 2) / series.length;
  const top = Math.max(...series.map((r) => r.rate));
  const base = 232;
  const scale = 188 / top;
  const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  const groups = [];
  series.forEach((r, i) => {
    const last = groups.at(-1);
    if (last && last.band === r.band) last.to = i; else groups.push({ band: r.band, from: i, to: i });
  });
  return (
    <figure ref={ref} className="pw-rise-fig" data-go={go}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`The top hourly rate each April: ${series.map((r) => `${r.year} ${money(r.rate)}`).join(", ")}.`} focusable="false">
        <line x1="0" x2={W} y1={base} y2={base} className="pw-axis" />
        {series.map((r, i) => {
          const x = padX + i * col + col * 0.15;
          const w = col * 0.7;
          const h = r.rate * scale;
          const future = r.from > month;
          return (
            <g key={r.from} className={future ? "pw-bar future" : "pw-bar"} style={{ "--k": i }}>
              <rect x={x} y={base - h} width={w} height={h} rx="4" />
              <text x={x + w / 2} y={base - h - 7} textAnchor="middle" className="pw-bar-val">{money(r.rate)}</text>
              <text x={x + w / 2} y={base + 18} textAnchor="middle" className="pw-bar-yr">{r.year}</text>
            </g>
          );
        })}
        {groups.map((g, i) => {
          const x1 = padX + g.from * col + 3;
          const x2 = padX + (g.to + 1) * col - 3;
          return (
            <g key={i} className="pw-group" style={{ "--k": series.length + i }}>
              <path d={`M${x1} ${base + 32}v6h${x2 - x1}v-6`} />
              <text x={(x1 + x2) / 2} y={base + 56} textAnchor="middle">{g.band}</text>
            </g>
          );
        })}
      </svg>
      <figcaption>The top hourly rate each April. The grey column is announced but not yet in force. Underneath: the age the top rate starts at.</figcaption>
    </figure>
  );
}

// "No guaranteed hours", shown as two weeks for the same worker on the same contract. An illustration of the idea, not data.
const BUSY = [[0, 8], [0, 8], [1, 6], [0, 8], [2, 6], [3, 5], null];
const QUIET = [null, [4, 4], null, null, [1, 3], null, null];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export function ShiftWeeks() {
  const [ref, go] = useGo(0.3);
  const week = (name, shifts, sub) => (
    <div className="pw-week">
      <header><b>{name}</b><span>{sub}</span></header>
      <div className="pw-days">
        {DAYS.map((d, i) => (
          <div key={d} className="pw-day">
            <em>{d}</em>
            <div className="pw-slot">
              {shifts[i] && <i style={{ "--k": i, top: `${shifts[i][0] * 11}%`, height: `${shifts[i][1] * 11}%` }} />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <figure ref={ref} className="pw-shifts" data-go={go}>
      <div className="pw-weeks">
        {week("One week", BUSY, "Shifts offered most days")}
        <div className="pw-arrow" aria-hidden="true"><svg viewBox="0 0 24 40" focusable="false"><path d="M12 2v32m0 0l-8-8m8 8l8-8" /></svg><span>same contract</span></div>
        {week("The next week", QUIET, "Hardly any shifts")}
      </div>
      <figcaption>An illustration of the idea, not real figures. The contract promises no hours, so the shifts on offer, and the pay that goes with them, can change from one week to the next.</figcaption>
    </figure>
  );
}

// Columns for each age group's share on a zero-hours contract, with a dashed line at the share for all workers.
export function AgeColumns({ age, overall }) {
  const [ref, go] = useGo(0.25);
  const top = Math.max(...age.map((a) => a.pct));
  const H = 170;
  const mostIdx = age.findIndex((a) => a.pct === top);
  return (
    <figure ref={ref} className="pw-ages" data-go={go}>
      <div className="pw-ages-plot" style={{ height: H + 34 }}>
        <div className="pw-avg" style={{ bottom: `${(overall / top) * H}px` }}><span>All workers {pctText(overall)}</span></div>
        {age.map((a, i) => (
          <div className={i === mostIdx ? "pw-acol most" : "pw-acol"} key={a.name} style={{ "--k": i }}>
            <b>{pctText(a.pct)}</b>
            <i style={{ height: (a.pct / top) * H }} />
          </div>
        ))}
      </div>
      <div className="pw-ages-names">
        {age.map((a) => <span key={a.name}><strong>{a.name === "65+" ? "65 and over" : a.name}</strong>{peopleText(a.people)}</span>)}
      </div>
      <figcaption>The share of people in work in each age group who are on a zero-hours contract. The dashed line is the share across all ages.</figcaption>
    </figure>
  );
}

// Where the law stands today and when the new rules are expected: a track with a lit stop for now and a pulsing one for the change.
export function LawTrack({ stops }) {
  const [ref, go] = useGo(0.3);
  return (
    <figure ref={ref} className="pw-track" data-go={go}>
      <ol>
        {stops.map((s, i) => (
          <li key={s.when} className={i === 0 ? "now" : "soon"} style={{ "--k": i }}>
            <span className="pw-stop" aria-hidden="true" />
            <h3>{s.when}</h3>
            <b>{s.title}</b>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </figure>
  );
}
