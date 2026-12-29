/* ============================================================
   QWID Dashboard — reads the saved onboarding state and shows
   where the business is in verification.
   ============================================================ */

import { useLayoutEffect, useRef, useState } from "react";
import { useNativeShell } from "../lib/NativeNav";
import { useToasts } from "../lib/useToasts";
import { DashboardFlag } from "../shared/flags";

const STORE_KEY = "qwid_kyb_app_v4"; // shared with the onboarding flow

const STEPS = [
  { n: 1, title: "Country",               sub: "Operation & routing" },
  { n: 2, title: "Business lookup",       sub: "Registry or manual" },
  { n: 3, title: "Business profile",      sub: "Review & confirm" },
  { n: 4, title: "People & shareholders", sub: "Directors & UBOs" },
  { n: 5, title: "Documents",             sub: "Corporate records" },
  { n: 6, title: "Compliance",            sub: "PEP, sanctions & submit" }
];

const CURRENCIES = {
  NGN: { sym: "₦", flag: "NG", perUsd: 1550 },
  USD: { sym: "$", flag: "US", perUsd: 1 }
};

// rough minutes each step takes, used for the "time left" hint
const STEP_MINUTES = [1, 2, 1, 3, 2, 1];
const RING_C = 2 * Math.PI * 23;

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}
function saveState(s) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) {}
}

function timeAgo(ts) {
  if (!ts) return "";
  const s = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return m + " min ago";
  const h = Math.round(m / 60);
  if (h < 24) return h + (h === 1 ? " hour ago" : " hours ago");
  const d = Math.round(h / 24);
  return d + (d === 1 ? " day ago" : " days ago");
}

function initials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "Q";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function pendingFor(st) {
  const out = [];
  if (!st) return out;
  if ((st.furthest || 1) >= 4 && st.people) {
    st.people.forEach((p) => {
      if (p.kyc === "approved") return;
      out.push({
        id: p.id,
        name: p.name,
        role: p.role === "Corporate" ? "Corporate shareholder" : p.role,
        status: p.kyc === "in_progress" ? "progress" : "idle",
        label: p.role === "Corporate"
          ? (p.kyc === "in_progress" ? "Company check in progress" : "Company check not started")
          : (p.kyc === "in_progress" ? "Identity check in progress" : "Identity check not started")
      });
    });
  }
  return out;
}

function goToStep(n) {
  const st = loadState();
  if (st) {
    st.step = n;
    saveState(st);
  }
  window.location.href = "index.html?flow=1";
}

function fmt(n, dp) {
  return n.toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp });
}

const CHECK = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>;
const LOCK = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>;
const ACTION_LOCK = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

function RemindButton({ name, onSent }) {
  const [sent, setSent] = useState(false);
  return (
    <button
      type="button"
      className={"db-wait-btn" + (sent ? " is-sent" : "")}
      data-remind={name}
      disabled={sent}
      onClick={() => { setSent(true); onSent(name); }}
    >
      {sent ? "Sent" : "Send reminder"}
    </button>
  );
}

function Wallet({ flag, code, sym, acct, lockText }) {
  return (
    <article className="db-wallet">
      <div className="db-wallet-top"><span className="db-flag" data-flag={flag}><DashboardFlag code={flag} /></span><span className="db-wallet-code">{code}</span></div>
      <div className="db-wallet-bal"><sup>{sym}</sup>0.00</div>
      {/* accounts go live after compliance approval */}
      <div className="db-wallet-acct is-locked" data-acct={acct}>{LOCK}<span>{lockText}</span></div>
    </article>
  );
}

export default function DashboardApp() {
  const [st] = useState(loadState);
  const [toasts, toast] = useToasts(2800);
  useNativeShell();

  const [pendingOpen, setPendingOpen] = useState(false);
  const [conv, setConv] = useState({ from: "NGN", to: "USD", flipped: false });
  const [amount, setAmount] = useState("");

  const submitted = !!(st && st.submitted);
  const started = !!st;
  const furthest = st ? Math.min(6, Math.max(1, st.furthest || st.step || 1)) : 1;
  const current = STEPS[furthest - 1];
  const minsLeft = STEP_MINUTES.slice(furthest - 1).reduce((a, b) => a + b, 0);

  /* ---------- Greeting & identity ---------- */
  const b = st && st.business ? st.business : null;
  const greetName = b ? (b.tradingName || b.legalName) : "";

  /* ---------- Onboarding milestone: progress ring (completed steps out of six) ---------- */
  const done = submitted ? 6 : furthest - 1;
  const ringRef = useRef(null);
  useLayoutEffect(() => {
    const fill = ringRef.current;
    fill.style.strokeDasharray = RING_C.toFixed(2);
    fill.style.strokeDashoffset = RING_C.toFixed(2);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        // a sliver of progress on step 1 so the ring never looks broken
        const frac = Math.max(done / 6, started ? 0.04 : 0);
        fill.style.strokeDashoffset = (RING_C * (1 - frac)).toFixed(2);
      });
    });
  }, []);

  let eyebrow, title, sub, ctaLabel;
  if (submitted) {
    eyebrow = "Submitted · In review";
    title = "We’re reviewing your application";
    sub = <>Ref <strong>{st.refCode || "—"}</strong>{" · reply within " + (st.turnaround || "24 – 48 hours")}</>;
    ctaLabel = "View application";
  } else if (!started) {
    eyebrow = "Business verification";
    title = "Verify your business to start transacting";
    sub = "About " + minsLeft + " min · save and return any time";
    ctaLabel = "Start";
  } else {
    eyebrow = "Business verification · " + (done ? Math.round((done / 6) * 100) + "% done" : "Just started");
    title = <>Pick up at <span className="db-onb-hl">{current.title}</span></>;
    sub = <>{"About " + minsLeft + " min left" + (st.savedAt ? " " : "")}{st.savedAt ? <span className="db-onb-muted">{"· saved " + timeAgo(st.savedAt)}</span> : null}</>;
    ctaLabel = "Continue";
  }

  // pending checks sit behind a small inline toggle
  const pending = submitted ? [] : pendingFor(st);
  let docsMissing = 0;
  if (st && !submitted && (st.furthest || 1) >= 5 && st.docs) {
    docsMissing = ["coi", "moa", "poa"].filter((k) => !st.docs[k]).length;
  }
  const rowCount = pending.length + (docsMissing ? 1 : 0);

  function onLocked(e) {
    e.preventDefault();
    toast(st && st.submitted
      ? "Available once your application is approved."
      : "Finish your business verification to unlock this.");
  }

  function onContinue(e) {
    const s = loadState();
    if (s && !s.submitted) {
      e.preventDefault();
      goToStep(Math.min(6, Math.max(1, s.furthest || s.step || 1)));
    }
    // submitted: open the application on its final step
    if (s && s.submitted) {
      e.preventDefault();
      goToStep(6);
    }
  }

  /* ---------- Currency converter ---------- */
  const f = CURRENCIES[conv.from], t = CURRENCIES[conv.to];
  const amt = parseFloat(amount.replace(/[^0-9.]/g, "")) || 0;
  const out = (amt / f.perUsd) * t.perUsd;

  const lockText = st && st.submitted ? "Activates after review" : "Activates after verification";

  return (
    <>
      <div className="db-app">
        {/* ───────────── Sidebar ───────────── */}
        <aside className="db-side">
          <a className="db-logo" href="dashboard.html" aria-label="QWID dashboard">
            <img src="assets/Coloured.png" alt="QWID by Blinqpay" width="1700" height="628" />
          </a>
          {" "}
          <nav className="db-nav" aria-label="Main">
            <a className="db-nav-item is-active" href="dashboard.html" aria-current="page">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
              {" "}
              Dashboard
            </a>
            {" "}
            <a className="db-nav-item" href="#" data-locked="" onClick={onLocked}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3 10h18" /></svg>
              {" "}
              Accounts
            </a>
            {" "}
            <a className="db-nav-item" href="#" data-locked="" onClick={onLocked}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7" /><path d="M18 14.5a6.5 6.5 0 0 1 3.5 5.5" /></svg>
              {" "}
              Recipients
            </a>
            {" "}
            <a className="db-nav-item" href="#" data-locked="" onClick={onLocked}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M9 13h6" /><path d="M9 17h4" /></svg>
              {" "}
              Transactions
            </a>
            {" "}
            <a className="db-nav-item" href="#" data-locked="" onClick={onLocked}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 7h13l-3-3" /><path d="M17 17H4l3 3" /></svg>
              {" "}
              Trade
            </a>
            {" "}
            <a className="db-nav-item" href="#" data-locked="" onClick={onLocked}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13" /><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" /><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5" /></svg>
              {" "}
              Refer &amp; Earn
            </a>
            {" "}
            <a className="db-nav-item" href="#" data-locked="" onClick={onLocked}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="10" r="3" /><path d="M6.5 18.5a6.5 6.5 0 0 1 11 0" /></svg>
              {" "}
              Profile
            </a>
          </nav>
        </aside>

        {/* ───────────── Main ───────────── */}
        <div className="db-main">
          <header className="db-top">
            <a className="db-top-logo" href="dashboard.html" aria-label="QWID dashboard">
              <img src="assets/Coloured.png" alt="QWID by Blinqpay" width="1700" height="628" />
            </a>
            {" "}
            <label className="db-search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7.5" /><path d="m20.5 20.5-4.2-4.2" /></svg>
              {" "}
              <input type="search" placeholder="Search" aria-label="Search" />
            </label>
            {" "}
            <div className="db-top-right">
              <a
                className="db-rates"
                href="#"
                id="dbRatesLink"
                onClick={(e) => { e.preventDefault(); toast("Today’s rate: $1 = ₦" + fmt(CURRENCIES.NGN.perUsd, 2)); }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M14.8 9.2A3 3 0 0 0 12 8c-1.7 0-3 .9-3 2s1.3 1.7 3 2 3 .9 3 2-1.3 2-3 2a3 3 0 0 1-2.8-1.2" /><path d="M12 6v2" /><path d="M12 16v2" /></svg>
                {" "}
                Check our rates
              </a>
              {" "}
              <span className="db-notif-count" aria-label="2 notifications">2</span>
              {" "}
              <button type="button" className="db-icon-btn" aria-label="Notifications">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></svg>
              </button>
              {" "}
              <span className="db-avatar" id="dbAvatar">{greetName ? initials(b.legalName || greetName) : "Q"}</span>
            </div>
          </header>

          <main className="db-content">
            <div className="db-greet-row">
              <h1 className="db-greet">Hi, <span id="dbGreetName">{greetName || "there"}</span></h1>
              <div className="db-carousel" aria-hidden="true">
                <button type="button" className="db-circle-btn" tabIndex="-1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg></button>
                {" "}
                <button type="button" className="db-circle-btn" tabIndex="-1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg></button>
              </div>
            </div>

            {/* Onboarding milestone */}
            <section className={"db-onb" + (submitted ? " is-review" : "")} id="dbOnboarding" aria-labelledby="dbOnbTitle">
              <div className="db-onb-row">
                <div className="db-onb-ring" aria-hidden="true">
                  <svg viewBox="0 0 56 56">
                    <defs>
                      <linearGradient id="dbRingGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#5BC0FF" />
                        <stop offset="100%" stopColor="#0078E0" />
                      </linearGradient>
                    </defs>
                    <circle className="db-ring-track" cx="28" cy="28" r="23" />
                    <circle className="db-ring-fill" id="dbRingFill" cx="28" cy="28" r="23" ref={ringRef} />
                  </svg>
                  {" "}
                  <span className="db-onb-ring-v" id="dbRingValue">
                    {submitted
                      ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                      : <>{furthest}<small>/6</small></>}
                  </span>
                </div>

                <div className="db-onb-copy">
                  <span className="db-onb-eyebrow" id="dbOnbEyebrow">{eyebrow}</span>
                  {" "}
                  <h2 className="db-onb-title" id="dbOnbTitle">{title}</h2>
                  <p className="db-onb-sub">
                    <span id="dbOnbSub">{sub}</span>
                    {" "}
                    <button
                      type="button"
                      className={"db-onb-pending-toggle" + (pendingOpen ? " is-open" : "")}
                      id="dbPendingToggle"
                      aria-expanded={String(pendingOpen)}
                      aria-controls="dbPending"
                      hidden={rowCount === 0}
                      onClick={() => setPendingOpen((o) => !o)}
                    >
                      <span className="db-onb-pending-dot"></span>
                      {" "}
                      <span id="dbPendingCount">{rowCount + (rowCount === 1 ? " pending check" : " pending checks")}</span>
                      {" "}
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                    </button>
                  </p>
                </div>

                {/* journey rail: dots joined by a line, labels on hover */}
                <ol className="db-rail" id="dbTrack" aria-label="Verification steps">
                  {STEPS.map((s) => {
                    const state = submitted || s.n < furthest ? "done" : (s.n === furthest && started ? "current" : "todo");
                    const clickable = started && !submitted && s.n <= furthest;
                    const label = s.title + (state === "done" ? " — done" : state === "current" ? " — you are here" : "");
                    const inner = <>{state === "done" ? CHECK : null}<span className="db-rail-tip">{s.title}</span></>;
                    return (
                      <li className={"db-rail-node db-rail-node--" + state} key={s.n}>
                        {clickable
                          ? <button className="db-rail-dot" type="button" data-goto={s.n} aria-label={label} onClick={() => goToStep(s.n)}>{inner}</button>
                          : <span className="db-rail-dot" aria-label={label}>{inner}</span>}
                      </li>
                    );
                  })}
                </ol>
                {" "}
                <a className={"db-btn-primary" + (submitted ? " db-btn-primary--ghost" : "")} id="dbContinueBtn" href="index.html?flow=1" onClick={onContinue}>
                  <span id="dbContinueLabel">{ctaLabel}</span>
                  {" "}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>
                </a>
              </div>

              <div className="db-onb-pending" id="dbPending" hidden={!pendingOpen || rowCount === 0}>
                <ul className="db-onb-pending-list" id="dbPendingList">
                  {pending.map((p) => (
                    <li className="db-wait" key={p.id}>
                      <span className={"db-wait-avatar db-wait-avatar--" + p.status}>{initials(p.name)}</span>
                      <span className="db-wait-text"><span className="db-wait-name">{p.name}</span><span className="db-wait-sub">{p.label}</span></span>
                      <RemindButton name={p.name} onSent={(n) => toast("Verification reminder sent to " + n)} />
                    </li>
                  ))}
                  {docsMissing ? (
                    <li className="db-wait">
                      <span className="db-wait-avatar db-wait-avatar--doc"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg></span>
                      <span className="db-wait-text"><span className="db-wait-name">{docsMissing + " required document" + (docsMissing > 1 ? "s" : "")}</span><span className="db-wait-sub">Not uploaded yet</span></span>
                      <button type="button" className="db-wait-btn" data-goto="5" onClick={() => goToStep(5)}>Upload</button>
                    </li>
                  ) : null}
                </ul>
              </div>
            </section>

            {/* Currency accounts */}
            <section className="db-wallets" aria-label="Currency accounts">
              <Wallet flag="US" code="USD" sym="$" acct="37245026" lockText={lockText} />
              <Wallet flag="GB" code="GBP" sym="£" acct="457565026" lockText={lockText} />
              <Wallet flag="EU" code="EUR" sym="€" acct="9836353435" lockText={lockText} />
              {" "}
              <button type="button" className="db-wallet db-wallet--add" data-locked="" onClick={onLocked}>
                <span className="db-add-plus"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14" /><path d="M5 12h14" /></svg></span>
                {" "}
                <span className="db-add-text">Add another currency to your account.</span>
              </button>
            </section>

            {/* Quick action + converter */}
            <div className="db-row">
              <section className="db-panel db-quick">
                <h2 className="db-panel-title">Quick Action</h2>
                <div className="db-quick-grid">
                  <button type="button" className="db-action" data-locked="" onClick={onLocked}>
                    <span className="db-action-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7" /><path d="M8 7h9v9" /></svg></span>
                    {" "}
                    <span className="db-action-lock">
                      {ACTION_LOCK}
                      {" "}
                      After verification
                    </span>
                    {" "}
                    <span className="db-action-title">Send Money</span>
                    {" "}
                    <span className="db-action-sub">Send money to 80 countries instantly</span>
                  </button>
                  {" "}
                  <button type="button" className="db-action" data-locked="" onClick={onLocked}>
                    <span className="db-action-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 7 7 17" /><path d="M16 17H7V8" /></svg></span>
                    {" "}
                    <span className="db-action-lock">
                      {ACTION_LOCK}
                      {" "}
                      After verification
                    </span>
                    {" "}
                    <span className="db-action-title">Add Money</span>
                    {" "}
                    <span className="db-action-sub">Top up your wallet using your preferred payment method.</span>
                  </button>
                </div>
              </section>

              <section className="db-panel db-conv">
                <div className="db-panel-head">
                  <h2 className="db-panel-title">Currency Converter</h2>
                  {" "}
                  <svg className="db-panel-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                </div>
                <div className="db-conv-box">
                  <label className="db-conv-field">
                    <span className="db-conv-k">Amount</span>
                    {" "}
                    <span className="db-conv-line">
                      <span className="db-conv-sym" id="dbFromSym">{f.sym}</span>
                      {" "}
                      <input type="text" inputMode="decimal" id="dbConvAmount" placeholder="0" autoComplete="off" value={amount} onChange={(e) => setAmount(e.target.value)} />
                    </span>
                    {" "}
                    <span className="db-conv-cur"><span className="db-flag db-flag--sm" id="dbFromFlag" data-flag={f.flag}><DashboardFlag code={f.flag} /></span><span id="dbFromCode">{conv.from}</span></span>
                  </label>
                  {" "}
                  <button
                    type="button"
                    className={"db-conv-swap" + (conv.flipped ? " is-flipped" : "")}
                    id="dbConvSwap"
                    aria-label="Swap currencies"
                    onClick={() => setConv((c) => ({ from: c.to, to: c.from, flipped: !c.flipped }))}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4v16" /><path d="m3 8 4-4 4 4" /><path d="M17 20V4" /><path d="m21 16-4 4-4-4" /></svg>
                  </button>
                  {" "}
                  <div className="db-conv-field">
                    <span className="db-conv-k">You get</span>
                    {" "}
                    <span className="db-conv-line">
                      <span className="db-conv-sym" id="dbToSym">{t.sym}</span>
                      {" "}
                      <span className="db-conv-out" id="dbConvOut">{amt ? fmt(out, 2) : "0"}</span>
                    </span>
                    {" "}
                    <span className="db-conv-cur"><span className="db-flag db-flag--sm" id="dbToFlag" data-flag={t.flag}><DashboardFlag code={t.flag} /></span><span id="dbToCode">{conv.to}</span></span>
                  </div>
                </div>
                <div className="db-conv-rate">
                  <span className="db-conv-k">Exchange rate</span>
                  {" "}
                  <span id="dbConvRate">{"$1 = ₦" + fmt(CURRENCIES.NGN.perUsd, 2)}</span>
                </div>
              </section>
            </div>

            {/* Recent transactions */}
            <section className="db-tx" aria-labelledby="dbTxTitle">
              <div className="db-tx-head">
                <h2 className="db-tx-title" id="dbTxTitle">Recent Transactions</h2>
                {" "}
                <a href="#" className="db-tx-all" data-locked="" onClick={onLocked}>View all</a>
              </div>
              <div className="db-tx-table-wrap">
                <table className="db-tx-table">
                  <thead>
                    <tr><th>Name</th><th>Date</th><th>Type</th><th>Status</th><th>Amount</th><th>Transaction ID</th></tr>
                  </thead>
                  <tbody>
                    <tr className="db-tx-empty-row">
                      <td colSpan="6">
                        <div className="db-tx-empty">
                          <span className="db-tx-empty-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 7h13l-3-3" /><path d="M17 17H4l3 3" /></svg></span>
                          {" "}
                          <span className="db-tx-empty-title">No transactions yet</span>
                          {" "}
                          <span className="db-tx-empty-sub" id="dbTxEmptySub">
                            {st && st.submitted
                              ? "Your payments will show here once your application is approved."
                              : "Your payments will show here once your business account is verified."}
                          </span>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </main>
        </div>
      </div>

      <div id="dbToastHost">
        {toasts.map((t) => (
          <div className={"db-toast" + (t.leaving ? " is-leaving" : "")} key={t.id}>{t.msg}</div>
        ))}
      </div>
    </>
  );
}
