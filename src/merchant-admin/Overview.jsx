/* ---------- Overview: where every merchant is, and who needs a push ---------- */

import { useState } from "react";
import { daysBetween, fmtDate, inDaysLabel, plural } from "./data";
import { Avatar, Btn, Empty, Head, I } from "./ui";

// Late work hangs below the zero line, so it stands out from work that is on time.
const PARTS = [
  { key: "merchant", label: "Waiting on merchant" },
  { key: "qwid", label: "Waiting on Qwid" },
  { key: "late", label: "Past target days" }
];
const partOf = (s) => (s.tone === "delayed" ? "late" : s.waiting === "merchant" ? "merchant" : "qwid");
const nudgedToday = (v) => !!v.m.nudged && daysBetween(v.m.nudged, Date.now()) === 0;
const lateText = (s) => (s.elapsed > s.days ? plural(s.elapsed - s.days, "day") + " late" : s.elapsed === s.days ? "due today" : plural(s.days - s.elapsed, "day") + " left");
const range = (from, to) => Array.from({ length: from - to + 1 }, (_, i) => from - i);

function Action({ v, s, go, onNudge }) {
  if (s.waiting !== "merchant") return <Btn kind="ghost" small onClick={() => go("merchants/" + v.m.id)}>Review</Btn>;
  if (nudgedToday(v)) return <span className="ma-nudged">{I.check}Nudged</span>;
  return <Btn kind="ghost" small onClick={() => onNudge(v.m.id)}>Nudge</Btn>;
}

// Days used; the part past the target is a second, stronger colour
function Meter({ s }) {
  const full = Math.max(s.days, s.elapsed);
  return (
    <span className={"mo-meter is-" + s.tone}>
      <i style={{ width: Math.max(3, (Math.min(s.elapsed, s.days) / full) * 100) + "%" }} />
      {s.elapsed > s.days ? <i className="is-over" style={{ width: ((s.elapsed - s.days) / full) * 100 + "%" }} /> : null}
    </span>
  );
}

/* ---------- The chart ---------- */
function Chart({ rows, row, onPick }) {
  const [over, setOver] = useState(null);     // step under the pointer
  const [part, setPart] = useState(null);     // one colour, lit up on every step
  const n = (r, key) => r.here.filter((h) => h.part === key).length;
  const top = Math.max(3, ...rows.map((r) => n(r, "merchant") + n(r, "qwid") + 1));
  const low = Math.max(1, ...rows.map((r) => n(r, "late")));
  const unit = 100 / (top + low);
  const step = Math.ceil((top + low) / 6);
  const active = rows.find((r) => r.id === over) || row;

  return (
    <div className="mo-chart">
      <div className="mo-legend" role="group" aria-label="Highlight">
        {PARTS.map((p) => (
          <button type="button" key={p.key} aria-pressed={part === p.key} className={part === p.key ? "is-on" : ""} onClick={() => setPart(part === p.key ? null : p.key)}><i className={"mo-c--" + p.key} />{p.label}</button>
        ))}
      </div>
      <div className="mo-plot" style={{ "--unit": unit + "%", "--base": low * unit + "%" }}>
        {range(top, -low).filter((t) => t % step === 0).map((t) => <span key={t} className={"mo-line" + (t === 0 ? " is-zero" : "")} style={{ top: (top - t) * unit + "%" }}><em>{Math.abs(t)}</em></span>)}
        <ol className="mo-cols" onMouseLeave={() => setOver(null)}>
          {rows.map((r, i) => {
            const on = r === active;
            const seg = (key) => (n(r, key) ? <i key={key} className={"mo-c--" + key + ((part ? part === key : on) ? " is-lit" : "")} style={{ flexGrow: n(r, key) }} /> : null);
            const up = n(r, "merchant") + n(r, "qwid"), down = n(r, "late");
            return (
              <li key={r.id} className={on ? "is-on" : ""} onMouseEnter={() => setOver(r.id)}>
                <button
                  type="button" aria-pressed={r === row} onClick={() => onPick(r.id)} onFocus={() => setOver(r.id)} onBlur={() => setOver(null)}
                  aria-label={r.name + ": " + (r.here.length ? PARTS.filter((p) => n(r, p.key)).map((p) => n(r, p.key) + " " + p.label.toLowerCase()).join(", ") : "no merchants")}
                >
                  <span className="mo-bar">
                    <span className="mo-up" style={{ height: "calc(var(--unit) * " + up + ")", "--i": i }}>{seg("merchant")}{seg("qwid")}</span>
                    <span className="mo-down" style={{ height: "calc(var(--unit) * " + down + ")", "--i": i }}>{seg("late")}</span>
                    {on ? (
                      <span className={"mo-tip" + (i >= rows.length / 2 ? " is-left" : "")} aria-hidden="true">
                        <small>{r.name}</small>
                        {r.here.length ? PARTS.filter((p) => n(r, p.key)).map((p) => <span key={p.key}><i className={"mo-c--" + p.key} />{p.label}<b>{n(r, p.key)}</b></span>) : <span>No merchants</span>}
                      </span>
                    ) : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <ol className="mo-names" aria-hidden="true">{rows.map((r, i) => <li key={r.id} className={r === active ? "is-on" : ""}><span>{r.name}</span><em>{i + 1}</em></li>)}</ol>
    </div>
  );
}

function StepCard({ row, go, onNudge }) {
  return (
    <section className="mo-card mo-step" key={row.id} aria-live="polite">
      <header><h2>{row.name}</h2><p>{row.team + " signs off, target " + plural(row.days, "day")}</p></header>
      {row.here.length ? (
        <ul>
          {row.here.map((h) => (
            <li key={h.v.m.id}>
              <Avatar name={h.v.m.name} />
              <div><a href={"#/merchants/" + h.v.m.id}>{h.v.m.name}</a><small className={h.part === "late" ? "is-late" : ""}>{h.s.elapsed + " of " + h.s.days + " days"}</small></div>
              <Action v={h.v} s={h.s} go={go} onNudge={onNudge} />
            </li>
          ))}
        </ul>
      ) : <p className="mo-none">No one is on this step right now.</p>}
    </section>
  );
}

function GoLives({ active }) {
  const next = active.slice().sort((a, b) => a.goLive - b.goLive).slice(0, 8);
  return (
    <section className="mo-card mo-lives">
      <header><h2>Next go-lives</h2></header>
      {next.length ? (
        <ul>
          {next.map((v) => {
            const d = new Date(v.goLive);
            return (
              <li key={v.m.id}>
                <a href={"#/merchants/" + v.m.id}>
                  <span className="mo-date" aria-hidden="true"><i>{d.toLocaleDateString("en-GB", { month: "short" })}</i><b>{d.getDate()}</b></span>
                  <span><b>{v.m.name}</b><small><span className="su-visually-hidden">{fmtDate(v.goLive) + ", "}</span>{inDaysLabel(Math.max(0, daysBetween(Date.now(), v.goLive)))}</small></span>
                  <span><b>{v.doneCount + " of " + v.steps.length}</b><small>steps done</small></span>
                  <span className="mo-prog" aria-hidden="true"><i style={{ width: (v.doneCount / v.steps.length) * 100 + "%" }} /></span>
                </a>
              </li>
            );
          })}
        </ul>
      ) : <Empty icon={I.rocket} title="No one is onboarding yet">Start with New onboarding.</Empty>}
    </section>
  );
}

/* ---------- Small cards ---------- */
function Done({ active }) {
  const done = active.reduce((n, v) => n + v.doneCount, 0), all = active.reduce((n, v) => n + v.steps.length, 0);
  return (
    <section className="mo-card">
      <header><h2>Steps completed</h2><p>Across everyone onboarding</p></header>
      <span className="mo-track"><i className="mo-c--merchant is-lit" style={{ width: (all ? (done / all) * 100 : 0) + "%" }} /></span>
      <p className="mo-ends"><b>{done + " done"}</b><span>{all + " in total"}</span></p>
    </section>
  );
}

function ToReview({ active }) {
  const list = active.map((v) => ({ v, n: v.steps.reduce((n, s) => n + (s.open ? s.toReview : 0), 0) })).filter((x) => x.n).sort((a, b) => b.n - a.n);
  const total = list.reduce((n, x) => n + x.n, 0);
  return (
    <section className="mo-card mo-review">
      <div>
        <h2>{total ? plural(total, "document") + " to review" : "No documents to review"}</h2>
        <p>{total ? list[0].v.m.name + " has the most, with " + list[0].n + "." : "New uploads will show here."}</p>
        {total ? <a className="mo-more" href={"#/merchants/" + list[0].v.m.id}>Review now{I.next}</a> : null}
      </div>
      <span className="mo-blocks" aria-hidden="true">{["", "", "", "a", "", "", "b", "a", "", "c", "a", "a", "a", "a", "b", "a"].map((x, i) => <i key={i} className={x ? "is-" + x : ""} />)}</span>
    </section>
  );
}

const OWNERS = ["Merchant", "Compliance", "Operations", "Engineering", "Finance", "Product"];
function Owners({ active }) {
  const open = active.flatMap((v) => v.open);
  const parts = OWNERS.map((o, i) => ({ o, i, n: open.filter((s) => (s.waiting === "merchant" ? "Merchant" : s.waiting) === o).length })).filter((p) => p.n);
  return (
    <section className="mo-card">
      <header><h2>Who has the work</h2><p>Open steps by owner</p></header>
      <p className="mo-big">{open.length}</p>
      <span className="mo-split">{parts.map((p) => <i key={p.o} className={"mo-o--" + p.i} style={{ flexGrow: p.n }} />)}</span>
      <ul className="mo-keys">{parts.map((p) => <li key={p.o}><i className={"mo-o--" + p.i} />{p.o === "Merchant" ? "Merchants" : p.o}<b>{p.n}</b></li>)}</ul>
    </section>
  );
}

function Health({ active }) {
  const parts = [["track", "On track"], ["risk", "At risk"], ["delayed", "Delayed"]].map(([k, label]) => ({ k, label, n: active.filter((v) => v.status === k).length }));
  const total = active.length || 1;
  const LEN = Math.PI * 80;                   // half circle, radius 80
  let from = 0;
  const arcs = parts.filter((p) => p.n).map((p) => {
    const len = (p.n / total) * LEN, a = { ...p, len, from };
    from += len;
    return a;
  });
  return (
    <section className="mo-card mo-health">
      <header><h2>On track</h2><p>Everyone onboarding</p></header>
      <div className="mo-gauge">
        <svg viewBox="0 0 200 106" aria-hidden="true">
          <defs>
            {[["track", "#0092FF"], ["risk", "#EDA100"], ["delayed", "#E8543A"]].map(([k, c]) => (
              <pattern key={k} id={"hatch-" + k} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill={c} /><rect width="1.6" height="6" fill="#fff" opacity=".26" /></pattern>
            ))}
          </defs>
          {arcs.length ? null : <path d="M20 100a80 80 0 0 1 160 0" stroke="#EEF1F5" strokeWidth="34" fill="none" />}
          {arcs.map((a, i) => <path key={a.k} d="M20 100a80 80 0 0 1 160 0" stroke={"url(#hatch-" + a.k + ")"} strokeWidth="34" fill="none" strokeDasharray={Math.max(1, a.len - (i < arcs.length - 1 ? 3 : 0)) + " 600"} strokeDashoffset={-a.from} />)}
        </svg>
        <p><b>{Math.round((parts[0].n / total) * 100) + "%"}</b>{parts[0].n + " of " + active.length}</p>
      </div>
      <ul className="mo-inline">{parts.map((p) => <li key={p.k}><i className={"mo-s--" + p.k} />{p.label}<b>{p.n}</b></li>)}</ul>
    </section>
  );
}

function Attention({ active, onNudge, go }) {
  const list = active.filter((v) => v.status === "delayed" || v.status === "risk")
    .sort((a, b) => (a.status === b.status ? b.main.elapsed - b.main.days - (a.main.elapsed - a.main.days) : a.status === "delayed" ? -1 : 1));
  return (
    <section className="mo-card mo-attn">
      <header><h2>Needs attention</h2><p>Late, or close to it</p></header>
      {list.length ? (
        <ul>
          {list.slice(0, 4).map((v) => {
            const s = v.main;
            return (
              <li key={v.m.id}>
                <Avatar name={v.m.name} />
                <div>
                  <p><a href={"#/merchants/" + v.m.id}>{v.m.name}</a><span>{s.elapsed + "/" + s.days + " days"}</span></p>
                  <Meter s={s} />
                  <small title={s.name}>{lateText(s) + ", " + s.name}</small>
                </div>
                {s.waiting !== "merchant" ? <button type="button" className="mo-round" title="Review" aria-label={"Review " + v.m.name} onClick={() => go("merchants/" + v.m.id)}>{I.next}</button>
                  : nudgedToday(v) ? <span className="mo-round is-done" title="Nudged today">{I.check}</span>
                    : <button type="button" className="mo-round" title="Nudge" aria-label={"Nudge " + v.m.name} onClick={() => onNudge(v.m.id)}>{I.bell}</button>}
              </li>
            );
          })}
        </ul>
      ) : <Empty icon={I.check} title="Everyone is on track">Merchants who fall behind show here.</Empty>}
    </section>
  );
}

export default function Overview({ settings, views, go, onNudge }) {
  const [picked, setPicked] = useState(null);
  const active = views.filter((v) => v.status !== "live");
  const rows = settings.steps.map((s) => ({
    ...s,
    here: active.flatMap((v) => v.open.filter((o) => o.id === s.id).map((o) => ({ v, s: o, part: partOf(o) })))
      .sort((a, b) => b.s.elapsed / b.s.days - a.s.elapsed / a.s.days)
  }));
  const row = rows.find((r) => r.id === picked) || rows.reduce((a, b) => (b.here.length > a.here.length ? b : a), rows[0]);

  const worst = (status) => active.filter((v) => v.status === status).sort((a, b) => b.main.elapsed - b.main.days - (a.main.elapsed - a.main.days));
  const delayed = worst("delayed"), risk = worst("risk"), qwid = active.filter((v) => v.onQwid);
  const teams = [...new Set(qwid.flatMap((v) => v.open.filter((s) => s.waiting !== "merchant").map((s) => s.waiting)))];
  const stats = [
    { show: "delayed", label: "Delayed", n: delayed.length, note: delayed.length ? delayed[0].m.name + ", " + lateText(delayed[0].main) : "No one is late" },
    { show: "risk", label: "At risk", n: risk.length, note: risk.length ? risk[0].m.name + ", " + lateText(risk[0].main) : "No one is close to late" },
    { show: "qwid", label: "Waiting on Qwid", n: qwid.length, note: teams.length ? teams.join(", ") : "Nothing for us to do" }
  ];

  return (
    <>
      <Head title="Overview" sub={plural(active.length, "merchant") + " onboarding, " + (views.length - active.length) + " live"}>
        <Btn icon={I.plus} onClick={() => go("new")}>New onboarding</Btn>
      </Head>
      <div className="mo">
        <div className="mo-main">
          <section className="mo-card mo-hero">
            <div className="mo-hero-chart">
              <header>
                <a href="#/merchants?show=active"><b>{active.length}</b><span>In onboarding</span></a>
                <h2>Where merchants are</h2>
              </header>
              <Chart rows={rows} row={row} onPick={setPicked} />
            </div>
            <ul className="mo-stats">
              {stats.map((s) => <li key={s.show}><a href={"#/merchants?show=" + s.show}><span>{s.label}</span><b>{s.n}</b><small className={"is-" + s.show}>{s.note}</small></a></li>)}
            </ul>
          </section>
          <div className="mo-row2"><Done active={active} /><ToReview active={active} /></div>
          <div className="mo-row3"><Owners active={active} /><Health active={active} /><Attention active={active} onNudge={onNudge} go={go} /></div>
        </div>
        <div className="mo-side">
          <StepCard row={row} go={go} onNudge={onNudge} />
          <GoLives active={active} />
        </div>
      </div>
    </>
  );
}
