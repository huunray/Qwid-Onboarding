/* ---------- Step 8: Go live ---------- */

import { COMPANY, LIVE_CHECKS, estimates, fmtDate, getPlan, sentAt, stepOf } from "./data";
import { I, WaitTrack } from "./parts";
import ShopScene from "./ShopScene";

const CHECK_TEXT = [
  "We go over your account, documents and integration once more.",
  "These let your system take real payments.",
  "Your billing dates are set from this day."
];

export default function StepLive({ state, status, running }) {
  const est = estimates(state);

  if (status === "approved") {
    return (
      <div className="mc-live">
        <section className="mc-live-hero">
          <div className="mc-live-copy">
            <p className="mc-live-tag"><i />Live</p>
            <h1>{COMPANY} is now live</h1>
            <p>You can take real payments from today. Welcome to Qwid.</p>
          </div>
          <ShopScene open name={COMPANY} />
        </section>
        <dl className="mc-live-facts">
          <div><span>{I.calendar}</span><dt>Go-live date</dt><dd>{fmtDate(state.done[8])}</dd></div>
          <div><span>{I.file}</span><dt>First bill</dt><dd>{fmtDate(est.firstBill)}</dd></div>
          <div><span>{I.building}</span><dt>Plan</dt><dd>{getPlan(state.plan.id).name}</dd></div>
        </dl>
        <ul className="mc-live-done">
          {LIVE_CHECKS.map((c) => <li key={c.done}>{I.check}{c.done}</li>)}
        </ul>
      </div>
    );
  }

  return (
    <>
      <div className="mc-prelive">
        <ShopScene name={COMPANY} />
        <ol className="mc-miles">
          {LIVE_CHECKS.map((c, i) => {
            const done = i < state.live;
            const now = i === state.live && (i === 0 || running);
            return (
              <li key={c.todo} className={done ? "is-done" : now ? "is-now" : ""}>
                <span className="mc-mile-dot">{done ? I.check : now ? <span className="spinner" /> : i + 1}</span>
                <span className="mc-mile-body">
                  <span className="mc-mile-name">{done ? c.done : now ? c.doing : c.todo}</span>
                  <span className="mc-mile-sub">{CHECK_TEXT[i]}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <WaitTrack who="Qwid is getting you ready to go live" days={stepOf(8).days} began="Started" from={sentAt(state, 8)} by={est.goLive} />
    </>
  );
}
