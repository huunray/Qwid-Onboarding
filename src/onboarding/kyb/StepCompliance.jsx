/* ---------- Step 6: Compliance Review & Submission ---------- */

import ActionBar from "./ActionBar";
import { COUNTRIES } from "./data";
import { ICON_NEXT } from "./icons";

function Pill({ name, value, checked, label, onChange }) {
  return (
    <label className="pill"><input type="radio" name={name} value={value} defaultChecked={checked} onChange={onChange} /> <span>{label}</span></label>
  );
}

function PillGroup({ children }) {
  const kids = [].concat(children);
  return <div className="pill-group">{kids.map((k, i) => (i ? [" ", k] : k))}</div>;
}

export default function StepCompliance({ state, hidden, submitting, onCompliance, onBack, onSubmit, onLater }) {
  const b = state.business;
  const c = state.selectedCountry || COUNTRIES[0];
  const doneDocs = (state.docs.coi ? 1 : 0) + (state.docs.moa ? 1 : 0) + (state.docs.poa ? 1 : 0);
  const isEdd = (state.compliance.pep === "yes" || state.compliance.sanctions === "yes");

  return (
    <section className="content view" data-view="6" data-step-title="Compliance" hidden={hidden}>
      <h1 className="headline">Compliance review and submission</h1>
      <p className="subhead">Complete statutory questionnaires and review your onboarding pack before final sign-off.</p>

      <form className="form" onSubmit={(e) => e.preventDefault()}>
        {/* Q1: PEP using authentic .pill-group */}
        <div className="field form-section">
          <span className="field-label">1. Politically exposed persons (PEP)</span>
          {" "}
          <PillGroup>
            <Pill key="no" name="pep" value="no" checked label="No — No PEP associations" onChange={() => onCompliance("pep", "no")} />
            <Pill key="yes" name="pep" value="yes" label="Yes — Associated with PEP" onChange={() => onCompliance("pep", "yes")} />
          </PillGroup>
        </div>

        {/* Q2: Sanctions */}
        <div className="field form-section">
          <span className="field-label">2. Regulatory penalties or sanctions history</span>
          {" "}
          <PillGroup>
            <Pill key="no" name="sanctions" value="no" checked label="No — Clean regulatory history" onChange={() => onCompliance("sanctions", "no")} />
            <Pill key="yes" name="sanctions" value="yes" label="Yes — Sanctions or enforcement history" onChange={() => onCompliance("sanctions", "yes")} />
          </PillGroup>
        </div>

        {/* Q3: Source of Funds */}
        <div className="field form-section">
          <span className="field-label">3. Primary source of funds</span>
          {" "}
          <PillGroup>
            <Pill key="Revenue" name="sof" value="Revenue" checked label="Operational revenue" />
            <Pill key="Investment" name="sof" value="Investment" label="Equity / VC investment" />
            <Pill key="Loan" name="sof" value="Loan" label="Commercial loan" />
            <Pill key="Other" name="sof" value="Other" label="Other private capital" />
          </PillGroup>
        </div>

        {/* Q4: Volume */}
        <div className="field form-section">
          <span className="field-label">4. Expected monthly transaction volume</span>
          {" "}
          <PillGroup>
            <Pill key="u10" name="volume" value="Under $10K" label="Under $10K" />
            <Pill key="10-100" name="volume" value="$10K-$100K" checked label="$10K – $100K" />
            <Pill key="100-500" name="volume" value="$100K-$500K" label="$100K – $500K" />
            <Pill key="o500" name="volume" value="Over $500K" label="Over $500K" />
          </PillGroup>
        </div>
        {" "}
        {/* EDD Notice */}
        <label className="panel panel--round" id="eddNoticeBanner" style={{ borderColor: "#E2B258", background: "#FFFCF5", marginBottom: "24px" }} hidden={!isEdd}>
          <span className="panel-box" aria-hidden="true" style={{ background: "#E08200", borderColor: "#E08200", color: "#fff" }}>
            <svg viewBox="0 0 20 20"><path d="M10 4v8m0 4h.01" /></svg>
          </span>
          {" "}
          <span className="panel-text">
            <span className="panel-title" style={{ color: "#925400" }}>Enhanced Due Diligence (EDD) Track</span>
            {" "}
            <span className="panel-sub" style={{ color: "#A06400" }}>
              Your application will undergo prioritized compliance review without blocking submission.
            </span>
          </span>
        </label>
        {" "}
        {/* Authentic QWID rev-hero Summary Card */}
        <div className="rev-hero" style={{ marginTop: "10px" }}>
          <div className="rev-hero-main">
            <span className="rev-hero-eyebrow">Application summary</span>
            {" "}
            <span className="rev-hero-name" id="revHeroName">{b.legalName}</span>
            {" "}
            <span className="rev-hero-meta">
              <span className="rev-hero-chip" id="revHeroCountry">{c.name + " (" + c.code + ")"}</span>
              {" "}
              <span className="rev-hero-dot"></span>
              {" "}
              <span id="revHeroRegNo">{b.regNumber}</span>
              {" "}
              <span className="rev-hero-dot"></span>
              {" "}
              <span id="revHeroRails">{c.providers[0] + " Rails"}</span>
            </span>
          </div>
          <div className="rev-stats">
            <span className="rev-stat"><span className="rev-stat-v" id="revStatPeople">{String(state.people.length)}</span> <span className="rev-stat-l">Individuals</span></span>
            {" "}
            <span className="rev-stat"><span className="rev-stat-v" id="revStatDocs">{doneDocs + "/3"}</span> <span className="rev-stat-l">Documents</span></span>
          </div>
        </div>
      </form>

      <ActionBar onBack={onBack} onLater={onLater}>
        <button type="button" className="btn-continue" id="btnSubmitKYB" disabled={submitting} onClick={onSubmit}>
          {submitting ? "Submitting application..." : (
            <>
              Submit Application
              {" "}
              {ICON_NEXT}
            </>
          )}
        </button>
      </ActionBar>
    </section>
  );
}
