/* ---------- New onboarding: the merchant, then their steps ---------- */

import { useRef, useState } from "react";
import { COUNTRY_OPTIONS, PLAN_OPTIONS, USE_CASES, fmtDate, look, newMerchant, plural } from "./data";
import { Btn, DocNames, Field, Head, I, Select, Stepper, daysUnit } from "./ui";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function NewOnboarding({ settings, onCreate, go }) {
  const [form, setForm] = useState({ name: "", contact: "", email: "", country: "", useCase: "", plan: "" });
  const [mode, setMode] = useState("standard");
  const [own, setOwn] = useState({});              // step id → { off, days, docs }
  const [openId, setOpenId] = useState(null);
  const [tried, setTried] = useState(false);
  const page = useRef(null);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v && v.target ? v.target.value : v }));
  const change = (id, part) => setOwn((o) => ({ ...o, [id]: { ...o[id], ...part } }));

  const errors = {
    name: !form.name.trim() && "Enter the business name",
    contact: !form.contact.trim() && "Enter who you’re working with",
    email: !EMAIL.test(form.email.trim()) && (form.email.trim() ? "Check this email address" : "Enter their email"),
    country: !form.country && "Choose a country",
    useCase: !form.useCase && "Choose a use case"
  };
  const err = (k) => (tried && errors[k]) || null;
  const custom = mode === "custom" ? own : null;
  const filled = { ...form, custom };
  const preview = look(settings, newMerchant(filled, settings, []));

  function submit() {
    setTried(true);
    const bad = Object.keys(errors).find((k) => errors[k]);
    if (bad) { requestAnimationFrame(() => page.current.querySelector("#new_" + bad).focus()); return; }
    onCreate(filled);
  }

  return (
    <div ref={page}>
      <Head title="New onboarding" sub="Set up a merchant, then share their link. Their first step opens as soon as you create it." />
      <div className="ma-new">
        <section className="ma-card">
          <h2><span className="ma-num">1</span>Merchant details</h2>
          <div className="ma-form">
            <Field wide label="Business name" htmlFor="new_name" error={err("name")}><input id="new_name" className="ma-input" type="text" autoComplete="off" value={form.name} onChange={set("name")} /></Field>
            <Field label="Contact" htmlFor="new_contact" error={err("contact")}><input id="new_contact" className="ma-input" type="text" autoComplete="off" placeholder="Full name" value={form.contact} onChange={set("contact")} /></Field>
            <Field label="Email" htmlFor="new_email" error={err("email")}><input id="new_email" className="ma-input" type="email" autoComplete="off" placeholder="name@company.com" value={form.email} onChange={set("email")} /></Field>
            <Field label="Country" htmlFor="new_country" error={err("country")}><Select id="new_country" search label="Country" placeholder="Select a country" options={COUNTRY_OPTIONS} value={form.country} onChange={set("country")} /></Field>
            <Field label="Use case" htmlFor="new_useCase" error={err("useCase")}><Select id="new_useCase" label="Use case" placeholder="Select a use case" options={USE_CASES.map((u) => ({ value: u, label: u }))} value={form.useCase} onChange={set("useCase")} /></Field>
            <Field wide label="Plan" htmlFor="new_plan" hint={form.plan ? "“Choose a plan” will already be marked as done." : "Pick one if it’s already agreed."}>
              <Select id="new_plan" label="Plan" options={[{ value: "", label: "Let the merchant choose" }, ...PLAN_OPTIONS]} value={form.plan} onChange={set("plan")} />
            </Field>
          </div>
        </section>

        <section className="ma-card">
          <h2><span className="ma-num">2</span>Onboarding steps</h2>
          <div className="ma-modes" role="radiogroup" aria-label="Onboarding steps">
            {[["standard", "Standard steps", "The normal steps every merchant sees."], ["custom", "Customise steps", "Change the steps for this merchant only."]].map(([v, t, d]) => (
              <label key={v}>
                <input type="radio" name="mode" checked={mode === v} onChange={() => setMode(v)} />
                <span className="ma-radio" />
                <span><b>{t}</b><small>{d}</small></span>
              </label>
            ))}
          </div>

          <ul className={"ma-pick" + (mode === "custom" ? " is-custom" : "")}>
            {settings.steps.map((s, i) => {
              const c = (custom && custom[s.id]) || {};
              const live = s.id === "live";
              const days = c.days || s.days;
              const docs = c.docs || [];
              const open = mode === "custom" && openId === s.id && !c.off;
              const total = s.docs.length + docs.length;
              const text = <><b>{s.name}</b><small>{s.team + ", " + days + " " + daysUnit(days) + (total ? ", " + plural(total, "document") : "")}</small></>;
              if (mode === "standard") return <li key={s.id}><div className="ma-pick-row"><span className="ma-pick-n">{i + 1}</span><span className="ma-pick-text">{text}</span></div></li>;
              return (
                <li key={s.id} className={(c.off ? "is-off" : "") + (open ? " is-open" : "")}>
                  <div className="ma-pick-row">
                    <label className="ma-check" title={live ? "Go live is always included" : undefined}>
                      <input type="checkbox" checked={!c.off} disabled={live} aria-label={"Include " + s.name} onChange={(e) => change(s.id, { off: !e.target.checked })} />
                      <span>{I.check}</span>
                    </label>
                    <button type="button" className="ma-pick-text" disabled={!!c.off} aria-expanded={open} onClick={() => setOpenId(open ? null : s.id)}>
                      {text}
                      {c.off ? <em>Not included</em> : I.chev}
                    </button>
                  </div>
                  {open ? (
                    <div className="ma-pick-edit">
                      <Field label="Target days" htmlFor={"days_" + s.id}><Stepper id={"days_" + s.id} label="target days" value={days} unit={daysUnit} onChange={(n) => change(s.id, { days: n })} /></Field>
                      <Field label="Extra documents" htmlFor={"docs_" + s.id} hint={docs.length ? null : "Only this merchant will be asked for these."}>
                        <DocNames id={"docs_" + s.id} docs={docs} fixed={s.docs} onChange={(d) => change(s.id, { docs: d })} />
                      </Field>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="ma-bar-end">
        <p>{I.calendar}<span>Estimated go-live <b>{fmtDate(preview.goLive)}</b></span></p>
        <Btn kind="ghost" onClick={() => go("merchants")}>Cancel</Btn>
        <Btn onClick={submit}>Create onboarding</Btn>
      </div>
    </div>
  );
}
