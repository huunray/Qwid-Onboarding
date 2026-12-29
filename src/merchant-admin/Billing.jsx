/* ---------- Settings: billing ----------
   Options on the left; on the right, what they do, before anything is saved. */

import { useState } from "react";
import { billing, fmtDate, plural } from "./data";
import { Avatar, Btn, Field, Head, I, Stepper, monthsUnit } from "./ui";

const RULES = [
  { value: "agreement", icon: I.sign, title: "Commercial agreement signed", text: "Counts from the day the agreement is approved, even if they aren’t live yet." },
  { value: "live", icon: I.rocket, title: "Go-live date", text: "Counts from the day the merchant can take real payments." }
];

function Timeline({ v, b }) {
  const first = Math.min(b.signed || v.goLive, v.goLive, b.base);
  const last = Math.max(v.goLive, b.date);
  const x = (t) => 5 + ((t - first) / Math.max(1, last - first)) * 90;
  const edge = (p) => (p < 22 ? " is-left" : p > 78 ? " is-right" : "");
  const mark = (t, label, cls) => <span className={"ma-tl-mark " + cls + edge(x(t))} style={{ left: x(t) + "%" }}><i /><span><b>{label}</b>{fmtDate(t)}</span></span>;
  // Keep the grace label clear of the go-live dot when it falls inside the bar.
  const from = x(b.base), width = x(b.date) - from, dot = x(v.goLive);
  const inside = dot > from + 1 && dot < from + width - 1;
  const span = !inside ? [from, from + width] : dot - from > from + width - dot ? [from, dot] : [dot, from + width];
  const at = width ? (((span[0] + span[1]) / 2 - from) / width) * 100 : 50;
  return (
    <div className="ma-result">
      <p className="ma-result-who">{"Example: " + v.m.name}</p>
      <p className="ma-result-big"><small>First bill</small>{fmtDate(b.date)}</p>
      <div className="ma-tl" aria-hidden="true">
        <span className="ma-tl-line" />
        <span className="ma-tl-grace" style={{ left: x(b.base) + "%", width: x(b.date) - x(b.base) + "%" }}>{span[1] - span[0] > 24 ? <em style={{ left: at + "%" }}>{plural(b.grace, "month")}</em> : null}</span>
        {b.signed ? mark(b.signed, "Agreement signed", "is-low" + (b.from === "agreement" ? " is-base" : "")) : null}
        {mark(v.goLive, "Go-live", "is-high" + (b.from === "live" ? " is-base" : ""))}
        {b.grace ? mark(b.date, "First bill", "is-low is-bill") : null}
      </div>
    </div>
  );
}

export default function Billing({ settings, views, onSave }) {
  const saved = settings.billing;
  const [rule, setRule] = useState(saved);
  const [pick, setPick] = useState(null);
  const dirty = rule.from !== saved.from || rule.grace !== saved.grace;
  const rows = views.map((v) => ({ v, b: billing(v, rule), was: billing(v, saved).date }));
  const moved = rows.filter((r) => r.b.date !== r.was).length;
  const shown = rows.find((r) => r.v.m.id === pick) || rows.find((r) => r.v.status !== "live") || rows[0];

  return (
    <>
      <Head title="Billing" sub="When a merchant’s first bill is due. The go-live date is recorded when Go live is signed off, then sent to Lago." />
      <div className="ma-bill">
        <section className="ma-card ma-bill-form">
          <h2>First bill counts from</h2>
          <div className="ma-rules" role="radiogroup" aria-label="First bill counts from">
            {RULES.map((r) => (
              <label key={r.value}>
                <input type="radio" name="from" checked={rule.from === r.value} onChange={() => setRule({ ...rule, from: r.value })} />
                <span className="ma-rules-ic">{r.icon}</span>
                <span><b>{r.title}</b><small>{r.text}</small></span>
                <span className="ma-radio" />
              </label>
            ))}
          </div>
          <Field label="Grace period" htmlFor="graceAll" hint="The time before the first bill. You can set a custom one on a merchant’s page.">
            <Stepper id="graceAll" label="grace period in months" min={0} max={24} value={rule.grace} unit={monthsUnit} onChange={(grace) => setRule({ ...rule, grace })} />
          </Field>
          <footer>
            <p aria-live="polite">{dirty ? (moved ? "Changes " + plural(moved, "bill date") : "No bill dates change") : "Saved"}</p>
            {dirty ? <Btn kind="ghost" onClick={() => setRule(saved)}>Undo</Btn> : null}
            <Btn disabled={!dirty} onClick={() => onSave(rule)}>Save</Btn>
          </footer>
        </section>

        <section className="ma-card ma-bill-out">
          {shown ? <Timeline v={shown.v} b={shown.b} /> : null}
          <h2>First bill dates</h2>
          <ul className="ma-bill-list">
            {rows.map(({ v, b, was }) => (
              <li key={v.m.id}>
                <button type="button" aria-pressed={shown.v === v} className={shown.v === v ? "is-on" : ""} onClick={() => setPick(v.m.id)}>
                  <Avatar name={v.m.name} />
                  <span className="ma-bill-name"><b>{v.m.name}</b>{b.custom ? <small>{"Custom grace, " + plural(b.grace, "month")}</small> : null}</span>
                  {b.date !== was ? <s>{fmtDate(was)}</s> : null}
                  <span className={"ma-bill-date" + (b.date !== was ? " is-new" : "")}>{fmtDate(b.date)}<small>{b.note}</small></span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
