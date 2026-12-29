/* ---------- Add Beneficiary Modal Wizard ----------
   Details → Document → Verification → Ownership → success.
   Corporate shareholders save straight after the Document tab. */

import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useModal } from "../../lib/useModal";
import { useRefState } from "../../lib/useRefState";
import { COUNTRIES, getCountry, getInitials, roleAsksShareholding } from "./data";
import { ICON_SELECT_CHEV } from "./icons";

const TAB_CHECK = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ width: "11px", height: "11px" }}><polyline points="20 6 9 17 4 12" /></svg>;
const TABS = [
  { n: 1, title: "Details" },
  { n: 2, title: "Document" },
  { n: 3, title: "Verification" },
  { n: 4, title: "Ownership" }
];
const ID_CHECK = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);
const ROW = { display: "flex", justifyContent: "space-between", fontSize: "12.5px", marginBottom: "6px" };

const AddBeneficiaryModal = forwardRef(function AddBeneficiaryModal({ selectedCountry, onSave, onDone }, ref) {
  const modal = useModal();
  const [step, setStep, stepRef] = useRefState(1);
  const [success, setSuccess] = useState(false);
  const [role, setRole, roleRef] = useRefState("Shareholder");
  const [name, setName, nameRef] = useRefState("");
  const [country, setCountry, countryRef] = useRefState("GB");
  const [docTypes, setDocTypes] = useState([]);
  const [docType, setDocType, docTypeRef] = useRefState("");
  const [docNum, setDocNum, docNumRef] = useRefState("");
  const [corpReg, setCorpReg] = useState("");
  const [isShareholder, setIsShareholder, isShareholderRef] = useRefState("no");
  const [sharePct, setSharePct, sharePctRef] = useRefState("25");
  const [email, setEmail, emailRef] = useRefState("");
  const [address, setAddress, addressRef] = useRefState("");
  const [lookup, setLookup] = useState({ initials: "VS", name: "Victoria Sterling", docType: "Passport", docNum: "GB948201948", provider: "Verified Match (Official Records)" });
  const [done, setDone] = useState({ name: "Victoria Sterling", role: "Shareholder · GB", share: "25%", email: "v.sterling@domain.com" });
  const sharePctInput = useRef(null);

  const isCorp = role === "Corporate";
  const asksShares = roleAsksShareholding(role);

  function wizardIsShareholder() {
    const r = roleRef.current;
    if (r === "Shareholder") return true;
    if (!roleAsksShareholding(r)) return false;
    return isShareholderRef.current === "yes";
  }

  function updateWizardUI(n) {
    setStep(n);
    setSuccess(false);
    const corp = roleRef.current === "Corporate";
    const cObj = getCountry(countryRef.current) || COUNTRIES[0];

    if (n === 2 && !corp) {
      setDocTypes(cObj.docTypes);
      setDocType(cObj.docTypes[0]);
    }

    if (n === 3 && !corp) {
      const nameVal = nameRef.current.trim() || "Victoria Sterling";
      const docTypeVal = docTypeRef.current || (cObj.docTypes ? cObj.docTypes[0] : "Passport");
      const docNumVal = docNumRef.current.trim() || (cObj.code + Math.floor(100000000 + Math.random() * 900000000));
      setLookup({
        initials: getInitials(nameVal),
        name: nameVal,
        docType: docTypeVal,
        docNum: docNumVal,
        provider: cObj.name + " government records via " + (cObj.identityProvider || "Sumsub")
      });
    }
  }

  useImperativeHandle(ref, () => ({
    open(targetRole) {
      const r = (typeof targetRole === "string" && targetRole) ? targetRole : "Shareholder";
      setCountry(selectedCountry ? selectedCountry.code : "GB");
      setRole(r);
      setName("");
      setDocNum("");
      setSharePct("25");
      setIsShareholder("no");
      setEmail("");
      setAddress("");
      updateWizardUI(1);
      modal.show();
    }
  }));

  function close() { modal.hide(); }

  function advance() {
    const corp = roleRef.current === "Corporate";
    const s = stepRef.current;
    if (s === 1) {
      if (!nameRef.current.trim()) setName(corp ? "Apex Capital Holdings LLC" : "Victoria Sterling");
      updateWizardUI(2);
    } else if (s === 2) {
      if (corp) {
        saveBeneficiary();
      } else {
        if (!docNumRef.current.trim()) setDocNum(countryRef.current + Math.floor(100000000 + Math.random() * 900000000));
        updateWizardUI(3);
      }
    } else if (s === 3) {
      updateWizardUI(4);
    } else if (s === 4) {
      saveBeneficiary();
    }
  }

  function backward() {
    if (stepRef.current > 1) updateWizardUI(stepRef.current - 1);
    else close();
  }

  function saveBeneficiary() {
    const corp = roleRef.current === "Corporate";
    const holds = !corp && wizardIsShareholder();
    const cCode = countryRef.current;
    const cObj = getCountry(cCode);
    const newP = {
      id: "p_" + Date.now(),
      name: nameRef.current.trim() || (corp ? "Apex Global Capital" : "Victoria Sterling"),
      role: roleRef.current,
      country: cObj ? cObj.name : "Nigeria",
      countryCode: cCode,
      isShareholder: holds,
      share: holds ? Number(sharePctRef.current || 0) : 0,
      email: emailRef.current.trim() || (corp ? "legal@corporate.com" : "v.sterling@domain.com"),
      address: addressRef.current.trim() || "22 Victoria Island, Lagos, Nigeria",
      kyc: corp ? "not_started" : "in_progress"
    };
    onSave(newP);

    // Populate success screen details
    setDone({
      name: newP.name,
      role: newP.role + " · " + (newP.countryCode || "GB"),
      share: corp ? "Corporate Entity" : (holds ? newP.share + "%" : "Not a shareholder"),
      email: newP.email || "No email specified"
    });
    setSuccess(true);
  }

  function onShareholderChoice(v) {
    flushSync(() => setIsShareholder(v));
    if (wizardIsShareholder()) {
      if (!Number(sharePctRef.current)) setSharePct("25");
      const pct = sharePctInput.current;
      pct.focus();
      pct.select();
    }
  }

  function onRoleChange(v) {
    setRole(v);
    updateWizardUI(stepRef.current);
  }

  const shareQuestionLabel = name.trim() ? "Is " + name.trim() + " also a shareholder?" : "Is this person also a shareholder?";
  const shareFieldHidden = !(role === "Shareholder" || (asksShares && isShareholder === "yes"));

  let nextLabel = "Next Step";
  if (isCorp && step === 2) nextLabel = "Save Entity";
  else if (step === 4) nextLabel = "Save Person";
  else if (step === 2 && !isCorp) nextLabel = "Verify Identity";

  return (
    <div className={"modal" + modal.cls} id="addBenModal" hidden={modal.hidden}>
      <div className="modal-veil" id="closeAddBenVeil" onClick={close}></div>
      <div className="modal-card" style={{ maxWidth: "540px" }} role="dialog" aria-modal="true">
        <button type="button" className="modal-close-icon" id="btnCloseAddBenX" title="Close" aria-label="Close dialog" onClick={close}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
        {" "}
        <div style={{ marginBottom: "16px", paddingRight: "36px" }}>
          <h2 className="modal-title" id="addBenModalTitle" style={{ margin: "0 0 12px 0", fontSize: "20px" }}>Add Person or Shareholder</h2>

          {/* Wizard Tabs Navigation */}
          <div className="wizard-tabs-nav" id="wizardTabsNav">
            {TABS.map((t) => {
              const completed = success || t.n < step;
              const active = !success && t.n === step;
              return [
                t.n > 1 ? [" ", <span className="wtab-sep" key={"sep" + t.n}></span>, " "] : null,
                <button
                  type="button"
                  className={"wizard-tab" + (active ? " is-active" : "") + (completed ? " is-completed" : "")}
                  id={"wTab" + t.n}
                  data-wtab={t.n}
                  key={t.n}
                  onClick={() => { if (t.n < stepRef.current) updateWizardUI(t.n); }}
                >
                  <span className="wtab-num" id={"wTabNum" + t.n}>{completed ? TAB_CHECK : String(t.n)}</span>
                  {" "}
                  <span className="wtab-title">{t.title}</span>
                </button>
              ];
            })}
          </div>
        </div>

        {/* Step 1: Role, Name, Country */}
        <div id="wStep1" hidden={success || step !== 1}>
          <p className="field" style={{ marginBottom: "12px" }}>
            <label className="field-label" htmlFor="wRole">Role classification</label>
            {" "}
            <span className="select-wrap">
              <select className="input" id="wRole" value={role} onChange={(e) => onRoleChange(e.target.value)}>
                <option value="Director">Director</option>
                <option value="Shareholder">Shareholder (Beneficial Owner)</option>
                <option value="Representative">Representative (Statutory Signatory)</option>
                <option value="Corporate">Corporate Shareholder (Entity)</option>
              </select>
              {" "}
              {ICON_SELECT_CHEV}
            </span>
          </p>

          <p className="field" style={{ marginBottom: "12px" }}>
            <label className="field-label" htmlFor="wName" id="wNameLabel">{isCorp ? "Corporate legal name" : "Full legal name"}</label>
            {" "}
            <input className="input" id="wName" type="text" placeholder="Victoria Sterling" value={name} onChange={(e) => setName(e.target.value)} />
          </p>

          <p className="field">
            <label className="field-label" htmlFor="wCountry" id="wCountryLabel">{isCorp ? "Country of incorporation" : "Country of identity"}</label>
            {" "}
            <span className="select-wrap">
              <select className="input" id="wCountry" value={country} onChange={(e) => setCountry(e.target.value)}>
                {COUNTRIES.map((c) => <option value={c.code} key={c.code}>{c.name}</option>)}
              </select>
              {" "}
              {ICON_SELECT_CHEV}
            </span>
          </p>
        </div>

        {/* Step 2: Verification Details */}
        <div id="wStep2" hidden={success || step !== 2}>
          <div id="wIndivDocFields" hidden={isCorp}>
            <p className="field" style={{ marginBottom: "12px" }}>
              <label className="field-label" htmlFor="wDocType">Identity document type</label>
              {" "}
              <span className="select-wrap">
                <select className="input" id="wDocType" value={docType} onChange={(e) => setDocType(e.target.value)}>
                  {docTypes.map((d) => <option value={d} key={d}>{d}</option>)}
                </select>
                {" "}
                {ICON_SELECT_CHEV}
              </span>
            </p>
            <p className="field">
              <label className="field-label" htmlFor="wDocNum">Document identifier number</label>
              {" "}
              <input className="input" id="wDocNum" type="text" placeholder="GB948201948" value={docNum} onChange={(e) => setDocNum(e.target.value)} />
            </p>
          </div>

          <div id="wCorpFields" hidden={!isCorp}>
            <p className="field" style={{ marginBottom: "12px" }}>
              <label className="field-label" htmlFor="wCorpReg">Corporate registration number</label>
              {" "}
              <input className="input" id="wCorpReg" type="text" placeholder="CR-820194" value={corpReg} onChange={(e) => setCorpReg(e.target.value)} />
            </p>
            {" "}
            <span className="helper">Corporate entities undergo separate Sub-KYB onboarding.</span>
          </div>
        </div>

        {/* Step 3: Verified ID Credential Card */}
        <div id="wStep3" hidden={success || step !== 3}>
          <div className="id-verified-card">
            <div className="id-verified-head">
              <span className="id-verified-avatar" id="wLookupInitials">{lookup.initials}</span>
              {" "}
              <span className="id-verified-who">
                <span className="id-verified-ribbon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                  {" "}
                  Official record verified
                </span>
                {" "}
                <span className="id-verified-name" id="wLookupName">{lookup.name}</span>
              </span>
              {" "}
              <span className="id-verified-score" aria-label="100% match">
                <svg viewBox="0 0 44 44" aria-hidden="true">
                  <circle className="id-score-track" cx="22" cy="22" r="18" />
                  <circle className="id-score-fill" cx="22" cy="22" r="18" />
                </svg>
                {" "}
                <span className="id-verified-score-v">100<small>%</small></span>
              </span>
            </div>

            <div className="id-verified-rows">
              <div className="id-verified-row">
                <span className="id-verified-k">Document type</span>
                {" "}
                <span className="id-verified-v" id="wLookupDocType">{lookup.docType}</span>
              </div>
              <div className="id-verified-row">
                <span className="id-verified-k">Document number</span>
                {" "}
                <span className="id-verified-v id-verified-v--mono" id="wLookupDocNum">{lookup.docNum}</span>
              </div>
              <div className="id-verified-row id-verified-row--wide">
                <span className="id-verified-k">Checked against</span>
                {" "}
                <span className="id-verified-v" id="wLookupProvider">{lookup.provider}</span>
              </div>
            </div>

            <div className="id-verified-checks">
              <span className="id-check">{ID_CHECK}Name match</span>
              {" "}
              <span className="id-check">{ID_CHECK}Document valid</span>
              {" "}
              <span className="id-check">{ID_CHECK}PEP &amp; sanctions clear</span>
            </div>
          </div>
        </div>

        {/* Step 4: Shareholding & Contact */}
        <div id="wStep4" hidden={success || step !== 4}>
          <div className="w-share-question" id="wIsShareholderWrap" hidden={!asksShares}>
            <span className="field-label" id="wIsShareholderLabel">{shareQuestionLabel}</span>
            {" "}
            <div className="pill-group w-share-pills">
              <label className="pill"><input type="radio" name="wIsShareholder" value="yes" checked={isShareholder === "yes"} onChange={() => onShareholderChoice("yes")} /> <span>Yes, they hold shares</span></label>
              {" "}
              <label className="pill"><input type="radio" name="wIsShareholder" value="no" checked={isShareholder === "no"} onChange={() => onShareholderChoice("no")} /> <span>No, not a shareholder</span></label>
            </div>
            {" "}
            <span className="helper">Directors and representatives don’t always own shares. Only shareholders count towards the ownership rules.</span>
          </div>

          <div className="field-grid" id="wOwnershipGrid">
            <p className="field" id="wShareWrap" hidden={shareFieldHidden}>
              <label className="field-label" htmlFor="wSharePct">Shareholding (%)</label>
              {" "}
              <input className="input" id="wSharePct" ref={sharePctInput} type="number" min="0" max="100" placeholder="0" value={sharePct} onChange={(e) => setSharePct(e.target.value)} />
            </p>
            <p className="field" id="wEmailWrap">
              <label className="field-label" htmlFor="wEmail">KYC invite email</label>
              {" "}
              <input className="input" id="wEmail" type="email" placeholder="v.sterling@domain.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </p>
            <p className="field" id="wAddrWrap" style={{ gridColumn: "1 / -1" }} hidden={isCorp}>
              <label className="field-label" htmlFor="wAddress">Residential address</label>
              {" "}
              <input className="input" id="wAddress" type="text" placeholder="22 Baker Street, London" value={address} onChange={(e) => setAddress(e.target.value)} />
            </p>
          </div>
        </div>

        {/* In-flow success screen */}
        <div id="wStepSuccess" hidden={!success}>
          <div className="w-success-card">
            <div className="w-success-mark">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h3 style={{ fontSize: "19px", fontWeight: "800", color: "#0F172A", margin: "0 0 6px 0" }}>Beneficiary Added Successfully!</h3>
            <p style={{ fontSize: "13.5px", color: "#64748B", margin: "0 auto", maxWidth: "360px" }}>
              <strong id="wSuccessPersonName">{done.name}</strong>
              {" "}
              has been added to your company records.
            </p>
            <div className="w-success-pill">
              <div style={ROW}>
                <span style={{ color: "#64748B" }}>Role &amp; Jurisdiction:</span>
                {" "}
                <strong id="wSuccessRole" style={{ color: "#0F172A" }}>{done.role}</strong>
              </div>
              <div style={ROW}>
                <span style={{ color: "#64748B" }}>Shareholding:</span>
                {" "}
                <strong id="wSuccessShare" style={{ color: "#0F172A" }}>{done.share}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12.5px" }}>
                <span style={{ color: "#64748B" }}>KYC Link Email:</span>
                {" "}
                <span id="wSuccessEmail" style={{ color: "#0088FF", fontWeight: "600" }}>{done.email}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Wizard Action Buttons */}
        <div id="wModalActions" style={{ display: "flex", gap: "10px", marginTop: "22px" }} hidden={success}>
          <button type="button" className="btn-back" id="btnBackAddBen" style={{ flex: "1", justifyContent: "center" }} onClick={backward}>{step === 1 ? "Cancel" : "Back"}</button>
          {" "}
          <button type="button" className="btn-continue" id="btnNextAddBen" style={{ flex: "2", justifyContent: "center" }} onClick={advance}>{nextLabel}</button>
        </div>

        {/* Success Close Button */}
        <div id="wModalSuccessActions" style={{ marginTop: "18px" }} hidden={!success}>
          <button type="button" className="btn-continue" id="btnDoneAddBen" style={{ width: "100%", justifyContent: "center" }} onClick={() => { modal.hide(); onDone(); }}>
            Done &amp; View Beneficiaries
          </button>
        </div>
      </div>
    </div>
  );
});

export default AddBeneficiaryModal;
