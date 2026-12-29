/* ---------- Step 3: Business Profile (Clean, Aligned, Read-Only) ---------- */

import ActionBar from "./ActionBar";
import { ICON_NEXT, ICON_SELECT_CHEV } from "./icons";

const READONLY = { background: "#F9FAFD" };
const SECTORS = [
  "Financial Technology & Payments",
  "Software & IT Services",
  "E-commerce & Retail",
  "Logistics & Supply Chain",
  "Professional & Legal Services",
  "Asset Management & Treasury"
];

// draft: the editable fields, refilled from the saved business each time this step opens
export default function StepProfile({ business, hidden, draft, onDraft, sector, onSector, onBack, onContinue, onLater }) {
  const b = business;
  const set = (k) => (e) => onDraft({ ...draft, [k]: e.target.value });

  return (
    <section className="content view" data-view="3" data-step-title="Business Profile" hidden={hidden}>
      <h1 className="headline">Confirm business profile</h1>
      <p className="subhead">Review verified corporate records retrieved from the official registrar.</p>

      <form className="form" onSubmit={(e) => e.preventDefault()}>
        <div className="field-grid">
          <p className="field">
            <label className="field-label" htmlFor="profLegalName">Registered legal name</label>
            {" "}
            <input className="input" id="profLegalName" type="text" value={b.legalName} readOnly style={READONLY} />
          </p>
          <p className="field">
            <label className="field-label" htmlFor="profRegNo">Company registration number</label>
            {" "}
            <input className="input" id="profRegNo" type="text" value={b.regNumber} readOnly style={READONLY} />
          </p>
          <p className="field">
            <label className="field-label" htmlFor="profBizType">Entity classification</label>
            {" "}
            <input className="input" id="profBizType" type="text" value={b.bizType} readOnly style={READONLY} />
          </p>
          <p className="field">
            <label className="field-label" htmlFor="profIncorpDate">Date of incorporation</label>
            {" "}
            <input className="input" id="profIncorpDate" type="text" value={b.incorpDate || "14 Oct 2018"} readOnly style={READONLY} />
          </p>
          <p className="field">
            <label className="field-label" htmlFor="profStatus">Operating status</label>
            {" "}
            <input className="input" id="profStatus" type="text" value="Active (Registry Verified)" readOnly style={{ background: "#F0FBF6", color: "#0F8558", fontWeight: "700" }} />
          </p>
          <p className="field">
            <label className="field-label" htmlFor="profSector">Industry sector</label>
            {" "}
            <span className="select-wrap">
              <select className="input" id="profSector" value={sector} onChange={(e) => onSector(e.target.value)}>
                {SECTORS.map((s) => <option key={s}>{s}</option>)}
              </select>
              {" "}
              {ICON_SELECT_CHEV}
            </span>
          </p>
          <p className="field" style={{ gridColumn: "1 / -1" }}>
            <label className="field-label" htmlFor="profAddress">Registered office address</label>
            {" "}
            <input className="input" id="profAddress" type="text" placeholder="Street, city, postcode" value={draft.address} onChange={set("address")} />
            {" "}
            <span className="helper">You may update this if operating from another premise — acceptable without penalty.</span>
          </p>
          <p className="field">
            <label className="field-label" htmlFor="profTradingName">Brand / trading name</label>
            {" "}
            <input className="input" id="profTradingName" type="text" placeholder="Northbridge" value={draft.tradingName} onChange={set("tradingName")} />
          </p>
          <p className="field">
            <label className="field-label" htmlFor="profWebsite">Company website</label>
            {" "}
            <input className="input" id="profWebsite" type="url" placeholder="https://northbridgepayments.com" value={draft.website} onChange={set("website")} />
          </p>
        </div>
      </form>

      <ActionBar onBack={onBack} onLater={onLater}>
        <button type="button" className="btn-continue" id="step3ContinueBtn" data-nav="next" onClick={onContinue}>
          Continue
          {" "}
          {ICON_NEXT}
        </button>
      </ActionBar>
    </section>
  );
}
