/* ---------- Step 4: Choose a plan ---------- */

import { PLANS, estimates, getPlan, sentAt, suggestedPlan } from "./data";
import { I, WaitTrack } from "./parts";

const price = (p) => (p.annual ? "$" + p.annual.toLocaleString("en-US") : "Custom");

function Price({ p }) {
  return <span className="mc-plan-price"><b>{price(p)}</b>{p.annual ? <small>a month</small> : null}</span>;
}

function Details({ p }) {
  return (
    <span className="mc-plan-more">
      {p.bullets.map((b) => <span key={b}>{I.check}{b}</span>)}
      <span className="mc-plan-terms">{"Setup fee: " + p.fee + (p.annual ? ". Billed annually." : "")}</span>
    </span>
  );
}

export default function StepPlan({ state, status, onPick, onChange }) {
  const suggested = suggestedPlan(state.form);

  if (status !== "action") {
    const p = getPlan(state.plan.id);
    return (
      <>
        <div className="mc-chosen">
          <div className="mc-chosen-top">
            <div>
              <h2>{p.name}</h2>
              <p>{p.fit}</p>
            </div>
            <Price p={p} />
          </div>
          <Details p={p} />
          {status === "review" ? <button type="button" className="btn-upload" onClick={onChange}>{I.replace}Change plan</button> : null}
        </div>
        {status === "review" ? (
          <WaitTrack who={"Qwid Operations will reach out to you about " + p.name} days={3} began="Chosen" from={sentAt(state, 4)} by={estimates(state).end[4]} />
        ) : null}
      </>
    );
  }

  return (
    <div className="mc-plans" role="radiogroup" aria-label="Plans">
      {PLANS.map((p) => (
        <label className="mc-plan" key={p.id}>
          <input type="radio" name="plan" id={"plan_" + p.id} checked={state.plan.id === p.id} onChange={() => onPick(p.id)} />
          <span className="mc-plan-row">
            <span className="mc-plan-radio" aria-hidden="true">{I.check}</span>
            <span className="mc-plan-text">
              <span className="mc-plan-name">{p.name}{suggested === p.id ? <span className="mc-plan-badge">Fits your volume</span> : null}</span>
              <span className="mc-plan-fit">{p.fit}</span>
            </span>
            <Price p={p} />
          </span>
          {state.plan.id === p.id ? <Details p={p} /> : null}
        </label>
      ))}
    </div>
  );
}
