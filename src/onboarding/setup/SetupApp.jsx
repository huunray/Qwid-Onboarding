/* ============================================================
   QWID — Account setup (between Get started and the business
   onboarding)

   Get started → "what happens next" pop-up →
   Business information → Email verification → Phone verification →
   Security PIN ─┬─ Set up PIN (create → confirm) ─┬─ "Your account is ready" pop-up
                 └─ Set up security questions (3) ─┘   ├─ Set up business profile (onboarding)
                                                       └─ Skip to dashboard

   Progress is kept in localStorage (never the password or PIN).
   Codes are simulated for now: any complete code verifies.
   Tab on an empty field fills it with demo data (see useTabAutofill).
   ============================================================ */

import { Fragment, forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { NativeBack, NativeTitle } from "../../lib/NativeNav";
import { useModal } from "../../lib/useModal";
import { useRefState } from "../../lib/useRefState";
import { SetupFlag } from "../../shared/flags";
import Otp from "./Otp";
import {
  ADDRESSES, CHANNELS, COUNTRIES, QUESTIONS, STEP_OF, STEP_ORDER, STEP_TITLES,
  TAKEN_EMAILS, TAKEN_LOCAL, countryBy
} from "./data";

const KEY = "qwid_setup_v1";
const RESEND_SECONDS = 30;
const RING = 2 * Math.PI * 27;
// once the business information is submitted, verification only moves forward:
// email and phone changes happen in place, not by going back
const NO_BACK = { email: true, phone: true };

/* ---------- Icons ---------- */
const ICON_CHECK = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>;
const ICON_ALERT = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>;
const ICON_PIN = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 10.4c0 5.2-7 11-7 11s-7-5.8-7-11a7 7 0 0 1 14 0Z" /><circle cx="12" cy="10.2" r="2.5" /></svg>;
const ICON_GLOBE = (
  <svg className="country-combo-globe" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18" />
    <path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18" />
  </svg>
);
const ICON_COMBO_CHEV = (
  <svg className="combo-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m6 9 6 6 6-6" />
  </svg>
);
const ICON_SEARCH = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="7.5" />
    <path d="m20.5 20.5-4.2-4.2" />
  </svg>
);
const ICON_EYE = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const ICON_BACK = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 12H5" />
    <path d="m11 18-6-6 6-6" />
  </svg>
);
const ICON_NEXT = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);
const ICON_SELECT_CHEV = (
  <svg className="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m6 9 6 6 6-6" />
  </svg>
);
const ICON_DONE = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);
const OTP_ERROR_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const CHANNEL_ICONS = {
  auto: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v3" />
      <path d="M12 18v3" />
      <path d="m5.6 5.6 2.1 2.1" />
      <path d="m16.3 16.3 2.1 2.1" />
      <path d="M3 12h3" />
      <path d="M18 12h3" />
      <path d="m5.6 18.4 2.1-2.1" />
      <path d="m16.3 7.7 2.1-2.1" />
    </svg>
  ),
  sms: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <path d="M8 10h.01" />
      <path d="M12 10h.01" />
      <path d="M16 10h.01" />
    </svg>
  ),
  whatsapp: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3 3z" />
      <path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .9a4.6 4.6 0 0 1-2.8-2.8l.9-1-1-2z" />
    </svg>
  ),
  telegram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21.5 4 2.8 11.2c-.8.3-.8 1.4 0 1.7l4.7 1.6 1.8 5.6c.2.7 1.1.9 1.6.4l2.6-2.5 4.8 3.6c.6.4 1.4.1 1.6-.6L22.9 5.3c.2-.9-.6-1.6-1.4-1.3z" />
      <path d="m7.5 14.5 10-7.5-7.3 9" />
    </svg>
  )
};
const CHANNEL_OPTIONS = [
  { value: "auto", name: "Auto-select", sub: "We’ll pick for you" },
  { value: "sms", name: "SMS", sub: "Text message" },
  { value: "whatsapp", name: "WhatsApp", sub: "WhatsApp message" },
  { value: "telegram", name: "Telegram", sub: "Telegram message" }
];

const AVAIL = {
  idle: { msg: "" },
  checking: { msg: "Checking availability…" },
  invalid: { msg: "Enter a valid email address." },
  same: { msg: "That’s the email you’re already using." },
  taken: { msg: "This email is already linked to a QWID account. Try another one." },
  available: { msg: "Email is available" }
};
function availIcon(state) {
  if (state === "checking") return <span className="acs-spin"></span>;
  if (state === "available") return ICON_CHECK;
  if (state === "idle") return null;
  return ICON_ALERT;
}

const PASSWORD_HINTS = ["", "Too weak", "Fair — add capitals or a symbol", "Good password", "Strong password"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* ---------- State ---------- */
function fresh() {
  return {
    view: "info",
    info: { country: null, name: "", email: "", postal: "", address: "", referral: "" },
    infoDone: false,
    emailVerified: false,
    phone: { dial: "", number: "" },
    phoneVerified: false,
    pin: false,
    questions: false
  };
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return Object.assign(fresh(), JSON.parse(raw));
  } catch (e) {}
  return fresh();
}
function save(st) {
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
}

/* ---------- Helpers ---------- */
function strength(pw) {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[a-z]/i.test(pw) && /\d/.test(pw)) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score++;
  return Math.max(1, score);
}
function highlight(text, words) {
  const ws = words.filter(Boolean);
  if (!ws.length) return text;
  const re = new RegExp("(" + ws.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "ig");
  return text.split(re).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}
function filterCountries(q) {
  const s = q.trim().toLowerCase();
  return COUNTRIES.filter((c) => !s || c.name.toLowerCase().indexOf(s) > -1 || c.code.toLowerCase().indexOf(s) > -1 || c.dial.indexOf(s) > -1);
}
function emailTaken(email) {
  const local = email.split("@")[0], domain = email.split("@")[1] || "";
  return TAKEN_EMAILS.indexOf(email) > -1 || TAKEN_LOCAL.indexOf(local) > -1 || /(^|\.)(qwid|blinqpay)\.com$/.test(domain);
}
function randomCode() { return String(Math.floor(100000 + Math.random() * 900000)); }
function phoneDigitsOf(v) { return v.replace(/\D/g, ""); }

/* resend countdown shared by email and phone */
function useCountdown() {
  const [left, setLeft] = useState(0);
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);
  function start() {
    let l = RESEND_SECONDS;
    clearInterval(timer.current);
    setLeft(l);
    timer.current = setInterval(() => {
      l--;
      if (l <= 0) { clearInterval(timer.current); setLeft(0); return; }
      setLeft(l);
    }, 1000);
  }
  return { disabled: left > 0, label: left > 0 ? " in 0:" + String(left).padStart(2, "0") : "", start };
}

function FieldError({ msg }) {
  if (!msg) return null;
  return <span className="acs-error">{ICON_ALERT}<span>{msg}</span></span>;
}

function BackButton({ view, onBack }) {
  return (
    <button type="button" className="btn-back" data-acs-back="" disabled={!!NO_BACK[view]} onClick={onBack}>
      {ICON_BACK}
      {" "}
      Back
    </button>
  );
}

const SetupApp = forwardRef(function SetupApp({ startActive, toast, onBackToSignup, onComplete }, ref) {
  const [st, setSt, stRef] = useRefState(load);
  function update(fn) {
    const next = setSt(fn);
    save(next);
    return next;
  }
  // the sidebar stepper / mobile ring show the state as of the last repaint
  const [painted, setPainted] = useState(() => stRef.current);
  const paintProgress = () => setPainted(stRef.current);

  /* ---------- Navigation ---------- */
  const enter = {};
  function go(view) {
    if (!STEP_OF[view]) view = "info";
    update((s) => ({ ...s, view }));
    if (enter[view]) enter[view]();
    paintProgress();
    window.scrollTo(0, 0);
  }

  function back() {
    const v = stRef.current.view;
    if (NO_BACK[v]) return;
    if (v === "info") return showSignup();
    if (v === "security") return go("phone");
    if (v === "pin") {
      if (pinStageRef.current === 2) return setPinStage(1);
      return go("security");
    }
    if (v === "questions") return go("security");
  }

  function showSignup() {
    onBackToSignup();
  }

  function stepDone(s, step) {
    if (step === "info") return s.infoDone;
    if (step === "email") return s.emailVerified;
    if (step === "phone") return s.phoneVerified;
    if (step === "security") return s.pin || s.questions;
    return false;
  }
  function stepReachable(s, step) {
    if (step === "info") return !s.infoDone;       // submitted details can't be reopened
    if (step === "email") return s.infoDone;
    if (step === "phone") return s.emailVerified;
    if (step === "security") return s.phoneVerified;
    return false;
  }

  function onStepClick(step) {
    const s = stRef.current;
    if (!stepReachable(s, step)) return;
    if (step === "email" && s.emailVerified && !s.phoneVerified) return go("phone");
    go(step);
  }

  /* ---------- Setup tools menu ---------- */
  const [menuOpen, setMenuOpen, menuOpenRef] = useRefState(false);

  // step action buttons (focused after a code is auto-filled)
  const emailNextBtn = useRef(null);
  const phoneNextBtn = useRef(null);
  const pinNextBtn = useRef(null);

  /* ---------- Business information ---------- */
  const [fields, setFields, fieldsRef] = useRefState({ name: "", email: "", postal: "", address: "", password: "", confirm: "", referral: "" });
  const [errors, setErrors] = useState({});
  const [eyes, setEyes] = useState({ acsPassword: false, acsConfirm: false });
  const F = {
    name: useRef(null), email: useRef(null), postal: useRef(null), address: useRef(null),
    password: useRef(null), confirm: useRef(null), referral: useRef(null)
  };

  function setError(key, msg) { setErrors((e) => ({ ...e, [key]: msg })); }
  function clearError(key) {
    setErrors((e) => {
      if (!(key in e)) return e;
      const n = { ...e };
      delete n[key];
      return n;
    });
  }
  const fieldCls = (base, key) => base + (errors[key] ? " has-error" : "");

  function onField(key, value) {
    setFields((f) => ({ ...f, [key]: value }));
    clearError(key);
    if (key === "address") renderSuggestions(value);
  }

  /* country of incorporation — searchable dropdown */
  const [cOpen, setCOpen, cOpenRef] = useRefState(false);
  const [cSearch, setCSearch] = useState("");
  const [cActive, setCActive] = useState(-1);
  const cBtn = useRef(null), cSearchInput = useRef(null), cList = useRef(null);
  const cVisible = filterCountries(cSearch);

  function openCountry() {
    setCOpen(true);
    setCSearch("");
    setCActive(Math.max(0, COUNTRIES.findIndex((c) => c.code === stRef.current.info.country)));
    setTimeout(() => cSearchInput.current && cSearchInput.current.focus(), 0);
  }
  function closeCountry(refocus) {
    setCOpen(false);
    if (refocus) cBtn.current.focus();
  }
  function chooseCountry(code) {
    update((s) => ({ ...s, info: { ...s.info, country: code }, phone: s.phone.number ? s.phone : { ...s.phone, dial: "" } }));  // the phone step will default to this country
    clearError("country");
    closeCountry(true);
  }
  function onCountrySearchKey(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!cVisible.length) return;
      flushSync(() => setCActive((cActive + (e.key === "ArrowDown" ? 1 : -1) + cVisible.length) % cVisible.length));
      const a = cList.current.querySelector(".is-active");
      if (a) a.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (cVisible[cActive]) chooseCountry(cVisible[cActive].code);
    } else if (e.key === "Escape") {
      closeCountry(true);
    }
  }

  /* business address — suggestions as you type */
  const [sugg, setSugg, suggRef] = useRefState({ open: false, options: [], active: -1, words: [] });
  function addressPool() {
    const list = ADDRESSES[stRef.current.info.country] || [].concat(ADDRESSES.GB, ADDRESSES.NG, ADDRESSES.US);
    return list.map((a) => ({ line: a[0], city: a[1], postal: a[2] }));
  }
  function renderSuggestions(value) {
    const q = value.trim().toLowerCase();
    if (q.length < 2) { hideSuggestions(); return; }
    const words = q.split(/\s+/);
    let options = addressPool().filter((a) => {
      const hay = (a.line + " " + a.city + " " + a.postal).toLowerCase();
      return words.every((w) => hay.indexOf(w) > -1);
    }).slice(0, 5);
    const typed = { line: value.trim(), city: "", postal: "", typed: true };
    if (!options.length) options = [typed];
    setSugg({ open: true, options, active: 0, words });
  }
  function hideSuggestions() { setSugg((s) => ({ ...s, open: false })); }
  function pickAddress(i) {
    const a = suggRef.current.options[i];
    if (!a) return;
    setFields((f) => ({ ...f, address: a.typed ? a.line : a.line + ", " + a.city, postal: a.postal ? a.postal : f.postal }));
    if (a.postal) clearError("postal");
    clearError("address");
    hideSuggestions();
  }
  function onAddressKey(e) {
    const s = suggRef.current;
    if (!s.open) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setSugg({ ...s, active: (s.active + (e.key === "ArrowDown" ? 1 : -1) + s.options.length) % s.options.length });
    } else if (e.key === "Enter") {
      e.preventDefault();
      pickAddress(s.active);
    } else if (e.key === "Escape") {
      hideSuggestions();
    }
  }

  /* password: strength + show/hide */
  const meterLevel = strength(fields.password);
  const meterText = !fields.password ? "Use 8+ characters with a letter and a number." : PASSWORD_HINTS[meterLevel];
  function toggleEye(id) { setEyes((e) => ({ ...e, [id]: !e[id] })); }

  enter.info = function () {
    const i = stRef.current.info;
    setFields((f) => ({ ...f, name: i.name, email: i.email, postal: i.postal, address: i.address, referral: i.referral }));
  };

  function validateInfo() {
    let ok = true;
    const errs = {};
    const f = fieldsRef.current;
    function fail(key, msg) { if (ok) focusField(key); ok = false; errs[key] = msg; }
    if (!stRef.current.info.country) fail("country", "Select your country of incorporation.");
    if (f.name.trim().length < 2) fail("name", "Enter your registered business name.");
    if (!EMAIL_RE.test(f.email.trim())) fail("email", "Enter a valid company email address.");
    if (f.postal.trim().length < 3) fail("postal", "Enter your postal or ZIP code.");
    if (f.address.trim().length < 5) fail("address", "Enter or choose your business address.");
    const pw = f.password;
    if (pw.length < 8 || !/[a-z]/i.test(pw) || !/\d/.test(pw)) fail("password", "Use at least 8 characters, with a letter and a number.");
    if (!f.confirm) fail("confirm", "Confirm your password.");
    else if (f.confirm !== pw) fail("confirm", "Passwords don’t match.");
    if (!ok) setErrors((e) => ({ ...e, ...errs }));
    return ok;
  }
  function focusField(key) {
    if (key === "country") { cBtn.current.focus(); return; }
    const input = F[key] && F[key].current;
    if (input) input.focus();
  }

  function submitInfo() {
    if (!validateInfo()) return;
    const f = fieldsRef.current;
    const email = f.email.trim();
    const s = update((s) => ({
      ...s,
      emailVerified: email !== s.info.email ? false : s.emailVerified,
      info: { ...s.info, name: f.name.trim(), email, postal: f.postal.trim(), address: f.address.trim(), referral: f.referral.trim() },
      infoDone: true
    }));
    if (s.emailVerified) return go(s.phoneVerified ? "security" : "phone");
    emailSent.current = false;
    go("email");
  }

  /* ---------- Email verification ---------- */
  // code → (Change email) → change → Submit → code, sent to the new address
  const emailSent = useRef(false);
  const [emailMode, setEmailMode, emailModeRef] = useRefState("code");
  const [emailPanels, setEmailPanels] = useState({ entry: false, change: true, done: true });
  const [emailBtn, setEmailBtn] = useState({ label: "Verify email", disabled: true });
  const [emailErrHidden, setEmailErrHidden] = useState(true);
  const emailOtp = useRef(null);
  const emailCountdown = useCountdown();
  const [newEmail, setNewEmail, newEmailRef] = useRefState("");
  const newEmailInput = useRef(null);
  const [avail, setAvail, availRef] = useRefState({ state: "idle", email: "" });
  const availTimer = useRef(null);

  function onEmailOtpChange(v) {
    setEmailErrHidden(true);
    if (!stRef.current.emailVerified && emailModeRef.current === "code") setEmailBtn((b) => ({ ...b, disabled: v.length !== 6 }));
  }

  enter.email = function () {
    const s = stRef.current;
    const done = s.emailVerified;
    let mode = emailModeRef.current;
    if (done) { mode = "code"; setEmailMode("code"); }
    setEmailPanels({ entry: done || mode !== "code", change: done || mode !== "change", done: !done });
    if (done) {
      setEmailBtn({ label: "Continue", disabled: false });
      return;
    }
    if (mode === "change") {
      setEmailBtn((b) => ({ ...b, label: "Submit" }));
      paintAvailability(availRef.current);
      setTimeout(() => newEmailInput.current && newEmailInput.current.focus(), 30);
      return;
    }
    setEmailBtn({ label: "Verify email", disabled: true });
    emailOtp.current.reset();
    setEmailErrHidden(true);
    if (!emailSent.current) {
      emailSent.current = true;
      emailCountdown.start();
      toast("We sent a verification code to " + s.info.email);
    }
    emailOtp.current.focus();
  };

  function onEmailNext() {
    if (stRef.current.emailVerified) return go("phone");
    if (emailModeRef.current === "change") return submitNewEmail();
    if (!/^\d{6}$/.test(emailOtp.current.value())) {      // any 6 digits verify for now
      setEmailErrHidden(false);
      emailOtp.current.invalid();
      setEmailBtn((b) => ({ ...b, disabled: true }));
      return;
    }
    emailOtp.current.valid();
    update((s) => ({ ...s, emailVerified: true }));
    setTimeout(() => { enter.email(); paintProgress(); }, 350);
  }
  function onEmailResend() {
    emailOtp.current.reset();
    setEmailErrHidden(true);
    emailCountdown.start();
    toast("A new code is on its way to " + stRef.current.info.email);
  }

  /* change email in place, with a live availability check */
  function paintAvailability(a) {
    setAvail(a);
    setEmailBtn((b) => ({ ...b, disabled: a.state !== "available" }));
  }
  function checkEmail(value) {
    clearTimeout(availTimer.current);
    const email = value.trim().toLowerCase();
    if (!email) return paintAvailability({ state: "idle", email });
    const valid = EMAIL_RE.test(email);
    paintAvailability({ state: "checking", email });
    availTimer.current = setTimeout(() => {
      if (availRef.current.email !== email) return;
      const state = !valid ? "invalid"
        : email === (stRef.current.info.email || "").toLowerCase() ? "same"
        : emailTaken(email) ? "taken" : "available";
      paintAvailability({ state, email });
    }, valid ? 650 : 500);
  }
  function onChangeEmail() {
    setEmailMode("change");
    setNewEmail("");
    setAvail({ state: "idle", email: "" });
    enter.email();
  }
  function onKeepEmail() {
    setEmailMode("code");
    enter.email();
  }
  function submitNewEmail() {
    if (availRef.current.state !== "available") return;
    update((s) => ({ ...s, info: { ...s.info, email: newEmailRef.current.trim() } }));
    setEmailMode("code");
    emailSent.current = false;                  // a fresh code goes to the new address
    enter.email();
  }

  /* ---------- Phone verification ---------- */
  const [phoneStage, setPhoneStageState, phoneStageRef] = useRefState("entry");   // entry → code → (verified); "Change phone number" reopens entry
  const [phoneChanging, setPhoneChanging, phoneChangingRef] = useRefState(false);
  const [phonePanels, setPhonePanels] = useState({ entry: false, code: true, done: true });
  const [phoneEntryText, setPhoneEntryText] = useState({
    title: "Verify your phone number",
    sub: "Enter your mobile number and choose where you’d like to receive your 6-digit code.",
    cancelHidden: true,
    current: "current number"
  });
  const [phoneCodeText, setPhoneCodeText] = useState({ to: "your phone", via: "by SMS", badge: null });
  const [phoneDoneTo, setPhoneDoneTo] = useState("Your number");
  const [phoneBtn, setPhoneBtn, phoneBtnRef] = useRefState({ label: "Send code", disabled: true });
  const [phoneErrHidden, setPhoneErrHidden] = useState(true);
  const [phoneNum, setPhoneNum, phoneNumRef] = useRefState("");
  const [channel, setChannel, channelRef] = useRefState("auto");
  const phoneInput = useRef(null);
  const phoneOtp = useRef(null);
  const phoneCountdown = useCountdown();

  /* dialling code — a compact flag picker */
  const [dialCode, setDialCode, dialCodeRef] = useRefState("GB");
  const [dOpen, setDOpen, dOpenRef] = useRefState(false);
  const [dSearch, setDSearch] = useState("");
  const [dActive, setDActive] = useState(-1);
  const dBtn = useRef(null), dSearchInput = useRef(null), dList = useRef(null);
  const dVisible = filterCountries(dSearch);
  const dialCountry = countryBy(dialCode) || COUNTRIES[0];

  function openDial() {
    flushSync(() => {
      setDOpen(true);
      setDSearch("");
      setDActive(Math.max(0, COUNTRIES.findIndex((c) => c.code === dialCodeRef.current)));
    });
    const a = dList.current.querySelector(".is-active");
    if (a) a.scrollIntoView({ block: "nearest" });
    setTimeout(() => dSearchInput.current && dSearchInput.current.focus(), 0);
  }
  function closeDial(refocus) {
    setDOpen(false);
    if (refocus) dBtn.current.focus();
  }
  function chooseDial(code) {
    setDialCode(code);
    closeDial(false);
    phoneInput.current.focus();
  }
  function onDialSearchKey(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!dVisible.length) return;
      flushSync(() => setDActive((dActive + (e.key === "ArrowDown" ? 1 : -1) + dVisible.length) % dVisible.length));
      const a = dList.current.querySelector(".is-active");
      if (a) a.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (dVisible[dActive]) chooseDial(dVisible[dActive].code);
    } else if (e.key === "Escape") {
      closeDial(true);
    }
  }

  function onPhoneOtpChange(v) {
    setPhoneErrHidden(true);
    if (phoneStageRef.current === "code") setPhoneBtn((b) => ({ ...b, disabled: v.length !== 6 }));
  }

  function fullPhone() {
    const c = countryBy(dialCodeRef.current);
    return (c ? c.dial : "") + " " + phoneNumRef.current.trim();
  }
  function viaText(s) {
    const ch = CHANNELS[s.phone.via] || CHANNELS.sms;
    return ch.via + (s.phone.channel === "auto" ? " (auto-selected)" : "");
  }
  function setPhoneStage(stage) {
    setPhoneStageState(stage);
    const s = stRef.current;
    const verified = s.phoneVerified;
    setPhonePanels({ entry: verified || stage !== "entry", code: verified || stage !== "code", done: !verified });
    if (verified) {
      setPhoneDoneTo(s.phone.full || "Your number");
      setPhoneBtn({ label: "Continue", disabled: false });
    } else if (stage === "entry") {
      const changing = phoneChangingRef.current;
      setPhoneEntryText({
        title: changing ? "Change your phone number" : "Verify your phone number",
        sub: changing
          ? "Update your number or where you’d like to receive your code. We’ll send you a new one."
          : "Enter your mobile number and choose where you’d like to receive your 6-digit code.",
        cancelHidden: !changing,
        current: s.phone.full || "current number"
      });
      setPhoneBtn({ label: "Send code", disabled: phoneDigitsOf(phoneNumRef.current).length < 7 });
      setTimeout(() => phoneInput.current && phoneInput.current.focus(), 30);
    } else {
      setPhoneCodeText({ to: s.phone.full, via: viaText(s), badge: s.phone.via || "sms" });
      setPhoneBtn({ label: "Verify", disabled: true });
      phoneOtp.current.reset();
      setPhoneErrHidden(true);
      phoneOtp.current.focus();
    }
  }
  enter.phone = function () {
    const s = stRef.current;
    setDialCode(countryBy(s.phone.dial) ? s.phone.dial : countryBy(s.info.country) ? s.info.country : "GB");
    setPhoneNum(s.phone.number || "");
    setChannel(s.phone.channel || "auto");
    setPhoneChanging(false);
    setPhoneStage(s.phoneVerified ? "done" : "entry");
  };
  function onPhoneInput(value) {
    setPhoneNum(value);
    clearError("phone");
    if (phoneStageRef.current === "entry") setPhoneBtn((b) => ({ ...b, disabled: phoneDigitsOf(value).length < 7 }));
  }
  function onPhoneNext() {
    const s0 = stRef.current;
    if (s0.phoneVerified) return go("security");
    if (phoneStageRef.current === "entry") {
      if (phoneDigitsOf(phoneNumRef.current).length < 7) { setError("phone", "Enter a valid phone number."); return; }
      const ch = channelRef.current;
      const keys = Object.keys(CHANNELS);
      const via = ch === "auto" ? keys[Math.floor(Math.random() * keys.length)] : ch;
      const phone = { dial: dialCodeRef.current, number: phoneNumRef.current.trim(), full: fullPhone(), channel: ch, via };
      update((s) => ({ ...s, phone }));
      setPhoneChanging(false);
      phoneCountdown.start();
      toast(ch === "auto"
        ? "We chose " + CHANNELS[via].name + " — your code is on its way to " + phone.full
        : "We sent a code " + CHANNELS[via].via + " to " + phone.full);
      return setPhoneStage("code");
    }
    if (!/^\d{6}$/.test(phoneOtp.current.value())) {      // any 6 digits verify for now
      setPhoneErrHidden(false);
      phoneOtp.current.invalid();
      setPhoneBtn((b) => ({ ...b, disabled: true }));
      return;
    }
    phoneOtp.current.valid();
    update((s) => ({ ...s, phoneVerified: true }));
    setTimeout(() => { setPhoneStage("done"); paintProgress(); }, 350);
  }
  function onPhoneResend() {
    const s = stRef.current;
    phoneOtp.current.reset();
    setPhoneErrHidden(true);
    phoneCountdown.start();
    toast("A new code is on its way " + CHANNELS[s.phone.via || "sms"].via + " to " + s.phone.full);
  }
  function onPhoneChange() {
    setPhoneChanging(true);
    setPhoneStage("entry");
  }
  function onPhoneCancel() {
    // back to the code already sent, with the number and channel it went to
    const s = stRef.current;
    setDialCode(s.phone.dial);
    setPhoneNum(s.phone.number);
    setChannel(s.phone.channel || "auto");
    setPhoneChanging(false);
    setPhoneStage("code");
  }

  /* Security saved → "Your account is ready" → straight to the business profile (or skip to the dashboard) */
  const doneModal = useModal();
  const [doneText, setDoneText] = useState({ name: "Your business", sub: "Email and phone verified · PIN set" });
  const toProfileBtn = useRef(null);
  function completeSetup() {
    const s = stRef.current;
    setDoneText({ name: s.info.name || "Your business", sub: "Email and phone verified · " + (s.pin ? "PIN set" : "security questions set") });
    doneModal.show();
    setTimeout(() => toProfileBtn.current && toProfileBtn.current.focus(), 300);
  }
  function onToProfile() {
    doneModal.hide();
    const s = stRef.current;
    onComplete(s.info.country, s.info.name);
  }

  /* ---------- Security & PIN ---------- */
  const [secChoice, setSecChoice] = useState(null);
  enter.security = function () {};
  function onSecNext() {
    if (secChoice) go(secChoice === "pin" ? "pin" : "questions");
  }

  /* PIN: create, then confirm */
  const [pinStage, setPinStageState, pinStageRef] = useRefState(1);
  const firstPin = useRef("");
  const [pinBtnDisabled, setPinBtnDisabled] = useState(true);
  const [pinErrHidden, setPinErrHidden] = useState(true);
  const [pinShown, setPinShown] = useState(false);
  const pinOtp = useRef(null);
  function setPinStage(n) {
    setPinStageState(n);
    if (n === 1) firstPin.current = "";
    setPinErrHidden(true);
    pinOtp.current.reset();
    setPinBtnDisabled(true);
    pinOtp.current.focus();
  }
  enter.pin = function () { setPinStage(1); };
  function onPinNext() {
    const v = pinOtp.current.value();
    if (v.length !== 4) return;
    if (pinStageRef.current === 1) { firstPin.current = v; setPinStage(2); return; }
    if (v !== firstPin.current) {
      setPinErrHidden(false);
      pinOtp.current.invalid();
      setPinBtnDisabled(true);
      return;
    }
    pinOtp.current.valid();
    update((s) => ({ ...s, pin: true }));
    completeSetup();
  }

  /* security questions */
  const [qVals, setQVals] = useState(["", "", ""]);
  const [aVals, setAVals] = useState(["", "", ""]);
  const qRefs = [useRef(null), useRef(null), useRef(null)];
  const aRefs = [useRef(null), useRef(null), useRef(null)];
  enter.questions = function () {
    setQVals(["", "", ""]);
    setAVals(["", "", ""]);
    setErrors((e) => {
      const n = { ...e };
      [1, 2, 3].forEach((k) => { delete n["q" + k]; delete n["a" + k]; });
      return n;
    });
  };
  function onQuestionsSave() {
    let ok = true;
    const errs = {};
    let first = null;
    qVals.forEach((q, i) => {
      if (!q) { ok = false; errs["q" + (i + 1)] = "Choose a question."; if (!first) first = qRefs[i]; }
      if (aVals[i].trim().length < 2) { ok = false; errs["a" + (i + 1)] = "Enter an answer (at least 2 characters)."; if (!first) first = aRefs[i]; }
    });
    if (!ok) {
      setErrors((e) => ({ ...e, ...errs }));
      if (first && first.current) first.current.focus();
      return;
    }
    update((s) => ({ ...s, questions: true }));
    completeSetup();
  }

  /* ---------- Menu actions ---------- */
  function onDemoFill() {
    setMenuOpen(false);
    update((s) => ({ ...s, info: { ...s.info, country: "GB" } }));
    go("info");
    setFields((f) => ({
      ...f,
      name: "Northbridge Payments Ltd",
      email: "finance@northbridgepayments.com",
      postal: "EC2N 4AG",
      address: "14 Bishopsgate, London",
      password: "Northbridge2026!",
      confirm: "Northbridge2026!"
    }));
    setErrors((e) => {
      const n = { ...e };
      Object.keys(F).concat("country").forEach((k) => { delete n[k]; });
      return n;
    });
    toast("Demo business details filled in");
  }
  function onReset() {
    try { localStorage.removeItem(KEY); } catch (e) {}
    window.location.href = "index.html?setup=1";
  }

  /* ---------- Outside clicks close the open pickers ---------- */
  useEffect(() => {
    function onDocClick(e) {
      if (menuOpenRef.current && !e.target.closest("#acsMenu")) setMenuOpen(false);
      if (cOpenRef.current && !e.target.closest("#acsCountryCombo")) closeCountry(false);
      if (dOpenRef.current && !e.target.closest("#acsDialCombo")) closeDial(false);
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  /* ---------- Entry points ---------- */
  // from Get started (the "what happens next" pop-up) and from Back on the onboarding's country step
  useImperativeHandle(ref, () => ({
    show(view) { go(view || stRef.current.view); }
  }));

  useEffect(() => {
    if (startActive) go(stRef.current.view);
    else paintProgress();
  }, []);

  /* ---------- Progress (sidebar stepper + mobile ring) ---------- */
  let active = STEP_OF[painted.view] || null;
  // on a verified email/phone screen that step reads as done, not in progress
  if ((painted.view === "email" && painted.emailVerified) || (painted.view === "phone" && painted.phoneVerified)) active = null;
  const cur = active || STEP_OF[painted.view];           // the screen being shown, even once verified
  const idx = cur ? STEP_ORDER.indexOf(cur) + 1 : STEP_ORDER.length;
  const nextStep = STEP_ORDER[idx];

  const view = st.view;
  const selCountry = countryBy(st.info.country);
  const availMsg = AVAIL[avail.state].msg;

  return (
    <div className="app acs" id="setupApp">
      <aside className="sidebar">
        <div className="sidebar-top-action">
          <button
            type="button"
            className="btn-scenario-trigger"
            id="acsMenuBtn"
            title="Setup tools"
            aria-label="Setup tools"
            aria-expanded={String(menuOpen)}
            aria-controls="acsMenu"
            onClick={(e) => { e.stopPropagation(); setMenuOpen((o) => !o); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
          </button>
          {" "}
          <div className="scenario-popover" id="acsMenu" hidden={!menuOpen}>
            <div className="scenario-popover-title">Account setup</div>
            {" "}
            <button type="button" className="scenario-popover-item" id="acsDemoFill" onClick={onDemoFill}>Fill demo business details</button>
            {" "}
            <div className="scenario-popover-sep"></div>
            {" "}
            <button type="button" className="scenario-popover-item scenario-popover-item--reset" id="acsReset" onClick={onReset}>Reset setup (start fresh)</button>
            {" "}
            <div className="scenario-popover-sep"></div>
            {" "}
            <a className="scenario-popover-item scenario-popover-item--view" href="mobile">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
                <path d="M11 18.5h2" />
              </svg>
              {" "}
              <span>Mobile view</span>
            </a>
            {" "}
            <a className="scenario-popover-item scenario-popover-item--view" href="design-system">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m12 3 9 5-9 5-9-5 9-5z" />
                <path d="m3 13 9 5 9-5" />
              </svg>
              {" "}
              <span>Design system</span>
            </a>
          </div>
        </div>

        <ol className="stepper acs-stepper" id="acsStepper">
          {STEP_ORDER.map((step, i) => {
            const done = stepDone(painted, step) && step !== active;
            const cls = "step" + (step === active ? " is-active" : "") + (done ? " is-done" : "") + (stepReachable(painted, step) ? " is-reachable" : "");
            return (
              <li key={step} className={cls} data-acs-step={step} onClick={() => onStepClick(step)}>
                <span className="step-dot">{done ? ICON_CHECK : String(i + 1)}</span>
                {" "}
                <span className="step-text">
                  <span className="step-title">{STEP_TITLES[step]}</span>
                  <span className="step-sub">{STEP_SUBS[step]}</span>
                </span>
              </li>
            );
          })}
        </ol>

        <div className="sidebar-art"><img src="assets/globe%20img.png" alt="" aria-hidden="true" /></div>
      </aside>

      <main className="main">
        <header className="topbar">
          <NativeBack />
          <a className="logo" href="index.html" aria-label="QWID by Blinqpay">
            <img src="assets/Coloured.png" alt="QWID by Blinqpay" width="1700" height="628" />
          </a>
          {" "}
          <p className="account">Already have an account? <a href="#">Sign in</a></p>
          <NativeTitle />
        </header>

        {/* mobile: circular progress instead of the sidebar stepper */}
        <section className="m-progress" aria-label="Account setup progress">
          <div className="m-progress-main">
            <span className="m-ring" aria-hidden="true">
              <svg viewBox="0 0 64 64">
                <defs>
                  <linearGradient id="acsRingGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#5BC0FF" />
                    <stop offset="100%" stopColor="#0078E0" />
                  </linearGradient>
                </defs>
                <circle className="m-ring-track" cx="32" cy="32" r="27" />
                <circle className="m-ring-fill" id="acsRingFill" cx="32" cy="32" r="27" style={{ strokeDasharray: RING, strokeDashoffset: RING * (1 - idx / STEP_ORDER.length) }} />
              </svg>
              {" "}
              <span className="m-ring-v"><span id="acsRingStep">{idx}</span><small>/4</small></span>
            </span>
            {" "}
            <span className="m-progress-text" aria-live="polite">
              <span className="m-progress-eyebrow">Account setup</span>
              {" "}
              <span className="m-progress-title" id="acsMTitle">{STEP_TITLES[cur]}</span>
              {" "}
              <span className="m-progress-next">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14" />
                  <path d="m13 6 6 6-6 6" />
                </svg>
                {" "}
                <span id="acsMNext">
                  {nextStep
                    ? <>Up next: <strong>{STEP_TITLES[nextStep]}</strong></>
                    : <>Last step: <strong>secure your account</strong></>}
                </span>
              </span>
            </span>
          </div>
          <div className="m-segs" id="acsSegs">
            {STEP_ORDER.map((s, i) => (
              <Fragment key={s}>
                {i > 0 ? " " : null}
                <span className={"m-seg" + (stepDone(painted, s) && s !== active ? " is-done" : "") + (s === active ? " is-current" : "")} data-seg={s}></span>
              </Fragment>
            ))}
          </div>
        </section>

        {/* ───────── Business information ───────── */}
        <section className="content acs-view" data-sview="info" hidden={view !== "info"}>
          <h1 className="headline">Business information</h1>
          <p className="subhead">Tell us about your company. We’ll use these details to create your account.</p>

          <form className="form acs-form" id="acsInfoForm" noValidate autoComplete="off" onSubmit={(e) => { e.preventDefault(); submitInfo(); }}>
            <div className={fieldCls("field country-field acs-country", "country")} id="acsCountryField" data-acs-field="country">
              <span className="field-label" id="acsCountryLabel">Country of incorporation</span>
              {" "}
              <div className={"combo country-combo" + (cOpen ? " is-open" : "") + (selCountry ? " has-value" : "")} id="acsCountryCombo">
                <button
                  type="button"
                  className="combo-btn country-combo-btn"
                  id="acsCountryBtn"
                  ref={cBtn}
                  aria-haspopup="listbox"
                  aria-expanded={String(cOpen)}
                  aria-labelledby="acsCountryLabel acsCountryBtn"
                  onClick={() => (cOpenRef.current ? closeCountry(true) : openCountry())}
                  onKeyDown={(e) => { if (e.key === "Tab" && !e.shiftKey && !stRef.current.info.country) chooseCountry("GB"); }}
                >
                  <span className="country-combo-lead" id="acsCountryLead">{selCountry ? <SetupFlag code={selCountry.code} /> : ICON_GLOBE}</span>
                  {" "}
                  <span className={"combo-value" + (selCountry ? "" : " is-placeholder")} id="acsCountryValue">
                    {selCountry ? <span className="country-combo-name">{selCountry.name}</span> : "Select a country"}
                  </span>
                  {" "}
                  {ICON_COMBO_CHEV}
                </button>
                {" "}
                <div className="combo-panel country-panel" id="acsCountryPanel" hidden={!cOpen}>
                  <label className="combo-search">
                    {ICON_SEARCH}
                    {" "}
                    <input
                      type="text"
                      id="acsCountrySearch"
                      ref={cSearchInput}
                      placeholder="Search country or code"
                      autoComplete="off"
                      aria-label="Search countries"
                      aria-controls="acsCountryList"
                      value={cSearch}
                      onChange={(e) => { setCSearch(e.target.value); setCActive(0); }}
                      onKeyDown={onCountrySearchKey}
                    />
                  </label>
                  {" "}
                  <ul className="combo-list country-list" id="acsCountryList" role="listbox" aria-labelledby="acsCountryLabel" ref={cList}>
                    {cVisible.length ? cVisible.map((c, i) => {
                      const sel = st.info.country === c.code;
                      return (
                        <li
                          key={c.code}
                          className={"combo-opt country-opt" + (sel ? " is-selected" : "") + (i === cActive ? " is-active" : "")}
                          role="option"
                          aria-selected={String(sel)}
                          data-code={c.code}
                          onClick={() => chooseCountry(c.code)}
                        >
                          <span className="country-opt-flag"><SetupFlag code={c.code} /></span>
                          <span className="country-opt-body"><span className="country-opt-name">{c.name}</span><span className="country-opt-sub">{"Dialling code " + c.dial}</span></span>
                          <svg className="country-opt-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                        </li>
                      );
                    }) : <li className="combo-empty country-empty"><span>{"No country matches “" + cSearch + "”"}</span></li>}
                  </ul>
                </div>
              </div>
              <FieldError msg={errors.country} />
            </div>

            <div className="field-grid acs-grid">
              <p className={fieldCls("field acs-span", "name")} data-acs-field="name">
                <label className="field-label" htmlFor="acsName">Business name</label>
                {" "}
                <input className="input" id="acsName" ref={F.name} type="text" placeholder="Northbridge Payments Ltd" autoComplete="organization" value={fields.name} onChange={(e) => onField("name", e.target.value)} />
                <FieldError msg={errors.name} />
              </p>
              <p className={fieldCls("field", "email")} data-acs-field="email">
                <label className="field-label" htmlFor="acsEmail">Company email</label>
                {" "}
                <input className="input" id="acsEmail" ref={F.email} type="email" placeholder="finance@company.com" data-demo="finance@northbridgepayments.com" autoComplete="email" value={fields.email} onChange={(e) => onField("email", e.target.value)} />
                <FieldError msg={errors.email} />
              </p>
              <p className={fieldCls("field", "postal")} data-acs-field="postal">
                <label className="field-label" htmlFor="acsPostal">Postal code</label>
                {" "}
                <input className="input" id="acsPostal" ref={F.postal} type="text" placeholder="EC2N 4AG" autoComplete="postal-code" value={fields.postal} onChange={(e) => onField("postal", e.target.value)} />
                <FieldError msg={errors.postal} />
              </p>
              <div className={fieldCls("field acs-span acs-address", "address")} data-acs-field="address">
                <label className="field-label" htmlFor="acsAddress">Business address</label>
                {" "}
                <input
                  className="input"
                  id="acsAddress"
                  ref={F.address}
                  type="text"
                  placeholder="Start typing your address"
                  data-demo="14 Bishopsgate, London"
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={String(sugg.open)}
                  aria-controls="acsAddressList"
                  value={fields.address}
                  onChange={(e) => onField("address", e.target.value)}
                  onKeyDown={onAddressKey}
                  onBlur={() => setTimeout(hideSuggestions, 120)}
                />
                {" "}
                <ul
                  className="acs-suggest"
                  id="acsAddressList"
                  role="listbox"
                  hidden={!sugg.open}
                  onMouseDown={(e) => {
                    const li = e.target.closest("[data-i]");
                    if (li) { e.preventDefault(); pickAddress(Number(li.dataset.i)); }
                  }}
                >
                  {sugg.options.length ? (
                    <>
                      <li className="acs-suggest-head">{sugg.options[0].typed ? "No match found" : "Suggested addresses"}</li>
                      {sugg.options.map((a, i) => (
                        <li key={i} className={"acs-suggest-opt" + (i === sugg.active ? " is-active" : "")} role="option" data-i={i}>
                          {ICON_PIN}
                          <span>
                            <span className="acs-suggest-main">{a.typed ? "Use “" + a.line + "”" : highlight(a.line, sugg.words)}</span>
                            <span className="acs-suggest-sub">{a.typed ? "Enter the address as typed" : a.city + " " + a.postal}</span>
                          </span>
                        </li>
                      ))}
                    </>
                  ) : null}
                </ul>
                <FieldError msg={errors.address} />
              </div>
              <div className={fieldCls("field acs-pass", "password")} data-acs-field="password">
                <label className="field-label" htmlFor="acsPassword">Password</label>
                {" "}
                <input className="input" id="acsPassword" ref={F.password} type={eyes.acsPassword ? "text" : "password"} placeholder="At least 8 characters" data-demo="Northbridge2026!" autoComplete="new-password" value={fields.password} onChange={(e) => onField("password", e.target.value)} />
                {" "}
                <button type="button" className={"acs-eye" + (eyes.acsPassword ? " is-on" : "")} data-eye="acsPassword" aria-label={eyes.acsPassword ? "Hide password" : "Show password"} onClick={() => toggleEye("acsPassword")}>
                  {ICON_EYE}
                </button>
                {" "}
                <span className="acs-meter" id="acsMeter" data-level={String(meterLevel)} aria-hidden="true"><i></i><i></i><i></i><i></i></span>
                {" "}
                <FieldError msg={errors.password} />
                <span className="helper" id="acsMeterText">{meterText}</span>
              </div>
              <div className={fieldCls("field acs-pass", "confirm")} data-acs-field="confirm">
                <label className="field-label" htmlFor="acsConfirm">Confirm password</label>
                {" "}
                <input className="input" id="acsConfirm" ref={F.confirm} type={eyes.acsConfirm ? "text" : "password"} placeholder="Re-enter your password" data-demo="Northbridge2026!" autoComplete="new-password" value={fields.confirm} onChange={(e) => onField("confirm", e.target.value)} />
                {" "}
                <button type="button" className={"acs-eye" + (eyes.acsConfirm ? " is-on" : "")} data-eye="acsConfirm" aria-label={eyes.acsConfirm ? "Hide password" : "Show password"} onClick={() => toggleEye("acsConfirm")}>
                  {ICON_EYE}
                </button>
                <FieldError msg={errors.confirm} />
              </div>
              <p className={fieldCls("field acs-span", "referral")} data-acs-field="referral">
                <label className="field-label" htmlFor="acsReferral">Referral code (optional)</label>
                {" "}
                <input className="input" id="acsReferral" ref={F.referral} type="text" placeholder="e.g. QWID-7F3K" value={fields.referral} onChange={(e) => onField("referral", e.target.value)} />
                <FieldError msg={errors.referral} />
              </p>
            </div>
          </form>

          <nav className="actions actions--docked">
            <div className="actions-inner">
              <BackButton view="info" onBack={back} />
              {" "}
              <button type="button" className="btn-continue" id="acsInfoNext" onClick={submitInfo}>
                Continue
                {" "}
                {ICON_NEXT}
              </button>
            </div>
          </nav>
        </section>

        {/* ───────── Email verification ───────── */}
        <section className="content acs-view" data-sview="email" hidden={view !== "email"}>
          <div className="acs-verify" id="acsEmailEntry" hidden={emailPanels.entry}>
            <span className="acs-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="5" width="18" height="14" rx="2.5" />
                <path d="m3.5 7 8.5 6 8.5-6" />
              </svg>
            </span>
            {" "}
            <h1 className="headline">Verify your email</h1>
            <p className="subhead">Enter the 6-digit code we sent to <strong id="acsEmailTo">{st.info.email || "your company email"}</strong>.</p>
            <Otp
              ref={emailOtp}
              className="otp"
              id="acsEmailOtp"
              len={6}
              ariaLabel="Email verification code"
              onChange={onEmailOtpChange}
              onEnter={onEmailNext}
              autoValue={randomCode}
              onAutoFilled={() => emailNextBtn.current && emailNextBtn.current.focus()}
            />
            <p className="acs-otp-error" id="acsEmailErr" role="alert" hidden={emailErrHidden}>
              {OTP_ERROR_ICON}
              {" "}
              That code is invalid. Check it and try again.
            </p>
            <p className="acs-resend">
              Didn’t get it?
              {" "}
              <button type="button" className="acs-link" id="acsEmailResend" disabled={emailCountdown.disabled} onClick={onEmailResend}>Resend code</button>
              <span className="acs-timer" id="acsEmailTimer">{emailCountdown.label}</span>
              {" "}
              <span className="acs-dot"></span>
              {" "}
              <button type="button" className="acs-link" id="acsEmailChangeBtn" onClick={onChangeEmail}>Change email</button>
            </p>
          </div>
          <div className="acs-verify" id="acsEmailChange" hidden={emailPanels.change}>
            <span className="acs-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.5V7.5A2.5 2.5 0 0 0 18.5 5h-13A2.5 2.5 0 0 0 3 7.5v9A2.5 2.5 0 0 0 5.5 19H12" />
                <path d="m3.5 7 8.5 6 8.5-6" />
                <path d="M19.4 14.6a1.4 1.4 0 0 1 2 2L17.5 20.5l-2.7.7.7-2.7z" />
              </svg>
            </span>
            {" "}
            <h1 className="headline">Change your email</h1>
            <p className="subhead">Enter the company email you’d like to use instead. We’ll send a new code to it.</p>
            <div className="acs-change-box">
              <p className="field acs-avail-field" data-acs-field="newEmail" data-avail={avail.state}>
                <label className="field-label" htmlFor="acsNewEmail">Company email</label>
                {" "}
                <input
                  className="input"
                  id="acsNewEmail"
                  ref={newEmailInput}
                  type="email"
                  placeholder="accounts@company.com"
                  data-demo="accounts@northbridgepayments.com"
                  autoComplete="email"
                  aria-describedby="acsEmailAvailMsg"
                  value={newEmail}
                  onChange={(e) => { setNewEmail(e.target.value); checkEmail(e.target.value); }}
                  onKeyDown={(e) => { if (e.key === "Enter" && !emailBtn.disabled) { e.preventDefault(); onEmailNext(); } }}
                />
                {" "}
                <span className="acs-avail-icon" id="acsEmailAvailIcon" aria-hidden="true">{availIcon(avail.state)}</span>
              </p>
              <p className="acs-avail-msg" id="acsEmailAvailMsg" role="status" aria-live="polite" data-avail={avail.state}>
                {availMsg ? <>{avail.state === "available" ? ICON_CHECK : null}<span>{availMsg}</span></> : null}
              </p>
            </div>
            {" "}
            <button type="button" className="acs-link acs-cancel" id="acsEmailCancel" onClick={onKeepEmail}>Keep <span id="acsEmailCurrent">{st.info.email || "current email"}</span></button>
          </div>
          <div className="acs-done" id="acsEmailDone" hidden={emailPanels.done}>
            <span className="acs-done-mark" aria-hidden="true">{ICON_DONE}</span>
            {" "}
            <h1 className="headline">Email verified successfully</h1>
            <p className="subhead"><strong id="acsEmailDoneTo">{st.info.email || "Your email"}</strong> is confirmed. Next, verify your phone number.</p>
          </div>

          <nav className="actions actions--docked">
            <div className="actions-inner">
              <BackButton view="email" onBack={back} />
              {" "}
              <button type="button" className="btn-continue" id="acsEmailNext" ref={emailNextBtn} disabled={emailBtn.disabled} onClick={onEmailNext}>
                <span>{emailBtn.label}</span>
                {" "}
                {ICON_NEXT}
              </button>
            </div>
          </nav>
        </section>

        {/* ───────── Phone verification ───────── */}
        <section className="content acs-view" data-sview="phone" hidden={view !== "phone"}>
          <div className="acs-verify" id="acsPhoneEntry" hidden={phonePanels.entry}>
            <span className="acs-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
                <path d="M11 18.5h2" />
              </svg>
            </span>
            {" "}
            <h1 className="headline" id="acsPhoneTitle">{phoneEntryText.title}</h1>
            <p className="subhead" id="acsPhoneSub">{phoneEntryText.sub}</p>
            <div className="acs-phone-row">
              <div className={fieldCls("field acs-dial", "dial")} data-acs-field="dial">
                <span className="su-visually-hidden" id="acsDialLabel">Country code</span>
                {" "}
                <div className={"combo acs-dial-combo" + (dOpen ? " is-open" : "")} id="acsDialCombo">
                  <button
                    type="button"
                    className="combo-btn acs-dial-btn"
                    id="acsDialBtn"
                    ref={dBtn}
                    aria-haspopup="listbox"
                    aria-expanded={String(dOpen)}
                    aria-labelledby="acsDialLabel acsDialBtn"
                    title={dialCountry.name + " (" + dialCountry.dial + ")"}
                    onClick={() => (dOpenRef.current ? closeDial(true) : openDial())}
                  >
                    <span className="acs-dial-flag" id="acsDialFlag"><SetupFlag code={dialCountry.code} /></span>
                    {" "}
                    <span className="acs-dial-code" id="acsDialCode">{dialCountry.dial}</span>
                    {" "}
                    {ICON_COMBO_CHEV}
                  </button>
                  {" "}
                  <div className="combo-panel country-panel acs-dial-panel" id="acsDialPanel" hidden={!dOpen}>
                    <label className="combo-search">
                      {ICON_SEARCH}
                      {" "}
                      <input
                        type="text"
                        id="acsDialSearch"
                        ref={dSearchInput}
                        placeholder="Search country or code"
                        autoComplete="off"
                        aria-label="Search country codes"
                        aria-controls="acsDialList"
                        value={dSearch}
                        onChange={(e) => { setDSearch(e.target.value); setDActive(0); }}
                        onKeyDown={onDialSearchKey}
                      />
                    </label>
                    {" "}
                    <ul className="combo-list country-list" id="acsDialList" role="listbox" aria-labelledby="acsDialLabel" ref={dList}>
                      {dVisible.length ? dVisible.map((c, i) => {
                        const sel = dialCode === c.code;
                        return (
                          <li
                            key={c.code}
                            className={"combo-opt country-opt" + (sel ? " is-selected" : "") + (i === dActive ? " is-active" : "")}
                            role="option"
                            aria-selected={String(sel)}
                            data-code={c.code}
                            onClick={() => chooseDial(c.code)}
                          >
                            <span className="country-opt-flag"><SetupFlag code={c.code} /></span>
                            <span className="country-opt-body"><span className="country-opt-name">{c.name}</span></span>
                            <span className="acs-dial-opt-code">{c.dial}</span>
                          </li>
                        );
                      }) : <li className="combo-empty country-empty"><span>{"No country matches “" + dSearch + "”"}</span></li>}
                    </ul>
                  </div>
                </div>
              </div>
              <p className={fieldCls("field", "phone")} data-acs-field="phone">
                <label className="field-label" htmlFor="acsPhone">Phone number</label>
                {" "}
                <input
                  className="input"
                  id="acsPhone"
                  ref={phoneInput}
                  type="tel"
                  inputMode="tel"
                  placeholder="7700 900123"
                  autoComplete="tel-national"
                  value={phoneNum}
                  onChange={(e) => onPhoneInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !phoneBtnRef.current.disabled) onPhoneNext(); }}
                />
                <FieldError msg={errors.phone} />
              </p>
            </div>

            <fieldset className="acs-channels">
              <legend className="acs-channels-title">Where should we send your code?</legend>
              <div className="acs-channel-grid">
                {CHANNEL_OPTIONS.map((o, i) => (
                  <ChannelOption key={o.value} first={i === 0} option={o} checked={channel === o.value} onChange={() => setChannel(o.value)} />
                ))}
              </div>
            </fieldset>
            {" "}
            <button type="button" className="acs-link acs-cancel" id="acsPhoneCancel" hidden={phoneEntryText.cancelHidden} onClick={onPhoneCancel}>
              Keep
              {" "}
              <span id="acsPhoneCurrent">{phoneEntryText.current}</span>
            </button>
          </div>

          <div className="acs-verify" id="acsPhoneCode" hidden={phonePanels.code}>
            <span className="acs-badge" id="acsPhoneCodeBadge" aria-hidden="true">{phoneCodeText.badge ? CHANNEL_ICONS[phoneCodeText.badge] : null}</span>
            {" "}
            <h1 className="headline">Enter the code</h1>
            <p className="subhead">We sent a 6-digit code <span id="acsPhoneVia">{phoneCodeText.via}</span> to <strong id="acsPhoneTo">{phoneCodeText.to}</strong>.</p>
            <Otp
              ref={phoneOtp}
              className="otp"
              id="acsPhoneOtp"
              len={6}
              ariaLabel="Phone verification code"
              onChange={onPhoneOtpChange}
              onEnter={onPhoneNext}
              autoValue={randomCode}
              onAutoFilled={() => phoneNextBtn.current && phoneNextBtn.current.focus()}
            />
            <p className="acs-otp-error" id="acsPhoneErr" role="alert" hidden={phoneErrHidden}>
              {OTP_ERROR_ICON}
              {" "}
              That code is invalid. Check it and try again.
            </p>
            <p className="acs-resend">
              Didn’t get it?
              {" "}
              <button type="button" className="acs-link" id="acsPhoneResend" disabled={phoneCountdown.disabled} onClick={onPhoneResend}>Resend code</button>
              <span className="acs-timer" id="acsPhoneTimer">{phoneCountdown.label}</span>
              {" "}
              <span className="acs-dot"></span>
              {" "}
              <button type="button" className="acs-link" id="acsPhoneChange" onClick={onPhoneChange}>Change phone number</button>
            </p>
          </div>

          <div className="acs-done" id="acsPhoneDone" hidden={phonePanels.done}>
            <span className="acs-done-mark" aria-hidden="true">{ICON_DONE}</span>
            {" "}
            <h1 className="headline">Phone number verified successfully</h1>
            <p className="subhead"><strong id="acsPhoneDoneTo">{phoneDoneTo}</strong> is confirmed. Last step: secure your account with a PIN.</p>
          </div>

          <nav className="actions actions--docked">
            <div className="actions-inner">
              <BackButton view="phone" onBack={back} />
              {" "}
              <button type="button" className="btn-continue" id="acsPhoneNext" ref={phoneNextBtn} disabled={phoneBtn.disabled} onClick={onPhoneNext}>
                <span>{phoneBtn.label}</span>
                {" "}
                {ICON_NEXT}
              </button>
            </div>
          </nav>
        </section>

        {/* ───────── Security & PIN: choose a method ───────── */}
        <section className="content acs-view" data-sview="security" hidden={view !== "security"}>
          <h1 className="headline">Security PIN</h1>
          <p className="subhead">Choose how you’d like to protect sign-ins and payments.</p>

          <fieldset className="acct-grid acs-routes">
            <legend className="su-visually-hidden">Security method</legend>
            {" "}
            <label className="acct-card">
              <input type="radio" name="acsSecurity" value="pin" checked={secChoice === "pin"} onChange={() => setSecChoice("pin")} />
              {" "}
              <span className="acct-stack" aria-hidden="true">
                <span className="acct-sheet acct-sheet--back"></span>
                {" "}
                <span className="acct-sheet acct-sheet--front acs-sheet-pin">• • • •<br />Approve a payment</span>
              </span>
              {" "}
              <span className="acct-face">
                <span className="acct-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="5" y="11" width="14" height="10" rx="2" />
                    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                  </svg>
                </span>
                {" "}
                <span className="acct-title">Set up PIN</span>
                {" "}
                <span className="acct-sub">A 4-digit PIN to approve payments and sign-ins.</span>
                {" "}
                <span className={"acs-status" + (st.pin ? " is-done" : "")} id="acsPinStatus">{st.pin ? "Set up" : "Recommended"}</span>
              </span>
              {" "}
              <span className="acct-check" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
            </label>
            {" "}
            <label className="acct-card">
              <input type="radio" name="acsSecurity" value="questions" checked={secChoice === "questions"} onChange={() => setSecChoice("questions")} />
              {" "}
              <span className="acct-stack" aria-hidden="true">
                <span className="acct-sheet acct-sheet--back"></span>
                {" "}
                <span className="acct-sheet acct-sheet--front">Name of your first school?<br />City where you were born?</span>
              </span>
              {" "}
              <span className="acct-face">
                <span className="acct-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" />
                    <path d="M12 17h.01" />
                  </svg>
                </span>
                {" "}
                <span className="acct-title">Security questions</span>
                {" "}
                <span className="acct-sub">Three questions only you know the answers to.</span>
                {" "}
                <span className={"acs-status" + (st.questions ? " is-done" : "")} id="acsQStatus">{st.questions ? "Set up" : "3 questions"}</span>
              </span>
              {" "}
              <span className="acct-check" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
            </label>
          </fieldset>

          <nav className="actions actions--docked">
            <div className="actions-inner">
              <BackButton view="security" onBack={back} />
              {" "}
              <button type="button" className="btn-continue" id="acsSecNext" disabled={!secChoice} onClick={onSecNext}>
                Continue
                {" "}
                {ICON_NEXT}
              </button>
            </div>
          </nav>
        </section>

        {/* ───────── Set up PIN (create, then confirm) ───────── */}
        <section className="content acs-view" data-sview="pin" hidden={view !== "pin"}>
          <div className="acs-verify">
            <span className="acs-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
            </span>
            {" "}
            <span className="acs-stage" id="acsPinStage">{"Step " + pinStage + " of 2"}</span>
            {" "}
            <h1 className="headline" id="acsPinTitle">{pinStage === 1 ? "Create your PIN" : "Confirm your PIN"}</h1>
            <p className="subhead" id="acsPinSub">
              {pinStage === 1 ? "Enter your 4-digit PIN. You’ll use it to approve payments." : "Re-enter your 4-digit PIN to confirm it."}
            </p>
            <Otp
              ref={pinOtp}
              className="otp otp--pin"
              id="acsPinOtp"
              len={4}
              mask="1"
              masked={!pinShown}
              ariaLabel="4-digit PIN"
              onChange={(v) => { setPinErrHidden(true); setPinBtnDisabled(v.length !== 4); }}
              onEnter={onPinNext}
              autoValue={() => (pinStageRef.current === 2 ? firstPin.current : "2580")}
              onAutoFilled={() => pinNextBtn.current && pinNextBtn.current.focus()}
            />
            <p className="acs-otp-error" id="acsPinErr" role="alert" hidden={pinErrHidden}>
              {OTP_ERROR_ICON}
              {" "}
              <span>The PINs don’t match. Re-enter your PIN.</span>
            </p>
            {" "}
            <button type="button" className="acs-link acs-pin-toggle" id="acsPinShow" onClick={() => setPinShown((s) => !s)}>{pinShown ? "Hide PIN" : "Show PIN"}</button>
          </div>

          <nav className="actions actions--docked">
            <div className="actions-inner">
              <BackButton view="pin" onBack={back} />
              {" "}
              <button type="button" className="btn-continue" id="acsPinNext" ref={pinNextBtn} disabled={pinBtnDisabled} onClick={onPinNext}>
                <span>{pinStage === 1 ? "Continue" : "Set PIN"}</span>
                {" "}
                {ICON_NEXT}
              </button>
            </div>
          </nav>
        </section>

        {/* ───────── Set up security questions ───────── */}
        <section className="content acs-view" data-sview="questions" hidden={view !== "questions"}>
          <h1 className="headline">Set up security questions</h1>
          <p className="subhead">Pick three questions only you know the answers to. We’ll ask one if you ever need to recover your account.</p>

          <div className="acs-questions" id="acsQuestions">
            {[0, 1, 2].map((i) => {
              const n = i + 1;
              return (
                <div className="acs-q" key={n}>
                  <span className="acs-q-n">{"Question " + n}</span>
                  {" "}
                  <p className={fieldCls("field", "q" + n)} data-acs-field={"q" + n}>
                    <label className="field-label" htmlFor={"acsQ" + n}>Security question</label>
                    {" "}
                    <span className="select-wrap">
                      <select
                        className="input"
                        id={"acsQ" + n}
                        ref={qRefs[i]}
                        data-q-select=""
                        value={qVals[i]}
                        onChange={(e) => {
                          const v = e.target.value;
                          setQVals((q) => q.map((x, j) => (j === i ? v : x)));
                          clearError("q" + n);
                        }}
                      >
                        <option value="">Select a question</option>
                        {QUESTIONS.map((q, qi) => {
                          const val = String(qi);
                          // a question can only be used once
                          const disabled = qVals.indexOf(val) > -1 && qVals[i] !== val;
                          return <option key={qi} value={val} disabled={disabled}>{q}</option>;
                        })}
                      </select>
                      {" "}
                      {ICON_SELECT_CHEV}
                    </span>
                    <FieldError msg={errors["q" + n]} />
                  </p>
                  <p className={fieldCls("field", "a" + n)} data-acs-field={"a" + n}>
                    <label className="field-label" htmlFor={"acsA" + n}>Your answer</label>
                    {" "}
                    <input
                      className="input"
                      id={"acsA" + n}
                      ref={aRefs[i]}
                      type="text"
                      placeholder="Enter your answer"
                      data-demo={ANSWER_DEMOS[i]}
                      autoComplete="off"
                      value={aVals[i]}
                      onChange={(e) => {
                        const v = e.target.value;
                        setAVals((a) => a.map((x, j) => (j === i ? v : x)));
                        clearError("a" + n);
                      }}
                    />
                    <FieldError msg={errors["a" + n]} />
                  </p>
                </div>
              );
            })}
          </div>

          <nav className="actions actions--docked">
            <div className="actions-inner">
              <BackButton view="questions" onBack={back} />
              {" "}
              <button type="button" className="btn-continue" id="acsQNext" onClick={onQuestionsSave}>
                Save questions
                {" "}
                {ICON_NEXT}
              </button>
            </div>
          </nav>
        </section>
      </main>

      {/* Setup complete: continue to the business profile, or skip to the dashboard */}
      <div className={"modal" + doneModal.cls} id="acsDoneModal" hidden={doneModal.hidden}>
        <div className="modal-veil"></div>
        <div className="modal-card success-card" role="dialog" aria-modal="true" aria-labelledby="acsDoneTitle">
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
            <h2 className="modal-title" id="acsDoneTitle">Your account is ready</h2>
            <p className="modal-text">
              <strong id="acsDoneName">{doneText.name}</strong>
              {" "}
              is set up. Next, complete your business profile so we can verify your company and unlock payments.
            </p>

            <ol className="success-timeline">
              <li className="success-tl is-done">
                <span className="success-tl-dot">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </span>
                {" "}
                <span className="success-tl-text">
                  <span className="success-tl-title">Account created</span>
                  <span className="success-tl-sub" id="acsDoneSub">{doneText.sub}</span>
                </span>
              </li>
              <li className="success-tl is-current">
                <span className="success-tl-dot"><span></span></span>
                {" "}
                <span className="success-tl-text">
                  <span className="success-tl-title">Business profile</span>
                  <span className="success-tl-sub">About 10 minutes · you can finish later</span>
                </span>
              </li>
              <li className="success-tl">
                <span className="success-tl-dot"><span></span></span>
                {" "}
                <span className="success-tl-text">
                  <span className="success-tl-title">Start moving money</span>
                  <span className="success-tl-sub">Accounts unlock once verified</span>
                </span>
              </li>
            </ol>

            <div className="success-actions">
              <a className="btn-secondary" href="dashboard.html" id="acsSkip">Skip to dashboard</a>
              {" "}
              <button type="button" className="btn-continue modal-done" id="acsToProfile" ref={toProfileBtn} onClick={onToProfile}>Set up business profile</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

const STEP_SUBS = {
  info: "Company details & password",
  email: "Confirm your company email",
  phone: "Confirm your mobile number",
  security: "PIN or security questions"
};
const ANSWER_DEMOS = ["St Mary’s School", "Lagos", "Rex"];

function ChannelOption({ first, option, checked, onChange }) {
  return (
    <>
      {first ? null : " "}
      <label className="acs-channel">
        <input type="radio" name="acsChannel" value={option.value} checked={checked} onChange={onChange} />
        {" "}
        <span className={"acs-channel-ic acs-channel-ic--" + option.value}>{CHANNEL_ICONS[option.value]}</span>
        {" "}
        <span className="acs-channel-name">{option.name}</span>
        {" "}
        <span className="acs-channel-sub">{option.sub}</span>
      </label>
    </>
  );
}

export default SetupApp;
