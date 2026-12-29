/* ---------- Overview: where every merchant is, and who needs a push ---------- */

import { useState } from "react";
import { daysBetween, fmtDate, inDaysLabel, plural } from "./data";
import { Avatar, Btn, Empty, Head, I } from "./ui";

const PARTS = [
  { key: "merchant", label: "Waiting on merchant" },
  { key: "qwid", label: "Waiting on Qwid" },
  { key: "late", label: "Past target days" }
];
const ROOM = 84;   // how much of the track the tallest bar fills, in %; the rest is for its number

const partOf = (s) => (s.tone === "delayed" ? "late" : s.waiting === "merchant" ? "merchant" : "qwid");
const nudgedToday = (v) => !!v.m.nudged && daysBetween(v.m.nudged, Date.now()) === 0;

function Action({ v, s, go, onNudge }) {
  if (s.waiting !== "merchant") return <Btn kind="ghost" small onClick={() => go("merchants/" + v.m.id)}>Review</Btn>;
  if (nudgedToday(v)) return <span className="ma-nudged">{I.check}Nudged</span>;
  return <Btn kind="ghost" small onClick={() => onNudge(v.m.id)}>Nudge</Btn>;
}

// Days used, with a notch at the target so lateness is easy to see
function Meter({ s }) {
  const full = Math.max(s.days, s.elapsed);
  return (
    <span className={"ma-use ma-use--" + s.tone}>
      <i style={{ width: Math.max(3, (Math.min(s.elapsed, s.days) / full) * 100) + "%" }} />
      {s.elapsed > s.days ? <i className="is-over" style={{ width: ((s.elapsed - s.days) / full) * 100 + "%" }} /> : null}
    </span>
  );
}

/* One bar per step, split by who is holding it up. Point at a bar for names; pick it to act on them. */
function Board({ settings, active, go, onNudge }) {
  const [part, setPart] = useState(null);
  const [picked, setPicked] = useState(null);

  const rows = settings.steps.map((s) => ({
    ...s,
    here: active.flatMap((v) => v.open.filter((o) => o.id === s.id).map((o) => ({ v, s: o, part: partOf(o) })))
      .sort((a, b) => b.s.elapsed / b.s.days - a.s.elapsed / a.s.days)
  }));
  const all = rows.flatMap((r) => r.here);
  const fits = (h) => !part || h.part === part;
  const most = Math.max(3, ...rows.map((r) => r.here.length));
  const busiest = (test) => rows.reduce((a, b) => (b.here.filter(test).length > a.here.filter(test).length ? b : a), rows[0]);
  const chosen = rows.find((r) => r.id === picked) || busiest(() => true);
  const row = !part || chosen.here.some(fits) ? chosen : busiest(fits);   // a filter only moves you when your step has nothing to show
  const list = row.here.filter(fits);

  return (
    <section className="ma-card ma-board">
      <header className="ma-board-top">
        <h2>Where merchants are</h2>
        <div className="ma-keys" role="group" aria-label="Show only">
          {PARTS.map((p) => (
            <button type="button" key={p.key} aria-pressed={part === p.key} className={"ma-key" + (part === p.key ? " is-on" : "")} onClick={() => setPart(part === p.key ? null : p.key)}>
              <i className={"ma-seg--" + p.key} />{p.label}<b>{all.filter((h) => h.part === p.key).length}</b>
            </button>
          ))}
        </div>
      </header>

      <div className="ma-board-main">
        <ol className="ma-cols" style={{ "--n": rows.length }}>
          {rows.map((r, i) => {
            const shown = r.here.filter(fits);
            const size = (shown.length / most) * ROOM + "%";
            return (
              <li key={r.id} className={"ma-col" + (r === row ? " is-on" : "") + (shown.length ? "" : " is-empty")} style={{ "--size": size, "--i": i }}>
                <button type="button" aria-pressed={r === row} aria-label={r.name + ", " + plural(shown.length, "merchant") + (shown.length ? ": " + shown.map((h) => h.v.m.name).join(", ") : "")} onClick={() => setPicked(r.id)}>
                  <span className="ma-col-track">
                    <span className="ma-col-fill">
                      {PARTS.map((p) => {
                        const n = shown.filter((h) => h.part === p.key).length;
                        return n ? <i key={p.key} className={"ma-seg--" + p.key} style={{ flexGrow: n }} /> : null;
                      })}
                    </span>
                    <b>{shown.length}</b>
                    {shown.length ? (
                      <span className="ma-pop-tip" aria-hidden="true">
                        {shown.slice(0, 5).map((h) => <span key={h.v.m.id}><i className={"ma-seg--" + h.part} />{h.v.m.name}<em>{plural(h.s.elapsed, "day")}</em></span>)}
                        {shown.length > 5 ? <span>{"and " + (shown.length - 5) + " more"}</span> : null}
                      </span>
                    ) : null}
                  </span>
                  <span className="ma-col-name">{r.name}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="ma-here" key={row.id + (part || "")} aria-live="polite">
          <header>
            <h3>{row.name}</h3>
            <p>{row.team + " signs off, target " + plural(row.days, "day")}</p>
          </header>
          {list.length ? (
            <ul>
              {list.map((h) => (
                <li key={h.v.m.id}>
                  <div>
                    <a href={"#/merchants/" + h.v.m.id}>{h.v.m.name}</a>
                    <small className={h.part === "late" ? "is-late" : ""}>{h.s.elapsed + " of " + h.s.days + " days"}</small>
                  </div>
                  <Action v={h.v} s={h.s} go={go} onNudge={onNudge} />
                  <Meter s={h.s} />
                </li>
              ))}
            </ul>
          ) : <p className="ma-here-none">No one is on this step right now.</p>}
        </div>
      </div>
    </section>
  );
}

function Attention({ active, go, onNudge }) {
  const list = active.filter((v) => v.status === "delayed" || v.status === "risk")
    .sort((a, b) => (a.status === b.status ? b.main.elapsed - b.main.days - (a.main.elapsed - a.main.days) : a.status === "delayed" ? -1 : 1));
  return (
    <section className="ma-card">
      <header className="ma-card-top"><h2>Needs attention</h2>{list.length ? <span className="ma-count">{list.length}</span> : null}</header>
      {list.length ? (
        <ul className="ma-attn">
          {list.map((v) => {
            const s = v.main;
            const late = s.elapsed - s.days;
            return (
              <li key={v.m.id}>
                <Avatar name={v.m.name} />
                <div className="ma-attn-who">
                  <a href={"#/merchants/" + v.m.id}>{v.m.name}</a>
                  <p>{s.name}</p>
                </div>
                <div className="ma-attn-days">
                  <p><b className={late > 0 ? "is-late" : "is-risk"}>{late > 0 ? plural(late, "day") + " late" : late === 0 ? "Due today" : plural(-late, "day") + " left"}</b><span>{s.elapsed + " of " + s.days}</span></p>
                  <Meter s={s} />
                </div>
                <Action v={v} s={s} go={go} onNudge={onNudge} />
              </li>
            );
          })}
        </ul>
      ) : <Empty icon={I.check} title="Everyone is on track">Merchants who fall behind show here.</Empty>}
    </section>
  );
}

function GoLives({ active }) {
  const next = active.slice().sort((a, b) => a.goLive - b.goLive).slice(0, 4);
  return (
    <section className="ma-card">
      <header className="ma-card-top"><h2>Next go-lives</h2></header>
      {next.length ? (
        <ul className="ma-lives">
          {next.map((v) => {
            const d = new Date(v.goLive);
            return (
              <li key={v.m.id}>
                <a href={"#/merchants/" + v.m.id}>
                  <span className="ma-date" aria-hidden="true"><i>{d.toLocaleDateString("en-GB", { month: "short" })}</i><b>{d.getDate()}</b></span>
                  <span className="ma-lives-who">
                    <b>{v.m.name}</b>
                    <small><span className="su-visually-hidden">{fmtDate(v.goLive) + ", "}</span>{inDaysLabel(Math.max(0, daysBetween(Date.now(), v.goLive))) + (v.goLiveNote === "Confirmed" ? ", confirmed" : "")}</small>
                  </span>
                  <span className="ma-pips">
                    <span aria-hidden="true">{v.steps.map((s) => <i key={s.id} className={s.done ? "is-done" : s.open ? "is-open" : ""} />)}</span>
                    <small>{v.doneCount + " of " + v.steps.length + " steps"}</small>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      ) : <Empty icon={I.rocket} title="No one is onboarding yet">Start with New onboarding.</Empty>}
    </section>
  );
}

export default function Overview({ settings, views, go, onNudge }) {
  const active = views.filter((v) => v.status !== "live");
  const stats = [
    { show: "active", label: "In onboarding", icon: I.merchants, test: () => true },
    { show: "delayed", label: "Delayed", icon: I.alert, test: (v) => v.status === "delayed" },
    { show: "risk", label: "At risk", icon: I.clock, test: (v) => v.status === "risk" },
    { show: "qwid", label: "Waiting on Qwid", icon: I.sign, test: (v) => v.onQwid }
  ];
  return (
    <>
      <Head title="Overview" sub={plural(active.length, "merchant") + " onboarding, " + (views.length - active.length) + " live"}>
        <Btn icon={I.plus} onClick={() => go("new")}>New onboarding</Btn>
      </Head>
      <div className="ma-stats">
        {stats.map((s) => (
          <a key={s.show} className={"ma-stat ma-stat--" + s.show} href={"#/merchants?show=" + s.show}>
            <span className="ma-stat-ic">{s.icon}</span>
            <b>{active.filter(s.test).length}</b>
            <span>{s.label}{I.next}</span>
          </a>
        ))}
      </div>
      <Board settings={settings} active={active} go={go} onNudge={onNudge} />
      <div className="ma-two">
        <Attention active={active} go={go} onNudge={onNudge} />
        <GoLives active={active} />
      </div>
    </>
  );
}
