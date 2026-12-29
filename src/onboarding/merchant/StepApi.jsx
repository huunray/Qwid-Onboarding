/* ---------- Step 7: Integrate API (progress from the sandbox) ---------- */

import { ACTIVITY, MILESTONES, SANDBOX, TESTS_AT, TEST_CASES, estimates, openedAt, shortDay, stepOf } from "./data";
import { Chip, I } from "./parts";

const RING = 2 * Math.PI * 34;

function CopyRow({ label, value, shown, onCopy }) {
  return (
    <div className="mc-cred">
      <span>{label}</span>
      <code>{shown || value}</code>
      <button type="button" className="icon-btn" title="Copy" aria-label={"Copy " + label.toLowerCase()} onClick={() => onCopy(value, label)}>{I.copy}</button>
    </div>
  );
}

export default function StepApi({ state, status, onCopy }) {
  const { passed, tests } = state.api;
  const total = MILESTONES.length;
  const done = passed === total;
  const pct = Math.round((passed / total) * 100);

  return (
    <div className="mc-api">
      <section className="mc-api-top">
        <span className="mc-ring" role="progressbar" aria-label="Integration progress" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" /><circle cx="40" cy="40" r="34" style={{ strokeDasharray: RING, strokeDashoffset: RING * (1 - passed / total) }} /></svg>
          <b>{pct + "%"}</b>
        </span>
        <div className="mc-api-now">
          <p>{done ? "All milestones reached" : "Next milestone"}</p>
          <h2>{done ? "Your integration is complete" : MILESTONES[passed].name}</h2>
          <p>{passed + " of " + total + " milestones reached"}</p>
        </div>
        <dl>
          <div><dt>Started</dt><dd>{shortDay(openedAt(state, 7))}</dd></div>
          <div><dt>{status === "approved" ? "Finished" : "Expected by"}</dt><dd>{shortDay(estimates(state).end[7])}</dd></div>
          <div><dt>Usually takes</dt><dd>{stepOf(7).days + " days"}</dd></div>
        </dl>
      </section>

      <section className="mc-card mc-api-miles">
        <h2>Milestones</h2>
        <ol className="mc-miles">
          {MILESTONES.map((m, i) => {
            const ok = i < passed;
            const now = i === passed;
            return (
              <li key={m.name} className={ok ? "is-done" : now ? "is-now" : ""}>
                <span className="mc-mile-dot">{ok ? I.check : i + 1}</span>
                <span className="mc-mile-body">
                  <span className="mc-mile-name">{m.name}<span className="su-visually-hidden">{ok ? ", reached" : ", not reached yet"}</span></span>
                  <span className="mc-mile-sub">{m.text}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="mc-api-side">
        <section className="mc-card">
          <header><h2>Your sandbox</h2><Chip tone={passed > 1 ? "approved" : "uploaded"}>{passed > 1 ? "Connected" : "Ready"}</Chip></header>
          <CopyRow label="Address" value={SANDBOX.url} onCopy={onCopy} />
          <CopyRow label="Test key" value={SANDBOX.key} shown={SANDBOX.key.slice(0, 10) + "••••••••" + SANDBOX.key.slice(-4)} onCopy={onCopy} />
          <CopyRow label="Webhook" value={SANDBOX.webhook} onCopy={onCopy} />
        </section>

        <section className="mc-card">
          <header><h2>Test cases</h2><b className="mc-count">{tests + " of " + TEST_CASES.length + " passed"}</b></header>
          <ul className="mc-tests">
            {TEST_CASES.map((t, i) => {
              const ok = i < tests;
              const running = !ok && i === tests && passed === TESTS_AT && tests > 0;
              return (
                <li key={t.name} className={ok ? "is-passed" : ""}>
                  <span className="mc-test-dot">{ok ? I.check : running ? <span className="spinner" /> : null}</span>
                  <span><b>{t.name}</b><small>{t.expect}</small></span>
                  <em>{ok ? "Passed" : running ? "Running" : "Not run"}</em>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="mc-card">
          <header><h2>Latest activity</h2></header>
          <ul className="mc-log">
            {ACTIVITY.slice(0, passed).reverse().slice(0, 4).map((a) => <li key={a.call}><code>{a.call}</code><span>{a.result}</span></li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}
