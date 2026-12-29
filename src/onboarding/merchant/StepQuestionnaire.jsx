/* ---------- Step 2: Business questionnaire (one page, three sections) ---------- */

import { useState } from "react";
import { ICON_SELECT_CHEV } from "../kyb/icons";
import { SECTIONS, isAnswered } from "./data";
import { SetupFlag } from "../../shared/flags";
import { COUNTRY_OPTIONS, I, MultiSelect, countryNames } from "./parts";

function Radios({ f, value, onChange }) {
  return f.options.map((o) => (
    <label className="pill" key={o}>
      <input type="radio" name={f.key} id={"mq_" + f.key + "_" + f.options.indexOf(o)} checked={value === o} onChange={() => onChange(o)} />
      <span>{o}</span>
    </label>
  ));
}

function Field({ f, form, invalid, onSet }) {
  const [info, setInfo] = useState(false);
  const value = form[f.key];
  const set = (v) => onSet(f.key, v);
  const cls = "mc-q mc-q--" + f.type + (invalid ? " is-missing" : "");
  const error = invalid ? <span className="mc-error">{f.type === "text" ? "Please fill this in" : "Please choose an answer"}</span> : null;

  if (f.type === "select") {
    return (
      <div className={cls} id={"q_" + f.key}>
        <div className="field">
          <label className="field-label" htmlFor={"mq_" + f.key}>{f.label}</label>
          <span className="select-wrap">
            <select className={"input" + (invalid ? " is-invalid" : "")} id={"mq_" + f.key} value={value || ""} onChange={(e) => set(e.target.value)}>
              <option value="" disabled>Select</option>
              {f.options.map((o) => <option key={o}>{o}</option>)}
            </select>
            {ICON_SELECT_CHEV}
          </span>
        </div>
        {error}
      </div>
    );
  }
  if (f.type === "text") {
    return (
      <div className={cls} id={"q_" + f.key}>
        <div className="field">
          <label className="field-label" htmlFor={"mq_" + f.key}>{f.label}{f.optional ? " (optional)" : ""}</label>
          <input className={"input" + (invalid ? " is-invalid" : "")} id={"mq_" + f.key} type="text" placeholder={f.placeholder} value={value || ""} onChange={(e) => set(e.target.value)} />
        </div>
        {error}
      </div>
    );
  }
  if (f.type === "multi" || f.type === "countries") {
    return (
      <div className={cls} id={"q_" + f.key}>
        <MultiSelect
          id={"mq_" + f.key} label={f.label} placeholder={f.placeholder} invalid={invalid}
          search={f.type === "countries"}
          options={f.type === "countries" ? COUNTRY_OPTIONS : f.options.map((o) => ({ value: o, label: o }))}
          value={value || []} onChange={set}
        />
        {error}
      </div>
    );
  }
  // pills and yes / no
  return (
    <fieldset className={cls} id={"q_" + f.key}>
      <legend className="su-visually-hidden">{f.label}</legend>
      <div className="mc-q-row">
        <div className="mc-q-label">
          <span aria-hidden="true">{f.label}</span>
          {f.info ? (
            <button type="button" className={"mc-info" + (info ? " is-on" : "")} aria-expanded={info} aria-controls={"info_" + f.key} aria-label="What does this mean?" title="What does this mean?" onClick={() => setInfo(!info)}>{I.info}</button>
          ) : null}
        </div>
        <div className="pill-group"><Radios f={f} value={value} onChange={set} /></div>
      </div>
      {f.info ? <p className="mc-info-text" id={"info_" + f.key} hidden={!info}>{f.info}</p> : null}
      {error}
    </fieldset>
  );
}

const SECTION_ICONS = { Business: I.building, "Transaction profile": I.chart, Compliance: I.shield };

function Answer({ f, value }) {
  if (f.type === "countries") {
    return <span className="mc-vals">{value.map((c) => <span key={c}><SetupFlag code={c} />{countryNames([c])}</span>)}</span>;
  }
  if (f.type === "multi") return <span className="mc-vals">{value.map((v) => <span key={v}>{v}</span>)}</span>;
  return value;
}

function Answers({ form }) {
  return (
    <div className="mc-answers">
      {SECTIONS.map((s) => (
        <section key={s.title}>
          <h2><span>{SECTION_ICONS[s.title]}</span>{s.title}</h2>
          <dl>
            {s.fields.filter((f) => isAnswered(f, form) && (!f.when || f.when(form))).map((f) => (
              <div key={f.key} className={"is-" + f.type}>
                <dt>{f.label}</dt>
                <dd><Answer f={f} value={form[f.key]} /></dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <p className="mc-attested">{I.check}You confirmed this information is accurate and that the business complies with the laws that apply to it.</p>
    </div>
  );
}

export default function StepQuestionnaire({ state, status, missing, onSet }) {
  const { form } = state;
  if (status !== "action") return <Answers form={form} />;

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      {SECTIONS.map((s) => (
        <section className="mc-section" key={s.title}>
          <h2 className="mc-h2">{s.title}</h2>
          <div className="mc-qs">
            {s.fields.filter((f) => !f.when || f.when(form)).map((f) => (
              <Field key={f.key} f={f} form={form} invalid={missing.includes(f.key)} onSet={onSet} />
            ))}
          </div>
        </section>
      ))}
      <div id="q_confirmed" className={missing.includes("confirmed") ? "is-missing" : ""}>
        <label className="panel mc-confirm">
          <input type="checkbox" id="mq_confirmed" checked={!!form.confirmed} onChange={(e) => onSet("confirmed", e.target.checked)} />
          <span className="panel-box" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M4.5 10.3 8.2 14 15.5 6.3" /></svg></span>
          <span className="panel-consent">
            I confirm this information is accurate, and that the business complies with the anti-money laundering and counter-terrorist financing laws that apply to it.
          </span>
        </label>
        {missing.includes("confirmed") ? <span className="mc-error">Please confirm before you submit</span> : null}
      </div>
    </form>
  );
}
