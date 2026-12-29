/* ============================================================
   QWID KYB Onboarding Flow
   Country → Business lookup → Business profile → People &
   shareholders → Documents → Compliance. Progress is kept in
   localStorage (shared with the dashboard).
   ============================================================ */

import { Fragment, forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { NativeBack, NativeTitle } from "../../lib/NativeNav";
import { useModal } from "../../lib/useModal";
import { useRefState } from "../../lib/useRefState";
import AddBeneficiaryModal from "./AddBeneficiaryModal";
import {
  COUNTRIES, DEFAULT_BUSINESS, SETUP_KEY, STEPS, STORE_KEY,
  checklist, defaultPeople, getCountry, holdsShares, initialState, stepTitle
} from "./data";
import { CountryChangeModal, FinishLaterModal, KycStatusModal, RemoveConfirmModal, SdkModal, SubmissionSuccessModal } from "./KybModals";
import StepCompliance from "./StepCompliance";
import StepCountry from "./StepCountry";
import StepDocuments from "./StepDocuments";
import StepLookup from "./StepLookup";
import StepPeople from "./StepPeople";
import StepProfile from "./StepProfile";

const DASHBOARD_URL = "dashboard.html";
const RING_LEN = 2 * Math.PI * 27;

const SCENARIOS = [
  { key: "happy", label: "Happy Path — Full Auto" },
  { key: "partial", label: "Partial Lookup + Manual" },
  { key: "manual", label: "Full Manual Entry" },
  { key: "corporate", label: "Corporate Structure" },
  { key: "kyc_rejected", label: "KYC Rejection Mid-Flow" },
  { key: "pep_flagged", label: "PEP / Sanctions Flagged" },
  { key: "locked_override", label: "Locked Field Override" },
  { key: "us_noreg", label: "US — No Reg Number" }
];

/* ---------- Persistence ---------- */
function saveState(s) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) {}
}
function loadState() {
  try {
    const r = localStorage.getItem(STORE_KEY);
    if (r) {
      const d = JSON.parse(r);
      if (d && d.selectedCountry) {
        if (!d.people || !d.people.length) d.people = defaultPeople(d.selectedCountry.code);
        if (!d.docs) d.docs = { coi: false, moa: false, poa: false, fin: false, res: false };
        return d;
      }
    }
  } catch (e) {}
  return null;
}

/* ---------- Boot ---------- */
// the /mobile page's menu drives the framed flow through ?reset=1 and ?scenario=<key>
function bootState() {
  const params = new URLSearchParams(window.location.search);
  if (params.has("reset")) {
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
  }
  let s = loadState();
  if (!s || !s.selectedCountry) {
    s = s || initialState();
    s.selectedCountry = COUNTRIES[0];
    s.people = defaultPeople("GB");
  }
  // anyone already past step 1 has picked a country
  if ((s.step || 1) > 1) s.countryChosen = true;
  return s;
}

/* ---------- Sidebar Scenarios Presets ---------- */
function scenarioState(key, base) {
  const s = { ...base, business: { ...base.business }, compliance: { ...base.compliance } };
  let msg = "";
  if (key === "happy") {
    s.selectedCountry = getCountry("GB");
    s.business = { ...DEFAULT_BUSINESS };
    s.people = defaultPeople("GB");
    s.docs = { coi: true, moa: true, poa: true, fin: false, res: false };
    s.compliance = { pep: "no", sanctions: "no", sof: "Revenue", volume: "$10K-$100K" };
    msg = "Scenario loaded: Happy Path — Full Auto";
  } else if (key === "partial") {
    s.selectedCountry = getCountry("GB");
    s.people = [
      { id: "p1", name: "Edward Harrington", role: "Representative", share: 55, email: "", country: "GB", kyc: "not_started" }
    ];
    s.docs = { coi: false, moa: false, poa: false, fin: false, res: false };
    msg = "Scenario loaded: Partial lookup with missing contact details";
  } else if (key === "manual") {
    s.selectedCountry = getCountry("KE");
    s.business = {
      source: "manual",
      legalName: "Safari Payments Kenya Ltd",
      regNumber: "CPR/2021/84920",
      bizType: "Private Company",
      incorpDate: "05 Mar 2021",
      sector: "E-commerce & Retail",
      address: "Nairobi Business Hub, Westlands, Nairobi, Kenya",
      tradingName: "SafariPay",
      website: "https://safaripay.co.ke"
    };
    s.people = [
      { id: "p1", name: "David Kimani", role: "Representative", share: 60, email: "dkimani@safaripay.co.ke", country: "KE", kyc: "not_started" }
    ];
    s.docs = { coi: false, moa: false, poa: false, fin: false, res: false };
    msg = "Scenario loaded: Full manual entry with compliance warning";
  } else if (key === "corporate") {
    s.selectedCountry = getCountry("GB");
    s.business = {
      source: "registry",
      legalName: "Sterling Holdings International Ltd",
      regNumber: "09281740",
      bizType: "Private Limited Company",
      incorpDate: "20 May 2017",
      sector: "Asset Management & Treasury",
      address: "100 Bishopsgate, London",
      tradingName: "",
      website: ""
    };
    s.people = [
      { id: "p1", name: "Sir Arthur Sterling", role: "Representative", share: 52, email: "a.sterling@domain.co.uk", country: "GB", kyc: "approved" },
      { id: "p2", name: "Apex Alpha Capital Corp", role: "Corporate", share: 48, email: "legal@apexalpha.com", country: "US", kyc: "not_started" }
    ];
    s.docs = { coi: true, moa: true, poa: true, fin: true, res: false };
    msg = "Scenario loaded: Corporate Structure with Sub-KYB";
  } else if (key === "kyc_rejected") {
    s.selectedCountry = getCountry("GB");
    s.people = [
      { id: "p1", name: "Edward Harrington", role: "Representative", share: 55, email: "e.harrington@domain.com", country: "GB", kyc: "in_progress" },
      { id: "p2", name: "Marcus Thorne", role: "Director", share: 0, email: "m.thorne@domain.com", country: "GB", kyc: "approved" }
    ];
    msg = "Scenario loaded: KYC re-screening in progress";
  } else if (key === "pep_flagged") {
    s.selectedCountry = getCountry("NG");
    s.compliance.pep = "yes";
    msg = "Scenario loaded: PEP flagged for Enhanced Due Diligence";
  } else if (key === "locked_override") {
    s.selectedCountry = getCountry("GB");
    s.business.legalName = "Northbridge Payments Global Ltd (Amended)";
    msg = "Scenario loaded: Registry details amended";
  } else if (key === "us_noreg") {
    s.selectedCountry = getCountry("US");
    s.business.legalName = "Vance Global Corp";
    s.business.regNumber = "EIN: 12-9840291";
    s.people = defaultPeople("US");
    msg = "Scenario loaded: US entity without company registration number";
  }
  s.countryChosen = true;
  return { s, msg };
}

const KybApp = forwardRef(function KybApp({ toast }, ref) {
  const [state, setState, sRef] = useRefState(bootState);
  function commit(next) {
    setState(next);
    saveState(next);
    return next;
  }
  const patch = (fn) => commit(fn(sRef.current));

  /* ---------- Account setup hand-off ---------- */
  const [accountCountry, setAccountCountry] = useState(null);   // country of incorporation from account setup (if we support it)
  const [accountBizName, setAccountBizName] = useState("");     // the lookup then only asks for the registration number
  useImperativeHandle(ref, () => ({
    setAccountCountry(code) {
      const c = COUNTRIES.filter((x) => x.code === code)[0];
      if (!c) return;                // not an operating country we support yet: the person picks one
      setAccountCountry(c);
      patch((s) => ({ ...s, countryChosen: true, selectedCountry: c }));
    },
    setAccountBusiness(name) {
      setAccountBizName((name || "").trim());
    }
  }));

  /* ---------- Per-step view state ---------- */
  // the people list is redrawn at set moments (opening the step, adding/removing people,
  // KYC actions); in between, cards keep what they showed and new people appear on redraw
  const [renderGen, setRenderGen] = useState(0);
  const [shownIds, setShownIds] = useState(() => sRef.current.people.map((p) => p.id));
  const rerenderPeople = () => {
    setRenderGen((g) => g + 1);
    setShownIds(sRef.current.people.map((p) => p.id));
  };
  const [step4Errors, setStep4Errors] = useState(null);
  const clearStep4Errors = () => setStep4Errors(null);
  const [profileDraft, setProfileDraft] = useState({ address: DEFAULT_BUSINESS.address, tradingName: "", website: "" });
  const [sector, setSector] = useState("Financial Technology & Payments");
  const [uploading, setUploading] = useState({});
  const [bars, setBars] = useState({});
  const [docNamed, setDocNamed] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [scenario, setScenario] = useState("happy");
  const [scenarioOpen, setScenarioOpen] = useState(false);

  /* ---------- Step Progression ---------- */
  function updateDocsView(docs) {
    setUploading({});
    setDocNamed((n) => {
      const next = { ...n };
      Object.keys(docs).forEach((k) => { if (docs[k]) next[k] = true; });
      return next;
    });
  }

  function showStep(num) {
    if (num < 1 || num > 6) return;
    const s = patch((s) => ({ ...s, step: num, furthest: num > s.furthest ? num : s.furthest }));
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (num === 3) {
      const b = s.business;
      setProfileDraft({ address: b.address, tradingName: b.tradingName || "", website: b.website || "" });
    }
    if (num === 4) rerenderPeople();
    if (num === 5) updateDocsView(s.docs);
  }

  function applyScenario(key) {
    const { s, msg } = scenarioState(key, sRef.current);
    commit(s);
    if (msg) toast(msg);
    showStep(s.step);
  }

  useEffect(() => {
    showStep(sRef.current.step || 1);
    const params = new URLSearchParams(window.location.search);
    const sc = params.get("scenario");
    if (sc) {
      setScenario(sc);
      applyScenario(sc);
    }
    if (sc || params.has("reset") || params.has("flow")) history.replaceState(null, "", window.location.pathname);
  }, []);

  /* ---------- Step 1: country ---------- */
  const countryBtn = useRef(null);
  const countryModal = useModal();
  const [countryChange, setCountryChange] = useState(null);
  const pendingCountry = useRef(null);
  const keepCountryBtn = useRef(null);

  function commitCountry(c) {
    patch((s) => ({ ...s, countryChosen: true, selectedCountry: c }));
  }
  function askCountryChange(c) {
    pendingCountry.current = c;
    setCountryChange({ from: sRef.current.selectedCountry, to: c });
    countryModal.show();
    setTimeout(() => keepCountryBtn.current && keepCountryBtn.current.focus(), 250);
  }
  function resolveCountryChange(change) {
    countryModal.hide();
    const c = pendingCountry.current;
    if (change && c) {
      commitCountry(c);
      toast("Country changed to " + c.name);
    } else {
      setTimeout(() => countryBtn.current && countryBtn.current.focus(), 230);
    }
    pendingCountry.current = null;
  }

  /* ---------- Step 2: lookup ---------- */
  function applyRegistryMatch(m) {
    patch((s) => ({
      ...s,
      business: { ...s.business, source: "registry", legalName: m.name, regNumber: m.regNo, bizType: m.type, sector: m.sector, address: m.addr },
      people: !s.people || s.people.length === 0 ? defaultPeople(s.selectedCountry ? s.selectedCountry.code : "GB") : s.people
    }));
  }
  function confirmManual(m) {
    patch((s) => ({
      ...s,
      business: { ...s.business, source: "manual", legalName: m.name, regNumber: m.reg, bizType: m.type, sector: m.sector, address: m.address },
      people: !s.people || s.people.length === 0
        ? [{ id: "p1", name: "Primary Executive", role: "Representative", share: 60, email: "executive@company.com", country: s.selectedCountry ? s.selectedCountry.code : "GB", kyc: "not_started" }]
        : s.people
    }));
    toast("Manual business entry recorded.");
    showStep(3);
  }

  /* ---------- Step 4: people ---------- */
  const addBen = useRef(null);
  const removeModal = useModal();
  const [removeTarget, setRemoveTarget] = useState({ id: null, name: "Adebayo Okafor" });
  const kycModal = useModal();
  const [kycInfo, setKycInfo] = useState({ approved: true, name: "Person Name", sub: "Identity and biometric checks confirmed via verification rails.", role: "Director", email: "name@domain.com", rail: "Sumsub Automated Biometrics" });

  const patchPerson = (id, fields) => patch((s) => ({ ...s, people: s.people.map((p) => (p.id === id ? { ...p, ...fields } : p)) }));

  const peopleActions = {
    setShare(id, share) {
      patchPerson(id, { share });
      clearStep4Errors();
    },
    setEmail(id, email) {
      patchPerson(id, { email });
      clearStep4Errors();
    },
    setField(id, key, value) {
      patchPerson(id, { [key]: value });
    },
    addShares(p) {
      patchPerson(p.id, { isShareholder: true, share: 0 });
      rerenderPeople();
    },
    removeShares(p) {
      patchPerson(p.id, { isShareholder: false, share: 0 });
      rerenderPeople();
      clearStep4Errors();
      toast(p.name + " marked as not a shareholder");
    },
    askRemove(p) {
      setRemoveTarget({ id: p.id, name: p.name });
      removeModal.show();
    },
    kycAction(p, act) {
      if (act === "copy-link") {
        const url = "https://verify.qwid.com/idv?id=" + p.id + "&role=" + encodeURIComponent(p.role);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).catch(() => {});
        }
        toast("Verification link copied: " + url);
      } else if (act === "send-email" || act === "send-verification") {
        patchPerson(p.id, { kyc: "in_progress" });
        toast("Verification link emailed to " + (p.email || p.name));
        rerenderPeople();
      } else if (act === "resend-verification") {
        patchPerson(p.id, { kyc: "in_progress" });
        toast("Verification reminder resent to " + (p.email || p.name));
        rerenderPeople();
      } else if (act === "view-status") {
        showKycStatus(p);
      }
    },
    openAddBeneficiary(role) {
      addBen.current.open(role);
    },
    autoBalance: autoBalanceShares
  };

  function showKycStatus(p) {
    const approved = (p.kyc === "approved");
    const c = sRef.current.selectedCountry || COUNTRIES[0];
    setKycInfo({
      approved,
      name: p.name,
      role: p.role,
      email: p.email || "No email on record",
      rail: (c.providers ? c.providers[0] : "Sumsub") + " Identity Rails",
      sub: approved
        ? "Identity and biometric screening verified and confirmed."
        : "Verification invite delivered; waiting for biometric submission."
    });
    kycModal.show();
  }

  function confirmRemove() {
    if (!removeTarget.id) return;
    const id = removeTarget.id;
    patch((s) => ({ ...s, people: s.people.filter((x) => x.id !== id) }));
    setRemoveTarget((t) => ({ ...t, id: null }));
    rerenderPeople();
    clearStep4Errors();
    removeModal.hide();
    toast("Person removed.");
  }
  function cancelRemove() {
    setRemoveTarget((t) => ({ ...t, id: null }));
    removeModal.hide();
  }

  function autoBalanceShares() {
    const s = sRef.current;
    let people = s.people.map((p) => ({ ...p }));
    // only people who actually hold shares get rebalanced
    let naturalHolders = people.filter((p) => p.role !== "Corporate" && holdsShares(p));
    if (naturalHolders.length === 0) {
      const firstPerson = people.filter((p) => p.role !== "Corporate")[0];
      if (firstPerson) {
        firstPerson.isShareholder = true;
        naturalHolders = [firstPerson];
      }
    }

    // 1. Ensure Representative exists
    const hasRep = people.some((p) => p.role === "Representative");
    if (!hasRep && naturalHolders.length > 0) {
      naturalHolders[0].role = "Representative";
    }

    // 2. Adjust shares
    if (naturalHolders.length === 1) {
      naturalHolders[0].share = 55;
    } else if (naturalHolders.length >= 2) {
      naturalHolders[0].share = 50;
      naturalHolders[1].share = 25;
      for (let i = 2; i < naturalHolders.length; i++) naturalHolders[i].share = 0;
    } else {
      people = defaultPeople(s.selectedCountry ? s.selectedCountry.code : "GB");
    }

    commit({ ...s, people });
    rerenderPeople();
    clearStep4Errors();
    toast("Shares auto-balanced to satisfy compliance rules");
  }

  function validateStep4() {
    const chk = checklist(sRef.current.people);
    const errors = [];
    if (!chk.hasRep) {
      errors.push(<>Missing Director / Representative: At least one person must be assigned as a <strong>Director</strong> or <strong>Representative</strong>.</>);
    }
    if (!chk.shareValid) {
      errors.push("Shareholding Requirement: " + chk.desc + ". Please adjust percentages or click 'Auto-balance' below.");
    }
    if (errors.length > 0) {
      setStep4Errors(errors);
      return false;
    }
    setStep4Errors(null);
    return true;
  }

  // Always advance to Step 5 while showing any compliance notice
  function step4Continue() {
    const valid = validateStep4();
    if (!valid) toast("Compliance requirements noted. Advancing to documents...");
    showStep(5);
  }

  /* ---------- Step 5: documents ---------- */
  const sdkModal = useModal();
  const [sdkStatus, setSdkStatus] = useState("Detecting document edges…");
  const [sdkDone, setSdkDone] = useState(false);
  const sdkTicker = useRef(null);

  function triggerDocUpload(k) {
    setUploading((u) => ({ ...u, [k]: true }));
    setBars((b) => ({ ...b, [k]: "0%" }));
    setTimeout(() => setBars((b) => ({ ...b, [k]: "65%" })), 150);
    setTimeout(() => setBars((b) => ({ ...b, [k]: "100%" })), 450);
    setTimeout(() => {
      const s = patch((s) => ({ ...s, docs: { ...s.docs, [k]: true } }));
      updateDocsView(s.docs);
      toast("Uploaded & verified.");
    }, 700);
  }
  function removeDoc(k) {
    const s = patch((s) => ({ ...s, docs: { ...s.docs, [k]: false } }));
    updateDocsView(s.docs);
    toast("Document removed.");
  }
  function launchSdkModal() {
    const c = sRef.current.selectedCountry || COUNTRIES[0];
    const msgs = [
      "Detecting document edges…",
      "Reading certificate of incorporation…",
      "Checking memorandum & articles…",
      "Verifying proof of address with " + c.providers[0] + "…"
    ];
    let i = 0;
    setSdkStatus(msgs[0]);
    setSdkDone(false);
    clearInterval(sdkTicker.current);
    sdkTicker.current = setInterval(() => {
      i = (i + 1) % msgs.length;
      setSdkStatus(msgs[i]);
    }, 1400);
    sdkModal.show();
  }
  function completeSdkSession() {
    clearInterval(sdkTicker.current);
    setSdkDone(true);
    setSdkStatus("All required documents captured");
    setTimeout(() => {
      const s = patch((s) => ({ ...s, docs: { ...s.docs, coi: true, moa: true, poa: true } }));
      updateDocsView(s.docs);
      sdkModal.hide();
      toast("Guided upload finished. 3 documents verified.");
    }, 900);
  }
  useEffect(() => () => clearInterval(sdkTicker.current), []);

  /* ---------- Step 6: compliance & submission ---------- */
  const successModal = useModal();
  const [success, setSuccess] = useState({ refCode: "KYB_794021", timeframe: "24 – 48 hours", rails: "Sumsub Automated Engine", bizName: "Northbridge Payments Ltd" });
  const [copied, setCopied] = useState(false);
  const doneAppBtn = useRef(null);

  function setCompliance(key, value) {
    patch((s) => ({ ...s, compliance: { ...s.compliance, [key]: value } }));
  }
  function submitApplication() {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      const s = sRef.current;
      const isEdd = (s.compliance.pep === "yes" || s.compliance.sanctions === "yes");
      setSuccess({
        refCode: "KYB_" + Math.floor(100000 + Math.random() * 900000),
        timeframe: isEdd ? "48 – 72 hours (EDD)" : "24 – 48 hours",
        rails: "via " + s.selectedCountry.providers[0],
        bizName: s.business.legalName
      });
      setCopied(false);
      successModal.show();
      setTimeout(() => doneAppBtn.current && doneAppBtn.current.focus(), 300);
    }, 1100);
  }
  const copyTimer = useRef(null);
  function copyRefCode() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(success.refCode).catch(() => {});
    }
    setCopied(true);
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1800);
  }
  function onDoneApp() {
    patch((s) => ({ ...s, submitted: true, submittedAt: Date.now(), refCode: success.refCode, turnaround: success.timeframe, furthest: 6 }));
    goToDashboard();
  }

  /* ---------- Finish later: save progress and exit to the dashboard ---------- */
  const laterModal = useModal();
  const [later, setLater] = useState({ stepName: "People & Shareholders", items: [] });
  const laterGoBtn = useRef(null);

  function pendingItems() {
    const s = sRef.current;
    const items = [];
    if (s.furthest >= 4 || s.step >= 4) {
      s.people.forEach((p) => {
        if (p.kyc === "approved") return;
        const what = p.role === "Corporate" ? "company check" : "identity check";
        items.push({ tone: p.kyc === "in_progress" ? "progress" : "idle", text: <><strong>{p.name}</strong>{" — " + what + " " + (p.kyc === "in_progress" ? "in progress" : "not started")}</> });
      });
    }
    if (s.furthest >= 5 || s.step >= 5) {
      const missing = ["coi", "moa", "poa"].filter((k) => !s.docs[k]).length;
      if (missing) items.push({ tone: "idle", text: <><strong>{missing + " required document" + (missing > 1 ? "s" : "")}</strong> to upload</> });
    }
    const left = [];
    for (let n = Math.max(s.step, 1); n <= 6; n++) left.push(stepTitle(n));
    if (left.length) items.push({ tone: "idle", text: <>Finish <strong>{left.join(", ")}</strong>, then submit</> });
    return items;
  }
  function openFinishLater() {
    setLater({ stepName: stepTitle(sRef.current.step), items: pendingItems() });
    laterModal.show();
    setTimeout(() => laterGoBtn.current && laterGoBtn.current.focus(), 250);
  }
  function goToDashboard() {
    commit({ ...sRef.current, savedAt: Date.now() });
    window.location.href = DASHBOARD_URL;
  }

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape" && !laterModal.hidden) laterModal.hide();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });

  /* ---------- Scenario menu ---------- */
  useEffect(() => {
    const close = () => setScenarioOpen(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  // Start again (after submitting): start over fresh from Get started
  function resetOnboarding() {
    try { localStorage.removeItem(STORE_KEY); localStorage.removeItem(SETUP_KEY); } catch (e) {}
    window.location.href = "index.html";
  }
  // Start completely fresh, back on the Get started (sign-up) screen
  function resetToSignup() {
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    window.location.href = "index.html";
  }

  /* ---------- Render ---------- */
  const step = state.step;
  const furthest = state.furthest;
  const back = () => showStep(step - 1);

  return (
    <>
      <div className="app" id="kybApp">
        {/* ───────────────────────── SIDEBAR ───────────────────────── */}
        <aside className="sidebar">
          {/* Top-Left Scenario Switcher Icon */}
          <div className="sidebar-top-action">
            <button
              type="button"
              className="btn-scenario-trigger"
              id="scenarioTriggerBtn"
              title="Switch Scenarios"
              aria-label="Switch scenario"
              onClick={(e) => { e.stopPropagation(); setScenarioOpen((o) => !o); }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="8" y1="6" x2="21" y2="6"></line>
                <line x1="8" y1="12" x2="21" y2="12"></line>
                <line x1="8" y1="18" x2="21" y2="18"></line>
                <line x1="3" y1="6" x2="3.01" y2="6"></line>
                <line x1="3" y1="12" x2="3.01" y2="12"></line>
                <line x1="3" y1="18" x2="3.01" y2="18"></line>
              </svg>
            </button>
            {" "}
            <div className="scenario-popover" id="scenarioDropdown" hidden={!scenarioOpen}>
              <div className="scenario-popover-title">Test Scenarios</div>
              {SCENARIOS.map((sc) => (
                <Fragment key={sc.key}>
                  {" "}
                  <button
                    type="button"
                    className={"scenario-popover-item" + (scenario === sc.key ? " is-selected" : "")}
                    data-scenario={sc.key}
                    onClick={() => { setScenario(sc.key); applyScenario(sc.key); setScenarioOpen(false); }}
                  >
                    {sc.label}
                  </button>
                </Fragment>
              ))}
              {" "}
              <div className="scenario-popover-sep"></div>
              {" "}
              <button type="button" className="scenario-popover-item scenario-popover-item--reset" id="btnResetOnboarding" onClick={resetToSignup}>Reset onboarding (start fresh)</button>
              {" "}
              <div className="scenario-popover-sep"></div>
              {" "}
              <button type="button" className="scenario-popover-item scenario-popover-item--view" id="btnMobileView" onClick={() => { window.location.href = "mobile"; }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M11 18.5h2" /></svg>
                {" "}
                <span id="btnMobileViewLabel">Mobile view</span>
              </button>
              {" "}
              <a className="scenario-popover-item scenario-popover-item--view" href="design-system">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3 9 5-9 5-9-5 9-5z" /><path d="m3 13 9 5 9-5" /></svg>
                {" "}
                <span>Design system</span>
              </a>
            </div>
          </div>

          <ol className="stepper" id="stepperList">
            {STEPS.map((s) => (
              <li
                key={s.n}
                className={"step" + (s.n === step ? " is-active" : "") + (s.n < step ? " is-done" : "")}
                data-step-nav={s.n}
                onClick={() => { if (s.n <= sRef.current.furthest) showStep(s.n); }}
              >
                <span className="step-dot">{s.n}</span>
                {" "}
                <span className="step-text"><span className="step-title">{s.title}</span> <span className="step-sub">{s.sub}</span></span>
              </li>
            ))}
          </ol>

          <div className="sidebar-art"><img src="assets/globe%20img.png" alt="" aria-hidden="true" /></div>
        </aside>

        {/* ───────────────────────── MAIN ───────────────────────── */}
        <main className="main">
          <header className="topbar">
            <NativeBack />
            <a className="logo" href="#" aria-label="QWID by Blinqpay">
              <img src="assets/Coloured.png" alt="QWID by Blinqpay" width="1700" height="628" />
            </a>
            {" "}
            <p className="account">Already have an account? <a href="#">Sign in</a></p>
            {" "}
            {/* mobile app bar only */}
            <button type="button" className="m-later" id="btnMobileLater" onClick={openFinishLater}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              {" "}
              Finish later
            </button>
            <NativeTitle />
          </header>

          {/* Mobile progress (replaces the sidebar stepper on small screens) */}
          <section className="m-progress" aria-label="Onboarding progress">
            <div className="m-progress-main">
              <span className="m-ring" aria-hidden="true">
                <svg viewBox="0 0 64 64">
                  <defs>
                    <linearGradient id="mRingGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#5BC0FF" />
                      <stop offset="100%" stopColor="#0078E0" />
                    </linearGradient>
                  </defs>
                  <circle className="m-ring-track" cx="32" cy="32" r="27" />
                  <circle className="m-ring-fill" id="mRingFill" cx="32" cy="32" r="27" style={{ strokeDasharray: RING_LEN, strokeDashoffset: RING_LEN * (1 - step / 6) }} />
                </svg>
                {" "}
                <span className="m-ring-v"><span id="mRingStep">{step}</span><small>/6</small></span>
              </span>
              {" "}
              <span className="m-progress-text" aria-live="polite">
                <span className="m-progress-eyebrow">Step <span id="mStepNum">{step}</span> of 6</span>
                {" "}
                <span className="m-progress-title" id="mStepTitle">{stepTitle(step)}</span>
                {" "}
                <span className="m-progress-next">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14" />
                    <path d="m13 6 6 6-6 6" />
                  </svg>
                  {" "}
                  <span id="mStepNext">
                    {step < 6 ? <>Up next: <strong>{stepTitle(step + 1)}</strong></> : <>Last step: <strong>review &amp; submit</strong></>}
                  </span>
                </span>
              </span>
            </div>
            {/* one segment per step; finished steps can be tapped to jump back */}
            <div className="m-segs" id="mSegs">
              {STEPS.map((s) => (
                <Fragment key={s.n}>
                  {s.n > 1 ? " " : null}
                  <button
                    type="button"
                    className={"m-seg" + (s.n < step ? " is-done" : "") + (s.n === step ? " is-current" : "")}
                    data-seg={s.n}
                    aria-label={"Step " + s.n + ": " + s.title}
                    disabled={s.n > furthest || s.n === step}
                    onClick={() => { if (s.n <= sRef.current.furthest) showStep(s.n); }}
                  ></button>
                </Fragment>
              ))}
            </div>
          </section>

          <StepCountry
            state={state}
            hidden={step !== 1}
            accountCountry={accountCountry}
            btnRef={countryBtn}
            onCommit={commitCountry}
            onAskChange={askCountryChange}
            onContinue={() => { if (sRef.current.countryChosen && sRef.current.selectedCountry) showStep(2); }}
            onLater={openFinishLater}
          />
          <StepLookup
            state={state}
            hidden={step !== 2}
            accountBizName={accountBizName}
            onApplyMatch={applyRegistryMatch}
            onConfirmManual={confirmManual}
            onBack={back}
            onContinue={() => showStep(3)}
            onLater={openFinishLater}
          />
          <StepProfile
            business={state.business}
            hidden={step !== 3}
            draft={profileDraft}
            onDraft={setProfileDraft}
            sector={sector}
            onSector={setSector}
            onBack={back}
            onContinue={() => showStep(4)}
            onLater={openFinishLater}
          />
          <StepPeople
            state={state}
            hidden={step !== 4}
            renderGen={renderGen}
            shownIds={shownIds}
            errors={step4Errors}
            actions={peopleActions}
            onBack={back}
            onContinue={step4Continue}
            onLater={openFinishLater}
          />
          <StepDocuments
            docs={state.docs}
            uploading={uploading}
            bars={bars}
            named={docNamed}
            hidden={step !== 5}
            onUpload={triggerDocUpload}
            onRemove={removeDoc}
            onLaunchSdk={launchSdkModal}
            onBack={back}
            onContinue={() => showStep(6)}
            onLater={openFinishLater}
          />
          <StepCompliance
            state={state}
            hidden={step !== 6}
            submitting={submitting}
            onCompliance={setCompliance}
            onBack={back}
            onSubmit={submitApplication}
            onLater={openFinishLater}
          />
        </main>
      </div>

      {/* ───────────────────── MODALS ───────────────────── */}
      <AddBeneficiaryModal
        ref={addBen}
        selectedCountry={state.selectedCountry}
        onSave={(p) => patch((s) => ({ ...s, people: s.people.concat(p) }))}
        onDone={() => { rerenderPeople(); clearStep4Errors(); toast("Beneficiary saved to company cap table."); }}
      />
      <RemoveConfirmModal modal={removeModal} name={removeTarget.name} onCancel={cancelRemove} onConfirm={confirmRemove} />
      <SdkModal modal={sdkModal} status={sdkStatus} done={sdkDone} onClose={() => sdkModal.hide()} onComplete={completeSdkSession} />
      <KycStatusModal modal={kycModal} info={kycInfo} onClose={() => kycModal.hide()} />
      <SubmissionSuccessModal
        modal={successModal}
        info={success}
        copied={copied}
        doneRef={doneAppBtn}
        onCopy={copyRefCode}
        onStartAgain={resetOnboarding}
        onDone={onDoneApp}
      />
      <FinishLaterModal
        modal={laterModal}
        stepName={later.stepName}
        items={later.items}
        goRef={laterGoBtn}
        onStay={() => laterModal.hide()}
        onGo={goToDashboard}
      />
      <CountryChangeModal
        modal={countryModal}
        change={countryChange}
        accountCountry={accountCountry}
        keepRef={keepCountryBtn}
        onChange={() => resolveCountryChange(true)}
        onKeep={() => resolveCountryChange(false)}
      />
    </>
  );
});

export default KybApp;
