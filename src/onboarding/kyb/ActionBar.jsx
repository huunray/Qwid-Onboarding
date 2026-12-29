import { ICON_BACK, ICON_CLOCK } from "./icons";

/* The docked action bar under each onboarding step: Back on the left, then a
   quiet "Finish later" next to the step's own Continue button. */
export default function ActionBar({ onBack, onLater, children }) {
  return (
    <nav className="actions actions--docked">
      <div className="actions-inner">
        {onBack ? (
          <>
            <button type="button" className="btn-back" data-nav="back" onClick={onBack}>
              {ICON_BACK}
              {" "}
              Back
            </button>
            {" "}
          </>
        ) : null}
        <span className="actions-right">
          <button type="button" className="btn-later" onClick={onLater}>
            {ICON_CLOCK}
            <span>Finish later</span>
          </button>
          {children}
        </span>
      </div>
    </nav>
  );
}
