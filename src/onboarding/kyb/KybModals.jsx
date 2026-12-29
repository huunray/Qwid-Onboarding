/* The onboarding's pop-ups: remove a person, guided document capture, KYC status,
   application submitted, finish later, and change country. Each receives its
   useModal() handle plus the content it shows. */

import { KybFlag } from "../../shared/flags";
import { ICON_SELECT_CHEV, ICON_TL_CHECK } from "./icons";

const modalCls = (m) => "modal" + m.cls;

/* Delete confirmation (when removing a person) */
export function RemoveConfirmModal({ modal, name, onCancel, onConfirm }) {
  return (
    <div className={modalCls(modal)} id="removeConfirmModal" hidden={modal.hidden}>
      <div className="modal-veil" id="closeRemoveVeil" onClick={onCancel}></div>
      <div className="modal-card" style={{ maxWidth: "440px", textAlign: "center" }}>
        <div className="delete-warning-icon-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="delete-warning-icon">
            <path d="M3 6h18m-2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            <line x1="10" y1="11" x2="10" y2="17" />
            <line x1="14" y1="11" x2="14" y2="17" />
          </svg>
        </div>
        <h2 className="modal-title" style={{ marginTop: "14px", fontSize: "19px" }}>Remove Beneficiary?</h2>
        <p className="modal-text" style={{ fontSize: "13.5px", color: "#64748B", marginTop: "6px" }}>
          Are you sure you want to remove
          {" "}
          <strong id="deleteTargetPersonName" style={{ color: "#0F172A" }}>{name}</strong>
          ? This will remove them from the cap table and recalculate ownership compliance requirements.
        </p>
        <div className="field" style={{ marginTop: "16px", textAlign: "left" }}>
          <label className="field-label" htmlFor="deleteReasonSelect">Reason for removal</label>
          {" "}
          <span className="select-wrap">
            <select className="input" id="deleteReasonSelect" defaultValue="resigned">
              <option value="resigned">Resigned / No longer director or officer</option>
              <option value="shares_sold">Shares transferred or divested</option>
              <option value="error">Entered in error / Duplicate entry</option>
              <option value="other">Other compliance reason</option>
            </select>
            {" "}
            {ICON_SELECT_CHEV}
          </span>
        </div>
        <div style={{ display: "flex", gap: "10px", marginTop: "22px" }}>
          <button type="button" className="btn-back" id="btnCancelRemove" style={{ flex: "1", justifyContent: "center" }} onClick={onCancel}>Cancel</button>
          {" "}
          <button type="button" className="btn-danger-confirm" id="btnConfirmDeletePerson" style={{ flex: "1", justifyContent: "center" }} onClick={onConfirm}>
            Remove Person
          </button>
        </div>
      </div>
    </div>
  );
}

/* Guided document capture (SDK simulation) */
export function SdkModal({ modal, status, done, onClose, onComplete }) {
  return (
    <div className={modalCls(modal)} id="sdkModal" hidden={modal.hidden}>
      <div className="modal-veil" id="closeSdkVeil" onClick={onClose}></div>
      <div className="modal-card sdk-modal-card" style={{ maxWidth: "460px", textAlign: "center" }}>
        <h2 className="modal-title">Guided document capture</h2>
        <p className="modal-text" id="sdkModalDesc">Hold each document inside the frame. We’ll capture it automatically.</p>

        <div className={"sdk-viewport" + (done ? " is-done" : "")} id="sdkViewport">
          <span className="sdk-viewport-grid"></span>
          {" "}
          <span className="sdk-viewport-frame">
            <span className="sdk-visual-corner sdk-visual-corner--tl"></span>
            {" "}
            <span className="sdk-visual-corner sdk-visual-corner--tr"></span>
            {" "}
            <span className="sdk-visual-corner sdk-visual-corner--bl"></span>
            {" "}
            <span className="sdk-visual-corner sdk-visual-corner--br"></span>
            {" "}
            <span className="sdk-viewport-doc">
              <span className="sdk-visual-line sdk-visual-line--a"></span>
              {" "}
              <span className="sdk-visual-line sdk-visual-line--b"></span>
              {" "}
              <span className="sdk-visual-line sdk-visual-line--c"></span>
              {" "}
              <span className="sdk-visual-line sdk-visual-line--b"></span>
            </span>
            {" "}
            <span className="sdk-viewport-scan"></span>
          </span>
          {" "}
          <span className="sdk-viewport-status">
            <span className="sdk-viewport-dot"></span>
            {" "}
            <span id="sdkStatusText">{status}</span>
          </span>
        </div>
        {" "}
        <button type="button" className="btn-continue" id="btnCompleteSDK" style={{ width: "100%", justifyContent: "center" }} onClick={onComplete}>
          Complete verification
        </button>
      </div>
    </div>
  );
}

/* Verification status details */
export function KycStatusModal({ modal, info, onClose }) {
  return (
    <div className={modalCls(modal)} id="kycStatusModal" hidden={modal.hidden}>
      <div className="modal-veil" id="closeKycStatusVeil" onClick={onClose}></div>
      <div className="modal-card" style={{ maxWidth: "480px", textAlign: "left", position: "relative" }}>
        <button type="button" className="modal-close-icon" id="btnCloseKycStatusX" aria-label="Close" onClick={onClose}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
        {" "}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
          <span className={info.approved ? "chip chip--required" : "chip chip--type"} id="kycStatusBadge">{info.approved ? "Verified" : "In Progress"}</span>
          {" "}
          <span style={{ fontSize: "11px", fontWeight: "700", color: "#8492AC", textTransform: "uppercase" }}>Identity Verification</span>
        </div>
        <h2 className="modal-title" id="kycStatusPersonName" style={{ margin: "0 0 4px 0" }}>{info.name}</h2>
        <p className="modal-text" style={{ marginBottom: "18px" }} id="kycStatusSub">{info.sub}</p>

        <div className="modal-rows">
          <div className="modal-row">
            <span className="modal-row-label">Assigned Role</span>
            {" "}
            <span className="modal-row-value" id="kycStatusRole">{info.role}</span>
          </div>
          <div className="modal-row">
            <span className="modal-row-label">KYC Email</span>
            {" "}
            <span className="modal-row-value" id="kycStatusEmail">{info.email}</span>
          </div>
          <div className="modal-row">
            <span className="modal-row-label">Verification Rail</span>
            {" "}
            <span className="modal-row-value" id="kycStatusRail">{info.rail}</span>
          </div>
          <div className="modal-row">
            <span className="modal-row-label">Screening Status</span>
            {" "}
            <span className="modal-row-value" id="kycStatusCheckResult" style={{ color: "#12A97B", fontWeight: "700" }}>
              Passed (No PEP / Sanctions flags)
            </span>
          </div>
        </div>

        <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
          <button type="button" className="btn-continue" id="btnCloseKycStatusBtn" style={{ width: "100%", justifyContent: "center" }} onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}

/* Application submitted */
export function SubmissionSuccessModal({ modal, info, copied, doneRef, onCopy, onStartAgain, onDone }) {
  return (
    <div className={modalCls(modal)} id="submissionSuccessModal" hidden={modal.hidden}>
      <div className="modal-veil"></div>
      <div className="modal-card success-card" role="dialog" aria-modal="true" aria-labelledby="sent-title">
        <div className="success-hero">
          <span className="success-confetti" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
          {" "}
          <span className="modal-mark success-mark" aria-hidden="true">
            <span className="modal-halo"></span>
            {" "}
            <span className="success-mark-disc"></span>
            {" "}
            <svg viewBox="0 0 52 52">
              <circle className="mark-ring" cx="26" cy="26" r="23" />
              <path className="mark-check" d="M15.5 27 22.5 34 36.5 19" />
            </svg>
          </span>
        </div>

        <div className="success-body">
          <h2 className="modal-title" id="sent-title">Application submitted</h2>
          <p className="modal-text">
            We’ve received your KYB pack for
            {" "}
            <strong id="successBizName">{info.bizName}</strong>
            . Screening has started and we’ll email you when it’s done.
          </p>

          <div className="success-ref">
            <span className="success-ref-text">
              <span className="success-ref-label">Application reference</span>
              {" "}
              <span className="success-ref-value" id="successRefCode">{info.refCode}</span>
            </span>
            {" "}
            <button type="button" className={"success-ref-copy" + (copied ? " is-copied" : "")} id="btnCopyRefCode" aria-label="Copy application reference" onClick={onCopy}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="12" height="12" rx="2.5" />
                <path d="M5 15a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2" />
              </svg>
              {" "}
              <span id="btnCopyRefLabel">{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>

          <ol className="success-timeline">
            <li className="success-tl is-done">
              <span className="success-tl-dot">{ICON_TL_CHECK}</span>
              {" "}
              <span className="success-tl-text">
                <span className="success-tl-title">Application received</span>
                {" "}
                <span className="success-tl-sub">Just now</span>
              </span>
            </li>
            <li className="success-tl is-current">
              <span className="success-tl-dot"><span></span></span>
              {" "}
              <span className="success-tl-text">
                <span className="success-tl-title">Compliance screening</span>
                {" "}
                <span className="success-tl-sub"><span id="successTimeframe">{info.timeframe}</span> · <span id="successRailsName">{info.rails}</span></span>
              </span>
            </li>
            <li className="success-tl">
              <span className="success-tl-dot"><span></span></span>
              {" "}
              <span className="success-tl-text">
                <span className="success-tl-title">Account activated</span>
                {" "}
                <span className="success-tl-sub">Live credentials sent to your email</span>
              </span>
            </li>
          </ol>

          <div className="success-actions">
            <button type="button" className="btn-secondary" id="btnStartAgain" onClick={onStartAgain}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 1 0 3-6.7" />
                <path d="M3 4v5h5" />
              </svg>
              {" "}
              Start again
            </button>
            {" "}
            <button type="button" className="btn-continue modal-done" id="btnDoneApp" ref={doneRef} onClick={onDone}>Go to dashboard</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Finish Later (save & exit to dashboard) */
export function FinishLaterModal({ modal, stepName, items, goRef, onStay, onGo }) {
  const shown = items.slice(0, 4);
  return (
    <div className={modalCls(modal)} id="finishLaterModal" hidden={modal.hidden}>
      <div className="modal-veil" id="closeFinishLaterVeil" onClick={onStay}></div>
      <div className="modal-card later-card" role="dialog" aria-modal="true" aria-labelledby="later-title">
        <span className="later-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
            <path d="M17 21v-8H7v8" />
            <path d="M7 3v5h8" />
          </svg>
        </span>
        {" "}
        <h2 className="modal-title" id="later-title">Finish this later?</h2>
        <p className="modal-text">
          Your progress is saved. You can pick up at
          {" "}
          <strong id="laterStepName">{stepName}</strong>
          {" "}
          from your dashboard at any time.
        </p>

        <div className="later-pending" id="laterPending" hidden={items.length === 0}>
          <span className="later-pending-head">Still to do</span>
          {" "}
          <ul className="later-pending-list" id="laterPendingList">
            {shown.map((it, i) => (
              <li className="later-pending-item" key={i}><span className={"later-dot later-dot--" + it.tone}></span><span>{it.text}</span></li>
            ))}
            {items.length > shown.length ? <li className="later-pending-more">{"+" + (items.length - shown.length) + " more on your dashboard"}</li> : null}
          </ul>
        </div>

        <div className="later-actions">
          <button type="button" className="btn-secondary" id="btnLaterStay" onClick={onStay}>Keep going</button>
          {" "}
          <button type="button" className="btn-continue" id="btnLaterGo" ref={goRef} onClick={onGo}>Go to dashboard</button>
        </div>
      </div>
    </div>
  );
}

/* Change country? (step 1 is pre-selected from account setup) */
export function CountryChangeModal({ modal, change, accountCountry, keepRef, onChange, onKeep }) {
  const from = change && change.from;
  const to = change && change.to;
  return (
    <div className={modalCls(modal)} id="countryChangeModal" hidden={modal.hidden}>
      <div className="modal-veil" id="countryChangeVeil" onClick={onKeep}></div>
      <div className="modal-card later-card country-change-card" role="dialog" aria-modal="true" aria-labelledby="countryChangeTitle">
        <span className="country-change-flags" id="countryChangeFlags" aria-hidden="true">
          {change ? (
            <>
              <span className="cc-flag"><KybFlag code={from.code} /></span>
              <svg className="cc-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>
              <span className="cc-flag"><KybFlag code={to.code} /></span>
            </>
          ) : null}
        </span>
        {" "}
        <h2 className="modal-title" id="countryChangeTitle">Change country?</h2>
        <p className="modal-text" id="countryChangeText">
          {change ? (
            <>
              {accountCountry && from.code === accountCountry.code
                ? <>Your account details say your business is incorporated in <strong>{from.name}</strong>{". Change your country of operation to "}</>
                : <>You currently have <strong>{from.name}</strong>{" selected. Change your country of operation to "}</>}
              <strong>{to.name}</strong>? This changes the registry and identity checks we use.
            </>
          ) : null}
        </p>
        <div className="later-actions country-change-actions">
          <button type="button" className="btn-continue" id="btnChangeCountry" onClick={onChange}>{change ? "Change to " + to.name : "Change country"}</button>
          {" "}
          <button type="button" className="btn-secondary" id="btnKeepCountry" ref={keepRef} onClick={onKeep}>{change ? "Keep " + from.name : "Keep country"}</button>
        </div>
      </div>
    </div>
  );
}
