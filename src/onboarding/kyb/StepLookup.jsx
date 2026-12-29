/* ---------- Step 2: Business Lookup ---------- */

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { KybFlag } from "../../shared/flags";
import ActionBar from "./ActionBar";
import { COUNTRIES } from "./data";
import { ICON_ALERT, ICON_NEXT, ICON_REGISTRY } from "./icons";

const STEP_MS = 850;
const SCORES = [98, 74, 61];
const LOCK = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);
const STEP_CHECK = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>;
const LOADING_STEPS = [
  { id: "lStep1", title: "Secure gateway handshake", sub: "Encrypted session opened" },
  { id: "lStep2", title: "Querying corporate records", sub: "Name, number and status" },
  { id: "lStep3", title: "Extracting directors & owners", sub: "Officers and persons of significant control" }
];

/* bring a freshly revealed block into view, clear of the docked action bar */
function scrollIntoComfort(el) {
  const r = el.getBoundingClientRect();
  const bottomLimit = window.innerHeight - 110;
  if (r.top >= 80 && r.bottom <= bottomLimit) return;
  const target = window.scrollY + r.top - 24;
  window.scrollTo({ top: Math.max(0, target), behavior: "smooth" });
}

export default function StepLookup({ state, hidden, accountBizName, onApplyMatch, onConfirmManual, onBack, onContinue, onLater }) {
  const c = state.selectedCountry || COUNTRIES[0];
  const locked = !!accountBizName;

  const [lookupName, setLookupName] = useState("");
  const [regNo, setRegNo] = useState("");
  const [regError, setRegError] = useState("");
  const [manualMode, setManualMode] = useState(false);
  const [continueDisabled, setContinueDisabled] = useState(true);

  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState(null);
  const [loadingText, setLoadingText] = useState({ title: "Searching the official registry", sub: "Matching statutory filings for your company" });
  const [runBusy, setRunBusy] = useState(false);
  const [runLabel, setRunLabel] = useState("Search official registry");
  const [manualToggleHidden, setManualToggleHidden] = useState(false);
  const [results, setResults] = useState(null);         // { run, matches }
  const [resultsHidden, setResultsHidden] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState(0);

  const [manual, setManual] = useState({ name: "", reg: "", type: "", sector: "", address: "" });

  const regInput = useRef(null);
  const manualNameInput = useRef(null);
  const loadingRef = useRef(null);
  const resultsRef = useRef(null);
  const barRef = useRef(null);
  const timers = useRef([]);
  const runCount = useRef(0);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const nameValue = locked ? accountBizName : lookupName;

  function setBar(width) {
    if (barRef.current) barRef.current.style.width = width;
  }
  function paintPhase(active) {
    setPhase(active);
    setBar(Math.min(100, Math.round(((active + 0.6) / LOADING_STEPS.length) * 100)) + "%");
  }

  function runRegistrySearch() {
    const q = nameValue.trim() || "Northbridge Payments Ltd";
    const reg = regNo.trim();
    if (accountBizName && !reg) {
      setRegError(c.regReq ? "Enter your company registration number." : "Enter your registration number or EIN.");
      regInput.current.focus();
      return;
    }

    flushSync(() => {
      setRunBusy(true);
      setRunLabel("Searching…");
      setResultsHidden(true);
      setLoading(true);
      setManualToggleHidden(true);
      setLoadingText({ title: "Searching the " + c.name + " registry", sub: "Looking for “" + q + "” via " + c.providers[0] });
    });

    const bar = barRef.current;
    if (bar) { bar.style.transition = "none"; bar.style.width = "0%"; void bar.offsetWidth; bar.style.transition = ""; }
    paintPhase(0);
    scrollIntoComfort(loadingRef.current);
    timers.current.push(setTimeout(() => paintPhase(1), STEP_MS));
    timers.current.push(setTimeout(() => paintPhase(2), STEP_MS * 2));
    timers.current.push(setTimeout(() => { paintPhase(3); setBar("100%"); }, STEP_MS * 3));

    timers.current.push(setTimeout(() => {
      const matches = [
        {
          name: accountBizName || q.indexOf("Ltd") > -1 || q.indexOf("Corp") > -1 ? q : q + " Ltd",
          regNo: reg ? (c.code === "US" ? "EIN: " + reg.replace(/^EIN:\s*/i, "") : reg) : (c.code === "US" ? "EIN: 84-2910482" : "08291048"),
          type: c.code === "US" ? "Delaware C-Corporation" : "Private Limited Company",
          sector: "Financial Technology & Payment Rails",
          addr: c.code === "US" ? "1209 Orange St, Wilmington, DE 19801" : "14 Bishopsgate, London, EC2N 4AG"
        },
        {
          name: q + " Holdings Group",
          regNo: c.code === "US" ? "EIN: 91-8201948" : "09481920",
          type: "Holding Company",
          sector: "Investment Management",
          addr: c.code === "US" ? "100 Wall Street, New York, NY" : "25 Old Broad St, London, EC2N 1HN"
        },
        {
          name: q + " International Services",
          regNo: c.code === "US" ? "EIN: 12-4820194" : "11048291",
          type: "Commercial Partnership",
          sector: "Cross-Border Trade",
          addr: c.code === "US" ? "50 California St, San Francisco, CA" : "10 Fenchurch Ave, London, EC3M 5BN"
        }
      ];

      flushSync(() => {
        setLoading(false);
        setRunBusy(false);
        setRunLabel("Search again");
        setManualToggleHidden(false);
        setResults({ run: ++runCount.current, matches });
        setSelectedMatch(0);
        setResultsHidden(false);
      });
      scrollIntoComfort(resultsRef.current);
      onApplyMatch(matches[0]);
      setContinueDisabled(false);
    }, STEP_MS * 3 + 450));
  }

  function showManualScreen() {
    flushSync(() => {
      setManualMode(true);
      setContinueDisabled(false);
      if (!manual.name) setManual((m) => ({ ...m, name: nameValue || "Northbridge Payments Ltd" }));
    });
    if (manualNameInput.current) manualNameInput.current.focus();
  }

  function showAutoSearchScreen() {
    setManualMode(false);
    setContinueDisabled(resultsHidden);
  }

  function onNext() {
    if (manualMode) {
      onConfirmManual({
        name: manual.name.trim() || "Acme Technologies Ltd",
        reg: manual.reg.trim() || "12345678",
        type: manual.type.trim() || "Private Limited Company",
        sector: manual.sector.trim() || "Financial Services",
        address: manual.address.trim() || "10 Downing Street, London"
      });
      return;
    }
    onContinue();
  }

  const setManualField = (k) => (e) => {
    const v = e.target.value;
    setManual((m) => ({ ...m, [k]: v }));
  };

  const regFieldHidden = locked ? false : !c.regReq;
  const regLabel = locked && !c.regReq ? "Registration number or EIN" : "Company registration number";
  const regPlaceholder = locked && !c.regReq ? "12-3456789" : "08291048";

  return (
    <section className="content view" data-view="2" data-step-title="Business Lookup" hidden={hidden}>
      {/* Mode A: Automatic Registry Search */}
      <div id="lookupAutoSearchMode" hidden={manualMode}>
        <h1 className="headline">Find your registered company</h1>
        <p className="subhead">Query official incorporation records to retrieve statutory entity details and shareholders.</p>

        {/* Redesigned Active Registry Rails Banner */}
        <div className="active-rail-strip">
          <div className="active-rail-info">
            <span className="active-rail-icon-wrap">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="rail-bank-icon">
                <path d="M3 21h18" />
                <path d="M6 18v-7" />
                <path d="M10 18v-7" />
                <path d="M14 18v-7" />
                <path d="M18 18v-7" />
                <path d="m12 3 8 5H4z" />
              </svg>
              {" "}
              <span className="active-rail-flag" id="lookupRailFlag"><KybFlag code={c.code} /></span>
            </span>
            {" "}
            <div className="active-rail-text">
              <span className="active-rail-sub"><span id="lookupProviderName">{c.providers[0] + " Official Registrar"}</span></span>
              {" "}
              <span className="active-rail-title">
                <span id="lookupRailCountry">{c.name}</span>
                {" "}
                <span className="active-rail-sep"></span>
                {" "}
                {LOCK}
                {" "}
                Encrypted connection
              </span>
            </div>
          </div>
          {" "}
          <span className="active-rail-badge"><span className="pulse-ring"></span> Live</span>
        </div>

        <div className="form">
          <p className="lookup-reg-hint" id="lookupRegHint" hidden={!locked}>
            <span className="lookup-reg-hint-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4" />
                <path d="M12 8h.01" />
              </svg>
            </span>
            {" "}
            <span>
              <strong>Provide your company registration number.</strong>
              {" "}
              <span id="lookupRegHintText">
                We’ve added your business name from your account details. Enter the number your company is registered under so we can find it in the official registry.
              </span>
            </span>
          </p>
          <div className="field-grid" id="lookupFieldGrid">
            <p className={"field lookup-name-field" + (locked ? " is-locked" : "")} id="lookupBizNameField">
              <label className="field-label" htmlFor="lookupBizName">Business legal name</label>
              {" "}
              <input
                className="input"
                id="lookupBizName"
                type="text"
                placeholder={!c.regReq ? "e.g. Acme Innovations Corp (or EIN: 12-3456789)" : "e.g. Northbridge Payments Ltd"}
                value={nameValue}
                disabled={locked}
                onChange={(e) => setLookupName(e.target.value)}
              />
              {" "}
              <span className="lookup-lock" id="lookupBizLock" title="From your account details" hidden={!locked}>{LOCK}</span>
            </p>
            <p className={"field" + (regError ? " has-error" : "")} id="lookupRegNoField" data-lookup-field="reg" hidden={regFieldHidden}>
              <label className="field-label" htmlFor="lookupRegNo" id="lookupRegNoLabel">{regLabel}</label>
              {" "}
              <input
                className="input"
                id="lookupRegNo"
                ref={regInput}
                type="text"
                placeholder={regPlaceholder}
                value={regNo}
                onChange={(e) => { setRegNo(e.target.value); setRegError(""); }}
              />
              {regError ? <span className="acs-error">{ICON_ALERT}<span>{regError}</span></span> : null}
            </p>
          </div>

          <button type="button" className={"btn-continue btn-run-search" + (runBusy ? " is-busy" : "")} id="btnRunSearch" disabled={runBusy} onClick={runRegistrySearch}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            {" "}
            <span id="btnRunSearchLabel">{runLabel}</span>
          </button>
        </div>

        {/* Registry search loading state */}
        <div className="registry-loading-card" id="lookupLoadingState" hidden={!loading} aria-live="polite" ref={loadingRef}>
          <span className="registry-loading-bar"><span className="registry-loading-bar-fill" id="lookupLoadingBar" ref={barRef}></span></span>
          {" "}
          <div className="scanner">
            <span className="scanner-ripple"></span>
            {" "}
            <span className="scanner-ripple scanner-ripple--2"></span>
            {" "}
            <span className="scanner-ring scanner-ring--outer"><span className="scanner-sat"></span></span>
            {" "}
            <span className="scanner-ring scanner-ring--inner"><span className="scanner-sat scanner-sat--alt"></span></span>
            {" "}
            <span className="scanner-sweep"></span>
            {" "}
            <span className="scanner-core">{ICON_REGISTRY}</span>
          </div>

          <div className="registry-loading-title" id="lookupLoadingTitle">{loadingText.title}</div>
          <div className="registry-loading-sub" id="lookupLoadingSub">{loadingText.sub}</div>

          <div className="loading-progress-steps">
            {LOADING_STEPS.map((s, i) => {
              let cls = "loading-step";
              let icon = null;
              if (phase !== null) {
                if (i < phase) { cls = "loading-step is-complete"; icon = STEP_CHECK; }
                else if (i === phase) { cls = "loading-step is-active"; icon = <span className="step-spinner"></span>; }
                else icon = <span className="pending-dot"></span>;
              }
              return (
                <div className={cls} id={s.id} key={s.id}>
                  <span className="l-step-icon">{icon}</span>
                  {" "}
                  <span className="l-step-text">
                    <span className="l-step-title">{s.title}</span>
                    {" "}
                    <span className="l-step-sub">{s.sub}</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Match Results Stack */}
        <div className="results-stack" id="lookupResultsList" hidden={resultsHidden} ref={resultsRef}>
          <div className="results-head">
            <span className="results-head-title"><span className="results-head-count" id="resultsCount">{results ? String(results.matches.length) : "3"}</span> matching records</span>
            {" "}
            <span className="results-head-sub">Select your company to continue</span>
          </div>
          <div className="results-cards" id="resultsCardsHost">
            {results ? results.matches.map((m, idx) => (
              <label className="card result-card" style={{ animationDelay: (idx * 70) + "ms" }} key={results.run + "-" + idx}>
                <input
                  type="radio"
                  name="lookupMatch"
                  value={idx}
                  checked={selectedMatch === idx}
                  onChange={() => { setSelectedMatch(idx); onApplyMatch(m); setContinueDisabled(false); }}
                />
                <span className="card-icon result-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M9 7h1" /><path d="M14 7h1" /><path d="M9 11h1" /><path d="M14 11h1" /><path d="M10 21v-4h4v4" /></svg>
                </span>
                <span className="card-body">
                  <span className="card-head">
                    <span className="card-title">{m.name}</span>
                    {idx === 0 ? <span className="result-best">Best match</span> : null}
                  </span>
                  <span className="result-status">
                    <span className="result-active"><span className="result-active-dot"></span>Active</span>
                    <span className="result-type">{m.type}</span>
                    <span className="result-score"><span className="result-score-bar"><span style={{ width: SCORES[idx] + "%" }}></span></span>{SCORES[idx] + "% match"}</span>
                  </span>
                  <span className="result-meta">
                    <span className="result-meta-item"><span className="result-meta-k">Reg. no.</span><span className="result-meta-v result-meta-v--mono">{m.regNo.replace("EIN: ", "")}</span></span>
                    <span className="result-meta-item"><span className="result-meta-k">Sector</span><span className="result-meta-v">{m.sector}</span></span>
                    <span className="result-meta-item result-meta-item--wide"><span className="result-meta-k">Registered address</span><span className="result-meta-v">{m.addr}</span></span>
                  </span>
                </span>
                <span className="radio-circle" aria-hidden="true"></span>
              </label>
            )) : null}
          </div>
        </div>

        {/* Manual Toggle */}
        <div className="manual-link-wrap" id="manualToggleWrap" hidden={manualToggleHidden}>
          <span className="manual-link-line"></span>
          {" "}
          <button type="button" className="manual-link-btn" id="btnToggleManualForm" onClick={showManualScreen}>
            Company not listed?
            {" "}
            <span className="manual-link-cta">
              Enter details manually
              {" "}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" />
                <path d="m13 6 6 6-6 6" />
              </svg>
            </span>
          </button>
          {" "}
          <span className="manual-link-line"></span>
        </div>
      </div>

      {/* Mode B: Manual Entry Screen (takes over the entire screen) */}
      <div id="manualModeScreen" hidden={!manualMode}>
        <div className="manual-screen-header">
          <button type="button" className="btn-back-to-search" id="btnBackToSearch" onClick={showAutoSearchScreen}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5" />
              <path d="m11 18-6-6 6-6" />
            </svg>
            {" "}
            Back to registry search
          </button>
        </div>

        <h1 className="headline">Enter company details manually</h1>
        <p className="subhead">
          If your business isn’t in the official registry yet, or its records are pending an update, add the details yourself.
        </p>

        {/* Manual entry review notice */}
        <div className="manual-compliance-card">
          <div className="manual-compliance-top">
            <div className="compliance-badge-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="M12 8v4.5" />
                <path d="M12 16h.01" />
              </svg>
            </div>
            <div className="compliance-card-body">
              <div className="compliance-card-title">Manual compliance review <span className="compliance-card-tag">1–2 business days</span></div>
              <div className="compliance-card-text">
                Without a registry match, a compliance analyst checks your details by hand. Here’s what we’ll ask for later:
              </div>
            </div>
          </div>
          <ol className="compliance-steps">
            <li className="compliance-step">
              <span className="compliance-step-n">4</span>
              {" "}
              <span className="compliance-step-text">
                <span className="compliance-step-title">Owners &amp; directors</span>
                {" "}
                <span className="compliance-step-sub">Declare shareholders and UBOs</span>
              </span>
            </li>
            <li className="compliance-step">
              <span className="compliance-step-n">5</span>
              {" "}
              <span className="compliance-step-text">
                <span className="compliance-step-title">Incorporation proof</span>
                {" "}
                <span className="compliance-step-sub">Certificate of incorporation</span>
              </span>
            </li>
            <li className="compliance-step">
              <span className="compliance-step-n">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
              {" "}
              <span className="compliance-step-text">
                <span className="compliance-step-title">Analyst sign-off</span>
                {" "}
                <span className="compliance-step-sub">We’ll email you the outcome</span>
              </span>
            </li>
          </ol>
        </div>

        <div className="field-grid manual-field-grid">
          <p className="field">
            <label className="field-label" htmlFor="manualBizName">Business legal name</label>
            {" "}
            <input className="input" id="manualBizName" ref={manualNameInput} type="text" placeholder="Acme Technologies Ltd" value={manual.name} onChange={setManualField("name")} />
          </p>
          <p className="field">
            <label className="field-label" htmlFor="manualRegNumber">Company registration number</label>
            {" "}
            <input className="input" id="manualRegNumber" type="text" placeholder="12345678" value={manual.reg} onChange={setManualField("reg")} />
          </p>
          <p className="field">
            <label className="field-label" htmlFor="manualBizType">Business type / category</label>
            {" "}
            <input className="input" id="manualBizType" type="text" placeholder="Private Limited Company" value={manual.type} onChange={setManualField("type")} />
          </p>
          <p className="field">
            <label className="field-label" htmlFor="manualSector">Sector</label>
            {" "}
            <input className="input" id="manualSector" type="text" placeholder="Financial Services" value={manual.sector} onChange={setManualField("sector")} />
          </p>
          <p className="field" style={{ gridColumn: "1 / -1" }}>
            <label className="field-label" htmlFor="manualAddress">Registered address</label>
            {" "}
            <input className="input" id="manualAddress" type="text" placeholder="10 Downing Street, London" value={manual.address} onChange={setManualField("address")} />
          </p>
        </div>
      </div>

      <ActionBar onBack={onBack} onLater={onLater}>
        <button type="button" className="btn-continue" id="step2ContinueBtn" data-nav="next" disabled={continueDisabled} onClick={onNext}>
          Continue
          {" "}
          {ICON_NEXT}
        </button>
      </ActionBar>
    </section>
  );
}
