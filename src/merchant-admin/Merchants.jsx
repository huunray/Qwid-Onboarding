/* ---------- Merchants: every merchant in one table ---------- */

import { useState } from "react";
import { TEAMS, billing, countryName, fmtDate, planName } from "./data";
import { Avatar, Btn, Empty, Flag, Head, I, Select, StatusChip } from "./ui";

const SHOWS = [
  { value: "all", label: "All statuses", test: () => true },
  { value: "active", label: "In onboarding", test: (v) => v.status !== "live" },
  { value: "delayed", label: "Delayed", test: (v) => v.status === "delayed" },
  { value: "risk", label: "At risk", test: (v) => v.status === "risk" },
  { value: "track", label: "On track", test: (v) => v.status === "track" },
  { value: "qwid", label: "Waiting on Qwid", test: (v) => v.onQwid },
  { value: "live", label: "Live", test: (v) => v.status === "live" }
];
// what each column sorts by; until one is chosen, the most urgent merchants come first
const SORTS = {
  name: (v) => v.m.name.toLowerCase(),
  step: (v) => (v.main ? v.main.n : 99),
  progress: (v) => v.doneCount / v.steps.length,
  status: (v) => ORDER[v.status],
  live: (v) => v.goLive,
  bill: (v, rule) => billing(v, rule).date
};
const ORDER = { delayed: 0, risk: 1, track: 2, live: 3 };

export default function Merchants({ settings, views, filter, go, onNudge }) {
  const [q, setQ] = useState("");
  const [team, setTeam] = useState("");
  const [show, setShow] = useState(SHOWS.some((s) => s.value === filter) ? filter : "all");

  const [sort, setSort] = useState(null);            // { key, down }

  const words = q.trim().toLowerCase();
  const pool = views.filter((v) =>
    (!words || [v.m.name, v.m.contact, v.m.email, countryName(v.m.country)].some((t) => t.toLowerCase().includes(words)))
    && (!team || v.open.some((s) => s.team === team)));
  const rows = pool.filter(SHOWS.find((s) => s.value === show).test).sort((a, b) => {
    if (sort) {
      const x = SORTS[sort.key](a, settings.billing), y = SORTS[sort.key](b, settings.billing);
      if (x !== y) return (x < y ? -1 : 1) * (sort.down ? -1 : 1);
    }
    return ORDER[a.status] - ORDER[b.status] || a.goLive - b.goLive;
  });
  // up, then down, then back to most urgent first
  const turn = (key) => setSort(!sort || sort.key !== key ? { key, down: false } : sort.down ? null : { key, down: true });
  const th = (key, label) => (
    <th key={key} aria-sort={sort && sort.key === key ? (sort.down ? "descending" : "ascending") : undefined}>
      <button type="button" className={sort && sort.key === key ? "is-on" + (sort.down ? " is-down" : "") : ""} onClick={() => turn(key)}>{label}{I.chev}</button>
    </th>
  );
  const clear = () => { setQ(""); setTeam(""); setShow("all"); };

  return (
    <>
      <Head title="Merchants" sub="Select a merchant to sign off steps, review documents or send a nudge.">
        <Btn icon={I.plus} onClick={() => go("new")}>New onboarding</Btn>
      </Head>

      <section className="ma-table-card">
        <div className="ma-filters">
          <label className="ma-search">{I.search}<input type="search" placeholder="Search merchants" aria-label="Search merchants" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <Select small label="Status" value={show} options={SHOWS.map((s) => ({ value: s.value, label: s.label, count: pool.filter(s.test).length }))} onChange={setShow} />
          <Select small label="Team" value={team} options={[{ value: "", label: "All teams" }, ...TEAMS.map((t) => ({ value: t, label: t }))]} onChange={setTeam} />
        </div>

        {rows.length ? (
          <div className="ma-table-wrap">
            <table className="ma-table">
              <thead><tr>{th("name", "Merchant")}{th("step", "Current step")}{th("progress", "Progress")}<th>Waiting on</th>{th("status", "Status")}{th("live", "Go-live")}{th("bill", "First bill")}<th aria-label="Actions" /></tr></thead>
              <tbody>
                {rows.map((v) => {
                  const bill = billing(v, settings.billing);
                  const s = v.main;
                  return (
                    <tr key={v.m.id} onClick={(e) => { if (!e.target.closest("a, button")) go("merchants/" + v.m.id); }}>
                      <td>
                        <span className="ma-who">
                          <Avatar name={v.m.name} />
                          <span><a href={"#/merchants/" + v.m.id}>{v.m.name}</a><small><Flag code={v.m.country} />{countryName(v.m.country) + (v.m.plan ? ", " + planName(v.m.plan) : "")}</small></span>
                        </span>
                      </td>
                      <td data-l="Current step">
                        {s ? (
                          <span className="ma-now">
                            <b>{s.name}{v.open.length > 1 ? <em title={v.open.slice(1).map((o) => o.name).join(", ")}>{"+" + (v.open.length - 1)}</em> : null}</b>
                            <small className={s.tone === "delayed" ? "is-late" : s.tone === "risk" ? "is-risk" : ""}>{s.elapsed + " of " + s.days + " days"}</small>
                          </span>
                        ) : <span className="ma-soft">All steps done</span>}
                      </td>
                      <td className="ma-prog" data-l="Progress">
                        <span><i style={{ width: (v.doneCount / v.steps.length) * 100 + "%" }} /></span>{v.doneCount + " of " + v.steps.length}
                      </td>
                      <td data-l="Waiting on">{s ? (s.waiting === "merchant" ? "Merchant" : <span className="ma-onqwid">{s.waiting}</span>) : <span className="ma-soft">No one</span>}</td>
                      <td data-l="Status"><StatusChip status={v.status} /></td>
                      <td className="ma-when" data-l="Go-live">{fmtDate(v.goLive)}<small>{v.goLiveNote}</small></td>
                      <td className="ma-when" data-l="First bill">{fmtDate(bill.date)}<small>{bill.note}</small></td>
                      <td className="ma-go"><span>{s && s.waiting === "merchant" ? <button type="button" className="db-icon-btn" title="Nudge" aria-label={"Nudge " + v.m.name} onClick={() => onNudge(v.m.id)}>{I.bell}</button> : null}{I.next}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty icon={I.search} title="No merchants found"><button type="button" className="ma-link" onClick={clear}>Clear search and filters</button></Empty>
        )}
      </section>
    </>
  );
}
