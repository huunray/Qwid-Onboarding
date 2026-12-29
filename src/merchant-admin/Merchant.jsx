/* ---------- One merchant: their link, dates, steps and activity ---------- */

import { useState } from "react";
import Viewer from "../onboarding/merchant/Viewer";
import { SECTIONS, isAnswered, parseDay } from "../onboarding/merchant/data";
import { agreementPdf, feePdf, ndaPdf, placeholderPdf } from "../onboarding/merchant/samplePdf";
import { MILESTONES, billing, countryName, fmtDate, daysBetween, iso, merchantLink, planName, plural, previewUrl } from "./data";
import { Avatar, Btn, Chip, Empty, Field, Flag, I, Modal, Segments, StatusChip, Stepper, monthsUnit } from "./ui";

const FILE = /\.(pdf|jpe?g|png|docx?)$/i;

function Share({ v, isNew, onUpdate, toast }) {
  const { m } = v;
  const url = merchantLink(m);
  const [copied, setCopied] = useState(false);
  function copy() {
    const done = () => { setCopied(true); setTimeout(() => setCopied(false), 2000); toast("Link copied."); };
    // older way, for browsers or addresses where the clipboard API is blocked
    const byHand = () => {
      const t = document.createElement("textarea");
      t.value = url; t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      t.remove();
      if (ok) done(); else toast("Couldn’t copy. Select the link and copy it.");
    };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, byHand); else byHand();
  }
  function email() {
    onUpdate(m.id, { invited: Date.now() }, "Invite sent to " + m.email);
    toast("Invite sent to " + m.email + ".");
  }
  return (
    <section className={"ma-share" + (isNew ? " is-new" : "")}>
      <h2>{isNew ? "Onboarding created. Now share the link" : "Share with merchant"}</h2>
      <p>{m.contact + " uses this link to start and continue onboarding."}</p>
      <div className="ma-share-row">
        {I.link}
        <input type="text" readOnly aria-label="Onboarding link" value={url.replace(/^https?:\/\//, "")} onFocus={(e) => e.target.select()} />
        <Btn kind="ghost" small icon={copied ? I.check : I.copy} onClick={copy}>{copied ? "Copied" : "Copy link"}</Btn>
      </div>
      <p className="ma-share-foot">
        <button type="button" className="ma-link" onClick={email}>{I.mail}{m.invited ? "Send invite again" : "Email invite"}</button>
        <a className="ma-link" href={previewUrl(m)} target="_blank" rel="noreferrer">{I.open}Open as merchant</a>
        <span>{m.invited ? "Invite sent " + fmtDate(m.invited) : "Invite not sent yet"}</span>
      </p>
    </section>
  );
}

function DatesModal({ v, settings, onClose, onUpdate, toast }) {
  const { m } = v;
  const [date, setDate] = useState(m.goLive ? iso(new Date(m.goLive)) : "");
  const [own, setOwn] = useState(m.grace != null);
  const [grace, setGrace] = useState(m.grace == null ? settings.billing.grace : m.grace);
  const live = v.status === "live";
  function save() {
    const goLive = date ? parseDay(date).getTime() : null;
    onUpdate(m.id, { goLive, grace: own ? grace : null }, "Dates and billing updated");
    toast("Dates and billing saved.");
    onClose();
  }
  return (
    <Modal title="Dates and billing" sub={m.name} onClose={onClose} actions={<><Btn kind="ghost" onClick={onClose}>Cancel</Btn><Btn onClick={save}>Save</Btn></>}>
      {live ? null : (
        <Field label="Confirmed go-live date" htmlFor="goLive" hint={"Leave empty to use the estimate, " + fmtDate(v.end.live) + "."}>
          <input id="goLive" className="ma-input" type="date" min={iso(new Date())} value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
      )}
      <Field label="Grace period" htmlFor="grace" hint={own ? "Only for this merchant." : "Set for everyone in Billing."}>
        <Segments label="Grace period" value={own ? "own" : "std"} options={[{ value: "std", label: "Standard, " + plural(settings.billing.grace, "month") }, { value: "own", label: "Custom" }]} onChange={(x) => setOwn(x === "own")} />
        {own ? <Stepper id="grace" label="grace period in months" min={0} max={24} value={grace} unit={monthsUnit} onChange={setGrace} /> : null}
      </Field>
    </Modal>
  );
}

function Dates({ v, settings, onEdit }) {
  const bill = billing(v, settings.billing);
  return (
    <section className="ma-card ma-dates">
      <header><h2>Dates and billing</h2><Btn kind="ghost" small icon={I.edit} onClick={onEdit}>Edit</Btn></header>
      <dl>
        <div><dt>Go-live</dt><dd>{fmtDate(v.goLive)}<small>{v.goLiveNote}</small></dd></div>
        <div><dt>First bill</dt><dd>{fmtDate(bill.date)}<small>{bill.note}</small></dd></div>
        <div><dt>Grace period</dt><dd>{plural(bill.grace, "month")}<small>{bill.custom ? "Custom" : bill.from === "agreement" ? "From agreement" : "From go-live"}</small></dd></div>
      </dl>
    </section>
  );
}

/* ---------- What each step shows ---------- */
function Docs({ v, s, onUpdate, onView, toast }) {
  const { m } = v;
  const setDoc = (names, state, log) => onUpdate(m.id, (x) => {
    const mine = { ...x.docs[s.id] };
    names.forEach((n) => { mine[n] = state; });
    return { docs: { ...x.docs, [s.id]: mine } };
  }, log);
  const waiting = s.docs.filter((d) => d.state === "review");
  const order = { review: 0, rejected: 1, missing: 2, approved: 3 };
  // Approved files fold away while others still need someone.
  const [all, setAll] = useState(false);
  const fold = s.approved > 3 && s.approved < s.docs.length;
  const sorted = s.docs.slice().sort((a, b) => order[a.state] - order[b.state]);
  const list = fold && !all ? sorted.filter((d) => d.state !== "approved") : sorted;
  const CHIP = { approved: ["track", "Approved"], rejected: ["delayed", "Rejected"], missing: ["none", "Not uploaded"], review: ["wait", "To review"] };
  return (
    <div className="ma-sub">
      <header>
        <h3>Documents</h3>
        <span>{s.approved + " of " + s.docs.length + " approved"}</span>
        {waiting.length > 1 ? <button type="button" className="ma-link" onClick={() => { setDoc(waiting.map((d) => d.name), "approved", "Approved " + waiting.length + " documents"); toast(waiting.length + " documents approved."); }}>{"Approve all " + waiting.length}</button> : null}
      </header>
      <span className="ma-meter"><i style={{ width: (s.approved / s.docs.length) * 100 + "%" }} /></span>
      <ul className="ma-doclist">
        {list.map((d) => (
          <li key={d.name}>
            <span className="ma-doc-name">{d.name}{d.extra ? <small>Extra</small> : null}</span>
            {d.state === "review" ? null : <Chip tone={CHIP[d.state][0]}>{CHIP[d.state][1]}</Chip>}
            {d.state === "missing" ? null : <button type="button" className="db-icon-btn" title="View" aria-label={"View " + d.name} onClick={() => onView(d)}>{I.eye}</button>}
            {d.state === "review" ? (
              <>
                <Btn kind="ghost" small onClick={() => { setDoc([d.name], "rejected", "Rejected " + d.name); toast("Rejected. " + m.contact.split(" ")[0] + " will be asked for a new file."); }}>Reject</Btn>
                <Btn kind="tint" small onClick={() => setDoc([d.name], "approved", "Approved " + d.name)}>Approve</Btn>
              </>
            ) : d.state !== "missing" && !s.done ? <button type="button" className="ma-link" onClick={() => setDoc([d.name], "review", "Reopened " + d.name)}>Undo</button> : null}
          </li>
        ))}
      </ul>
      {fold ? <button type="button" className={"ma-more" + (all ? " is-open" : "")} aria-expanded={all} onClick={() => setAll(!all)}>{(all ? "Hide " : "Show ") + s.approved + " approved"}{I.chev}</button> : null}
    </div>
  );
}

function Answers({ answers }) {
  return (
    <div className="ma-sub">
      {SECTIONS.map((sec) => (
        <div className="ma-answers" key={sec.title}>
          <h3>{sec.title}</h3>
          <dl>
            {sec.fields.filter((f) => isAnswered(f, answers) && (!f.when || f.when(answers))).map((f) => {
              const a = answers[f.key];
              return (
                <div key={f.key}><dt>{f.label}</dt><dd>{f.type === "countries" ? a.map((c) => <span className="ma-flagged" key={c}><Flag code={c} />{countryName(c)}</span>) : Array.isArray(a) ? a.join(", ") : a}</dd></div>
              );
            })}
          </dl>
        </div>
      ))}
    </div>
  );
}

function Attachment({ v, s, onUpdate, onView, toast }) {
  const a = s.attachment;
  const [type, setType] = useState(a.type);
  const [link, setLink] = useState(a.type === "link" ? a.value : "");
  const own = !!(v.m.attachments && v.m.attachments[s.id]);
  const put = (value) => { onUpdate(v.m.id, (x) => ({ attachments: { ...x.attachments, [s.id]: value } }), "Changed the attachment on " + s.name); toast("Attachment saved."); };
  return (
    <div className="ma-sub">
      <header><h3>Attachment</h3><span>{own ? "Only for this merchant" : "From the step settings"}</span></header>
      <div className="ma-attach">
        <Segments label="Attachment type" value={type} options={[{ value: "file", label: "File" }, { value: "link", label: "Signing link" }]} onChange={setType} />
        {type === "file" ? (
          <div className="ma-attach-row">
            <span className="ma-doc-name">{I.file}{a.type === "file" && a.value ? a.value : "No file yet"}</span>
            {a.type === "file" && a.value && !own && s.id === "nda" ? <button type="button" className="ma-link" onClick={() => onView({ name: "Mutual NDA", source: true })}>View</button> : null}
            <label className="ma-btn ma-btn--ghost ma-btn--sm">{a.type === "file" && a.value ? "Replace file" : "Choose file"}
              <input type="file" className="su-visually-hidden" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onChange={(e) => { const f = e.target.files[0]; if (f && FILE.test(f.name)) put({ type: "file", value: f.name }); else if (f) toast("Please choose a PDF, Word document or image."); e.target.value = ""; }} />
            </label>
          </div>
        ) : (
          <div className="ma-attach-row">
            <input className="ma-input" type="url" aria-label="Signing link" placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} />
            <Btn kind="ghost" disabled={!/^https?:\/\/\S+\.\S+/.test(link.trim())} onClick={() => put({ type: "link", value: link.trim() })}>Save</Btn>
          </div>
        )}
      </div>
    </div>
  );
}

function Api({ v, s, onUpdate }) {
  const n = v.m.api;
  return (
    <div className="ma-sub">
      <header><h3>Integration progress</h3><span>{Math.round((n / MILESTONES.length) * 100) + "%"}</span></header>
      <span className="ma-meter"><i style={{ width: (n / MILESTONES.length) * 100 + "%" }} /></span>
      <ul className="ma-ticks">
        {MILESTONES.map((x, i) => (
          <li key={x.name}>
            <label className="ma-check">
              <input type="checkbox" checked={i < n} disabled={!!s.done} onChange={() => onUpdate(v.m.id, { api: i < n ? i : i + 1 }, (i < n ? "Unticked " : "Reached ") + x.name)} />
              <span>{I.check}</span>{x.name}
            </label>
          </li>
        ))}
      </ul>
      <p className="ma-hint">Updated from sandbox activity. You can also tick these by hand.</p>
    </div>
  );
}

function Detail({ v, s, onUpdate, onNudge, onView, toast }) {
  const { m } = v;
  const [sure, setSure] = useState(false);
  const left = s.docs.length - s.approved;
  function signOff() {
    setSure(false);
    onUpdate(m.id, (x) => ({ done: { ...x.done, [s.id]: Date.now() } }), "Signed off " + s.name);
    toast(s.id === "live" ? m.name + " is live." : s.name + " signed off.");
  }
  function reopen() {
    onUpdate(m.id, (x) => { const done = { ...x.done }; delete done[s.id]; return { done }; }, "Reopened " + s.name);
    toast(s.name + " reopened.");
  }
  const blockers = s.after.map((id) => v.steps.find((x) => x.id === id)).filter((x) => x && !x.done);
  const holding = blockers.length ? blockers : v.steps.filter((x) => x.open);

  return (
    <section className="ma-card ma-detail" aria-label={s.name}>
      <header className="ma-detail-head">
        <div>
          <h2>{s.name}{s.done ? <Chip tone="track">Done</Chip> : s.open ? <Chip tone={s.tone}>{s.tone === "delayed" ? plural(s.elapsed - s.days, "day") + " late" : s.tone === "risk" ? "At risk" : "Open"}</Chip> : <Chip tone="none">Upcoming</Chip>}</h2>
          <p>{s.sees}</p>
        </div>
        {s.open || s.done ? (
          <div className="ma-detail-act">
            {s.done ? <Btn kind="ghost" small onClick={reopen}>Reopen</Btn> : (
              <>
                {s.waiting === "merchant" ? <Btn kind="ghost" small onClick={() => onNudge(m.id)}>Nudge</Btn> : null}
                <Btn small icon={I.check} onClick={() => (left ? setSure(true) : signOff())}>Sign off</Btn>
              </>
            )}
          </div>
        ) : null}
      </header>

      <dl className="ma-facts">
        <div><dt>{s.done ? "Signed off" : s.open ? "Time so far" : "Target"}</dt><dd>{s.done ? fmtDate(s.done) : s.open ? s.elapsed + " of " + s.days + " days" : plural(s.days, "day")}</dd></div>
        <div><dt>Waiting on</dt><dd>{s.done ? "No one" : !s.open ? "Earlier steps" : s.waiting === "merchant" ? m.contact : "Qwid " + s.waiting}</dd></div>
        <div><dt>Signs off</dt><dd>{s.team}</dd></div>
      </dl>

      {!s.done && !s.open ? <p className="ma-locked">{I.lock}{"Opens when " + holding.map((x) => x.name).join(" and ") + (holding.length > 1 ? " are" : " is") + " signed off."}</p> : null}

      {s.id === "demo" && m.demo.time ? <p className="ma-line">{I.calendar}<span><b>{fmtDate(parseDay(m.demo.date)) + ", " + m.demo.time}</b>Video call, 30 minutes</span></p> : null}
      {s.id === "demo" && !m.demo.time ? <p className="ma-line">{I.calendar}<span><b>No time picked yet</b>{m.contact + " books it from the link."}</span></p> : null}
      {s.id === "plan" ? <p className="ma-line">{I.billing}<span><b>{m.plan ? planName(m.plan) : "No plan chosen yet"}</b>{m.plan ? "Chosen for this merchant" : m.contact + " picks Launch, Growth, Scale or Enterprise."}</span></p> : null}
      {s.id === "questionnaire" ? (m.answers ? <Answers answers={m.answers} /> : s.open ? <p className="ma-line">{I.file}<span><b>No answers yet</b>They show here once submitted.</span></p> : null) : null}
      {s.id === "live" && !s.done && s.open ? <p className="ma-line">{I.rocket}<span><b>Everything else is done</b>Signing off records today as the go-live date for billing.</span></p> : null}
      {s.id === "nda" && s.done ? <p className="ma-line">{I.sign}<span><b>Signed NDA</b>{"Signed by " + m.contact}</span><Btn kind="ghost" small icon={I.eye} onClick={() => onView({ name: "Signed mutual NDA", nda: true })}>View</Btn></p> : null}
      {s.attachment && !s.done ? <Attachment key={s.id} v={v} s={s} onUpdate={onUpdate} onView={onView} toast={toast} /> : null}
      {s.docs.length ? <Docs v={v} s={s} onUpdate={onUpdate} onView={onView} toast={toast} /> : null}
      {s.id === "api" && (s.open || s.done) ? <Api v={v} s={s} onUpdate={onUpdate} /> : null}

      {sure ? (
        <Modal title={"Sign off " + s.name + "?"} onClose={() => setSure(false)} actions={<><Btn kind="ghost" data-first="" onClick={() => setSure(false)}>Cancel</Btn><Btn onClick={signOff}>Sign off anyway</Btn></>}>
          <p className="ma-modal-text">{plural(left, "document") + (left === 1 ? " is" : " are") + " not approved yet. Signing off marks this step as done for " + m.name + "."}</p>
        </Modal>
      ) : null}
    </section>
  );
}

/* ---------- Activity ---------- */
// what a line is about, so it can have its own icon and a short title
const KINDS = [
  [/^Signed off (.+)/, "check", "ok", (x) => [x[1], "Signed off"]],
  [/^Approved (.+)/, "check", "ok", (x) => [x[1], "Approved"]],
  [/^Rejected (.+)/, "close", "bad", (x) => [x[1], "Rejected, new file requested"]],
  [/^Reopened (.+)/, "reset", "", (x) => [x[1], "Reopened"]],
  [/^Nudge from (\w+): ([\s\S]+)/, "bell", "blue", (x) => ["Nudge from " + x[1], x[2]]],
  [/^Invite sent to (.+)/, "mail", "blue", (x) => ["Invite sent", x[1]]],
  [/^Onboarding created( and invite sent)?/, "merchants", "blue", (x) => ["Onboarding created", x[1] ? "Invite sent" : null]],
  [/^Reached (.+)/, "check", "ok", (x) => [x[1], "Integration milestone reached"]],
  [/^Unticked (.+)/, "reset", "", (x) => [x[1], "Integration milestone unticked"]],
  [/^Changed the attachment on (.+)/, "file", "", (x) => [x[1], "Attachment changed"]],
  [/^Dates and billing/, "calendar", "", () => ["Dates and billing", "Updated"]]
];
function readLog(text) {
  for (const [test, icon, tone, make] of KINDS) {
    const x = text.match(test);
    if (x) { const [title, note] = make(x); return { icon, tone, title, note }; }
  }
  return { icon: "edit", tone: "", title: text, note: null };
}

function Activity({ log }) {
  const groups = [];
  log.forEach((l) => {
    const ago = daysBetween(l.at, Date.now());
    const label = ago === 0 ? "Today" : ago === 1 ? "Yesterday" : new Date(l.at).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    const last = groups[groups.length - 1];
    const row = { ...readLog(l.text), when: ago < 2 ? new Date(l.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : new Date(l.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) };
    if (last && last.label === label) last.rows.push(row); else groups.push({ label, rows: [row] });
  });
  return (
    <section className="ma-card ma-log">
      {groups.map((g) => (
        <div className="ma-log-group" key={g.label}>
          <h3>{g.label}</h3>
          <ol>
            {g.rows.map((l, i) => (
              <li key={i}>
                <span className={"ma-log-ic" + (l.tone ? " is-" + l.tone : "")}>{I[l.icon]}</span>
                <div><b>{l.title}</b>{l.note ? <p>{l.note}</p> : null}</div>
                <time>{l.when}</time>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </section>
  );
}

export default function Merchant({ v, settings, isNew, onUpdate, onNudge, toast }) {
  const [picked, setPicked] = useState(null);
  const [tab, setTab] = useState("steps");
  const [dates, setDates] = useState(false);
  const [viewing, setViewing] = useState(null);

  if (!v) return <section className="ma-card"><Empty icon={I.merchants} title="We couldn’t find this merchant"><a className="ma-link" href="#/merchants">Back to merchants</a></Empty></section>;
  const { m } = v;
  const s = v.steps.find((x) => x.id === picked) || v.main || v.steps[v.steps.length - 1];

  function view(d) {
    const who = { name: m.name, contact: m.contact };
    const plan = m.plan || "growth";
    const blob = d.source ? ndaPdf(false, who) : d.nda ? ndaPdf(true, who)
      : d.name === "Signed commercial agreement" ? agreementPdf(plan, true, who)
      : d.name === "Setup fee receipt" ? feePdf(plan, true, who) : placeholderPdf(d.name, who);
    const tone = d.source ? ["uploaded", "To sign"] : d.nda || d.state === "approved" ? ["approved", "Approved"] : d.state === "rejected" ? ["review", "Rejected"] : ["review", "To review"];
    setViewing({ title: d.name, blob, file: d.name + ".pdf", tone: tone[0], status: tone[1] });
  }

  return (
    <>
      <header className="ma-head ma-head--who">
        <Avatar name={m.name} big />
        <div>
          <h1 className="db-greet">{m.name}<StatusChip status={v.status} /></h1>
          <ul className="ma-meta">
            <li>{m.contact}</li><li>{m.email}</li><li><Flag code={m.country} />{countryName(m.country)}</li><li>{m.useCase}</li>{m.plan ? <li>{planName(m.plan) + " plan"}</li> : null}
          </ul>
        </div>
      </header>

      <div className="ma-top2">
        <Share v={v} isNew={isNew} onUpdate={onUpdate} toast={toast} />
        <Dates v={v} settings={settings} onEdit={() => setDates(true)} />
      </div>

      <div className="ma-tabs" role="tablist">
        {[["steps", "Steps", v.doneCount + " of " + v.steps.length + " done"], ["activity", "Activity", m.log.length]].map(([k, t, n]) => (
          <button type="button" role="tab" key={k} aria-selected={tab === k} className={tab === k ? "is-on" : ""} onClick={() => setTab(k)}>{t}<span>{n}</span></button>
        ))}
      </div>

      {tab === "steps" ? (
        <div className="ma-work">
          <ol className="ma-rail">
            {v.steps.map((x) => (
              <li key={x.id} className={"is-" + x.tone + (x === s ? " is-on" : "")}>
                <button type="button" aria-current={x === s ? "step" : undefined} onClick={() => setPicked(x.id)}>
                  <span className="ma-rail-dot">{x.done ? I.check : x.open ? x.n : I.lock}</span>
                  <span className="ma-rail-text"><b>{x.name}</b><small>{x.done ? "Signed off " + fmtDate(x.done) : x.open ? x.elapsed + " of " + x.days + " days, " + (x.waiting === "merchant" ? "waiting on merchant" : "with " + x.waiting) : "Upcoming"}</small></span>
                  {x.open && x.toReview ? <span className="ma-rail-n" title={plural(x.toReview, "document") + " to review"}>{x.toReview}</span> : null}
                </button>
              </li>
            ))}
          </ol>
          <Detail key={s.id} v={v} s={s} onUpdate={onUpdate} onNudge={onNudge} onView={view} toast={toast} />
        </div>
      ) : (
        <Activity log={m.log} />
      )}

      {dates ? <DatesModal v={v} settings={settings} onClose={() => setDates(false)} onUpdate={onUpdate} toast={toast} /> : null}
      {viewing ? <div className="mc"><Viewer doc={viewing} onClose={() => setViewing(null)} /></div> : null}
    </>
  );
}
