/* ============================================================
   Step 1: Book a demo
   A month calendar with the open days, the free times for the
   chosen day, and a sky that moves to the time being picked.
   ============================================================ */

import { useRef, useState } from "react";
import { DEMO_TIMES, daysBetween, estimates, firstFreeDay, fmtDay, freeTimes, isBookable, isFree, iso, parseDay, sentAt } from "./data";
import { I, WaitTrack } from "./parts";
import { demoInvite, download } from "./samplePdf";

const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const endOf = (t) => { const m = minutes(t) + 30; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };

/* ---------- The sky: the sun sits where it would be at that time ---------- */
function Sky({ time }) {
  const m = time ? minutes(time) : 9 * 60;
  const p = (m - 8 * 60) / (10 * 60);              // 08:00 → 0, 18:00 → 1
  const x = 34 + p * 232;
  const y = 128 - Math.sin(Math.PI * p) * 84;
  const part = m < 11 * 60 ? "am" : m < 15 * 60 ? "noon" : "pm";
  return (
    <svg className={"mc-sky is-" + part} viewBox="0 0 300 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="skyAm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5AB2FF" /><stop offset="1" stopColor="#FFE3BF" /></linearGradient>
        <linearGradient id="skyNoon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1C8DFF" /><stop offset="1" stopColor="#B5E0FF" /></linearGradient>
        <linearGradient id="skyPm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3B4FC4" /><stop offset="1" stopColor="#FFB27A" /></linearGradient>
      </defs>
      <rect className="mc-sky-am" width="300" height="190" fill="url(#skyAm)" />
      <rect className="mc-sky-noon" width="300" height="190" fill="url(#skyNoon)" />
      <rect className="mc-sky-pm" width="300" height="190" fill="url(#skyPm)" />
      <path d="M34 128 A 124 92 0 0 1 266 128" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" />
      <g className="mc-sun" style={{ transform: `translate(${x}px, ${y}px)` }}>
        <circle r="34" fill="#fff" opacity=".18" /><circle r="25" fill="#fff" opacity=".25" /><circle r="16" fill="#FFD25E" />
      </g>
      <g fill="#fff">
        <path className="mc-cloud" opacity=".9" d="M52 74a10 10 0 0 1 10-10 14 14 0 0 1 26-3 11 11 0 0 1 14 13z" />
        <path className="mc-cloud mc-cloud--2" opacity=".75" d="M196 100a8 8 0 0 1 8-8 11 11 0 0 1 21-2 9 9 0 0 1 11 10z" />
      </g>
      <path d="M0 146c40-20 84-22 128-6s100 16 172-12v62H0z" fill="#1766D8" />
      <g fill="#0F4DB0"><path d="M64 150v-26h20v26zM88 152v-38h24v38zM116 156v-24h16v24z" /><path d="M208 154v-32h22v32zM234 152v-20h16v20z" /></g>
      <g fill="#FFE08A"><path d="M69 130h4v5h-4zM77 130h4v5h-4zM94 121h4v5h-4zM102 121h4v5h-4zM94 132h4v5h-4zM213 128h4v5h-4zM221 128h4v5h-4zM213 139h4v5h-4z" /></g>
      <path d="M0 164c60-20 120-12 170-2s90 6 130-6v34H0z" fill="#0B2A5E" />
    </svg>
  );
}

const zone = () => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, " "); } catch (e) { return ""; }
};

function Month({ month, value, onPick, onMonth }) {
  const grid = useRef(null);
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = new Date(first);
  start.setDate(1 - ((first.getDay() + 6) % 7));   // weeks start on Monday
  const weeks = Math.ceil(((first.getDay() + 6) % 7 + new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()) / 7);
  const days = Array.from({ length: weeks * 7 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  const today = iso(new Date());
  const now = new Date();
  const offset = (month.getFullYear() - now.getFullYear()) * 12 + month.getMonth() - now.getMonth();

  // arrow keys move between open days
  function onKeyDown(e) {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!by) return;
    e.preventDefault();
    const cells = Array.from(grid.current.children);
    for (let i = cells.indexOf(document.activeElement) + by; i >= 0 && i < cells.length; i += by) {
      if (!cells[i].disabled) { cells[i].focus(); return; }
    }
  }

  return (
    <section className="mc-cal" aria-label="Choose a day">
      <header>
        <h2>{first.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</h2>
        <button type="button" className="icon-btn" aria-label="Previous month" disabled={offset <= 0} onClick={() => onMonth(-1)}>{I.back}</button>
        <button type="button" className="icon-btn" aria-label="Next month" disabled={offset >= 2} onClick={() => onMonth(1)}>{I.next}</button>
      </header>
      <div className="mc-cal-week" aria-hidden="true">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d}>{d}</span>)}</div>
      <div className="mc-cal-grid" ref={grid} key={first.getTime()} onKeyDown={onKeyDown}>
        {days.map((d) => {
          const k = iso(d);
          const free = isBookable(k) ? freeTimes(k).length : 0;
          const cls = "mc-date" + (k === value ? " is-on" : "") + (k === today ? " is-today" : "") + (d.getMonth() !== month.getMonth() ? " is-out" : "");
          return (
            <button
              type="button" key={k} id={"day_" + k} className={cls} disabled={!free} aria-pressed={k === value}
              aria-label={fmtDay(k) + (free ? ", " + free + " times free" : ", not available")} onClick={() => onPick(k)}
            >
              <span>{d.getDate()}</span>
              {free ? <i aria-hidden="true">{[3, 6, 9].map((n) => <b key={n} className={free >= n ? "is-free" : ""} />)}</i> : null}
            </button>
          );
        })}
      </div>
      <p className="mc-cal-key"><i aria-hidden="true"><b className="is-free" /><b className="is-free" /><b className="is-free" /></i>More dots, more times free</p>
    </section>
  );
}

function Times({ day, value, onPick, onHover }) {
  const group = (label, list) => (
    <div className="mc-slots-group">
      <p>{label}</p>
      <div>
        {list.map((t) => (
          <button
            type="button" key={t} id={"time_" + t.replace(":", "")} className={"mc-slot" + (t === value ? " is-on" : "")} disabled={!isFree(day, t)} aria-pressed={t === value}
            onClick={() => onPick(t)} onMouseEnter={() => onHover(t)} onMouseLeave={() => onHover("")} onFocus={() => onHover(t)} onBlur={() => onHover("")}
          >{t}</button>
        ))}
      </div>
    </div>
  );
  return (
    <section className="mc-slots" aria-label="Choose a time">
      <h2>{day ? parseDay(day).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" }) : "Pick a time"}</h2>
      {day ? (
        <div className="mc-slots-in" key={day}>
          {group("Morning", DEMO_TIMES.filter((t) => t < "12:00"))}
          {group("Afternoon", DEMO_TIMES.filter((t) => t >= "12:00"))}
        </div>
      ) : (
        <p className="mc-slots-empty">{I.calendar}Choose a day to see the times that are free.</p>
      )}
    </section>
  );
}

function Booked({ state, status, onChange }) {
  const { date, time } = state.demo;
  const d = parseDay(date);
  const inDays = daysBetween(Date.now(), d);
  const sent = sentAt(state, 1);
  return (
    <>
      <article className="mc-ticket">
        <div className="mc-ticket-sky"><Sky time={time} /></div>
        <div className="mc-ticket-date" aria-hidden="true">
          <span>{d.toLocaleDateString("en-GB", { month: "short" })}</span><b>{d.getDate()}</b><span>{d.toLocaleDateString("en-GB", { weekday: "short" })}</span>
        </div>
        <div className="mc-ticket-body">
          <p className="mc-ticket-when">{status === "approved" ? "Demo done" : inDays <= 0 ? "Today" : inDays === 1 ? "Tomorrow" : "In " + inDays + " days"}</p>
          <h2>{fmtDay(date) + ", " + time + " to " + endOf(time)}</h2>
          <p className="mc-ticket-meta">{I.video}Video call, 30 minutes</p>
          {status === "review" ? (
            <div className="mc-ticket-act">
              <button type="button" className="btn-upload" onClick={() => download(demoInvite(date, time), "Qwid demo.ics")}>{I.calendar}Add to calendar</button>
              <button type="button" className="btn-upload" onClick={onChange}>{I.replace}Change time</button>
            </div>
          ) : null}
        </div>
      </article>
      {status === "review" ? (
        <WaitTrack who="Waiting for Qwid Operations to confirm" days={3} began="Booked" from={sent} by={Math.max(estimates(state).end[1], d.getTime())}>
          <ol className="mc-wait-next">
            <li className="is-done"><span>{I.check}</span>Demo booked</li>
            <li className="is-now"><span>2</span>You join the demo</li>
            <li><span>3</span>We confirm, and step 2 opens</li>
          </ol>
        </WaitTrack>
      ) : null}
    </>
  );
}

// the first month with a useful number of open days left
function startMonth(day) {
  const d = parseDay(day || firstFreeDay());
  const m = new Date(d.getFullYear(), d.getMonth(), 1);
  let left = 0;
  for (const c = new Date(d); c.getMonth() === m.getMonth(); c.setDate(c.getDate() + 1)) if (isBookable(iso(c))) left++;
  if (!day && left < 5) m.setMonth(m.getMonth() + 1);
  return m;
}

export default function StepDemo({ state, status, onPick, onChange }) {
  const { date, time } = state.demo;
  const [month, setMonth] = useState(() => startMonth(date));
  const [hover, setHover] = useState("");

  if (status !== "action") return <Booked state={state} status={status} onChange={onChange} />;

  const at = hover || time;
  return (
    <div className="mc-booking">
      <aside className="mc-scene">
        <Sky time={at} />
        <div className="mc-scene-body">
          <p className="mc-scene-time">{at || "Your demo"}</p>
          <p className="mc-scene-day">{date ? fmtDay(date) : "Pick a day and a time"}</p>
          <ul>
            <li>{I.video}Video call, 30 minutes</li>
            {zone() ? <li>{I.globe}{zone() + " time"}</li> : null}
          </ul>
          <p className="mc-scene-sub">What we’ll cover</p>
          <ul>
            <li>{I.check}Collections and payouts</li>
            <li>{I.check}How the API works</li>
            <li>{I.check}Plans and going live</li>
          </ul>
        </div>
      </aside>
      <Month month={month} value={date} onMonth={(by) => setMonth(new Date(month.getFullYear(), month.getMonth() + by, 1))} onPick={(d) => onPick({ date: d, time: time && isFree(d, time) ? time : "" })} />
      <Times day={date} value={time} onPick={(t) => onPick({ time: t })} onHover={setHover} />
    </div>
  );
}
