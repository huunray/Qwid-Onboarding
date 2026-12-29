/* ============================================================
   QWID — Merchant account onboarding
   Eight steps on the side, the current step on the right. Each
   step is done by the merchant, then approved by Qwid; the
   "Demo" control in the action bar stands in for Qwid so the
   whole flow can be shown without a back office.
   ============================================================ */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { NativeBack, NativeTitle } from "../../lib/NativeNav";
import { useRefState } from "../../lib/useRefState";
import { ICON_NEXT } from "../kyb/icons";
import {
  COMPANY, LIVE_CHECKS, MILESTONES, STEPS, TESTS_AT, TEST_CASES,
  ago, commercialDocs, daysLabel, estimates, firstFreeDay, firstFreeTime, fmtDate, getPlan, initialState,
  isAnswered, isOpen, kybDocs, kybGroups, nextStep, openedAt, sampleFile, sentAt, stateAtStep, statusLabel,
  statusOf, stepOf, suggestedPlan, visibleFields
} from "./data";
import { I, StepHead, WaitTrack } from "./parts";
import { agreementPdf, download, feePdf, ndaPdf, placeholderPdf } from "./samplePdf";
import StepApi from "./StepApi";
import StepDemo from "./StepDemo";
import { StepCommercials, StepKyb } from "./StepDocs";
import StepLive from "./StepLive";
import StepNda from "./StepNda";
import StepPlan from "./StepPlan";
import StepQuestionnaire from "./StepQuestionnaire";
import Viewer from "./Viewer";

const RING_LEN = 169.65;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* Title and one line of help for each step, by status */
function copyFor(state, n, status) {
  const plan = getPlan(state.plan.id);
  switch (n) {
    case 1: return {
      action: ["Book a demo", "Pick a time to see Qwid with our team and ask us anything."],
      review: ["Your demo is booked"],
      approved: ["Demo completed"]
    }[status];
    case 2: return {
      action: ["Tell us about your business", "This takes about 15 minutes and helps us set up your account."],
      review: ["Questionnaire submitted", "You can view your answers here at any time."],
      approved: ["Questionnaire approved", "You can view your answers here at any time."]
    }[status];
    case 3: return {
      action: ["Sign the NDA", "It protects the information we share with each other."],
      review: ["Signed NDA uploaded"],
      approved: ["NDA approved"]
    }[status];
    case 4: return {
      action: ["Choose a plan", "Pick the one that fits how you’ll use Qwid."],
      review: [plan && plan.name + " plan selected"],
      approved: [plan && plan.name + " plan confirmed"]
    }[status];
    case 5: return {
      action: [plan && plan.fee === "Waived" ? "Agree commercials" : "Agree commercials and pay setup fee", "This must be done before API integration starts."],
      review: ["Documents uploaded"],
      approved: ["Commercials approved"]
    }[status];
    case 6: return {
      action: ["Complete business KYB", "There are four sections. Upload every document, then submit them together for approval."],
      review: ["KYB documents submitted"],
      approved: ["Business KYB approved"]
    }[status];
    case 7: return {
      progress: ["Integrate our API", "Build and test in the sandbox. This page updates as you reach each milestone."],
      approved: ["Integration complete"]
    }[status];
    default: return ["You’re almost live", "Your part is done. Qwid is completing the last checks."];
  }
}

function tagFor(state, n, status) {
  if (status === "approved") return (n === 1 || n === 7 ? "Completed " : "Approved ") + fmtDate(state.done[n]);
  if (status === "progress") return "Integration in progress";
  if (status === "action") return <>Action required from <b>{COMPANY}</b></>;
  if (n === 8) return "Final checks are ongoing";
  return (n === 1 || n === 4 ? "Waiting for " : "In review by ") + stepOf(n).reviewer;
}

export default function MerchantApp({ toast, onExit }) {
  const [state, setState, ref] = useRefState(initialState);   // never saved: a reload starts over
  const patch = (p) => setState((s) => ({ ...s, ...(typeof p === "function" ? p(s) : p) }));

  const [missing, setMissing] = useState([]);       // unanswered questionnaire fields
  const [busy, setBusy, busyRef] = useRefState({}); // running uploads: key → percent
  const [running, setRunning] = useState(false);    // a demo sequence is playing
  const [menu, setMenu] = useState(false);
  const [group, setGroup] = useState("company");    // the KYB section on screen
  const [viewing, setViewing] = useState(null);     // the document open in the viewer
  const files = useRef({});                         // files picked in this session, by key
  const run = useRef(0);                            // bumped to cancel uploads and sequences
  const primary = useRef(null);
  const stepper = useRef(null);

  const n = state.step;
  const status = statusOf(state, n);

  useEffect(() => () => { run.current++; }, []);
  useLayoutEffect(() => {
    // on tablets the steps are a sideways-scrolling row: keep the current one in view
    const row = stepper.current;
    const li = row.children[n - 1];
    row.scrollLeft = li.offsetLeft - (row.clientWidth - li.offsetWidth) / 2;
    window.scrollTo(0, 0);
  }, [n, status]);

  function goTo(k) {
    if (!k || !isOpen(ref.current, k)) return;
    setMissing([]);
    patch({ step: k });
  }

  /* ---------- Files ---------- */
  const listOf = (kind) => (kind === "kyb" ? kybDocs(ref.current) : commercialDocs(ref.current));
  const fileOf = (kind, id) => (kind === "nda" ? ref.current.nda : ref.current[kind][id]);

  async function upload(kind, id, picked, name) {
    const key = kind + ":" + id;
    if (busyRef.current[key] != null) return;
    const token = run.current;
    for (const pct of [8, 27, 46, 68, 85, 100]) {
      setBusy((b) => ({ ...b, [key]: pct }));
      await wait(110);
      if (run.current !== token) return;
    }
    if (picked) files.current[key] = picked; else delete files.current[key];
    const file = picked ? { name: picked.name, size: picked.size, at: Date.now() } : sampleFile(name);
    setBusy((b) => { const next = { ...b }; delete next[key]; return next; });
    if (kind === "nda") patch({ nda: file });
    else patch((s) => ({ [kind]: { ...s[kind], [id]: file } }));
  }

  // several files at once: match each to a document by name, else take the next one still missing
  function uploadMany(kind, picked, id) {
    if (id) { upload(kind, id, picked[0]); return; }
    const open = listOf(kind).filter((d) => !fileOf(kind, d.id) && busyRef.current[kind + ":" + d.id] == null);
    const words = (t) => t.toLowerCase().match(/[a-z]{3,}/g) || [];
    const rest = [];
    picked.forEach((f) => {
      const w = words(f.name.replace(/\.\w+$/, ""));
      let best = -1, score = 0;
      open.forEach((d, i) => {
        const hits = words(d.name).filter((x) => x !== "and" && w.includes(x)).length;
        if (hits > score) { score = hits; best = i; }
      });
      if (score >= 2) upload(kind, open.splice(best, 1)[0].id, f); else rest.push(f);
    });
    const extra = rest.length - open.length;
    rest.slice(0, open.length).forEach((f, i) => upload(kind, open[i].id, f));
    if (extra > 0) toast(extra + (extra === 1 ? " file was" : " files were") + " not needed.");
  }
  const reject = () => toast("Please upload a PDF, JPG or PNG.");

  // what the merchant uploaded: their own file, or a sample when it was filled in for the demo
  function blobOf(kind, id, name) {
    const own = files.current[kind + ":" + id];
    if (own) return own;
    if (kind === "nda") return ndaPdf(true);
    if (id === "agreement") return agreementPdf(ref.current.plan.id, true);
    if (id === "fee") return feePdf(ref.current.plan.id, true);
    return placeholderPdf(name);
  }
  function view(kind, id, name) {
    const file = fileOf(kind, id);
    const s = statusOf(ref.current, kind === "nda" ? 3 : 6);
    const ok = kind === "nda" ? s === "approved" : file.approved;
    const inReview = kind !== "kyb" || s !== "action";
    setViewing({
      title: name, blob: blobOf(kind, id, name), file: file.name,
      tone: ok ? "approved" : inReview ? "review" : "uploaded",
      status: ok ? "Approved" : inReview ? "In review" : "Uploaded"
    });
  }
  // what Qwid shares for signing or paying
  const openSource = (id) => setViewing(
    id === "nda" ? { title: "Mutual NDA", blob: ndaPdf(false), file: "Mutual NDA.pdf", tone: "uploaded", status: "To sign" }
      : id === "agreement" ? { title: "Commercial agreement", blob: agreementPdf(ref.current.plan.id, false), file: "Commercial agreement.pdf", tone: "uploaded", status: "To sign" }
      : { title: "Setup fee invoice", blob: feePdf(ref.current.plan.id, false), file: "Setup fee invoice.pdf", tone: "uploaded", status: "To pay" }
  );
  function copy(value, label) {
    if (navigator.clipboard) navigator.clipboard.writeText(value).catch(() => {});
    toast(label + " copied.");
  }

  /* ---------- Merchant actions ---------- */
  function setAnswer(key, value) {
    patch((s) => ({ form: { ...s.form, [key]: value } }));
    setMissing((m) => m.filter((k) => k !== key));
  }
  // the merchant hands step k to Qwid
  const send = (k, change) => patch((s) => ({ ...change(s), sent: { ...s.sent, [k]: Date.now() } }));
  function submitForm() {
    const { form } = ref.current;
    const gaps = visibleFields(form).filter((f) => !f.optional && !isAnswered(f, form)).map((f) => f.key);
    if (!form.confirmed) gaps.push("confirmed");
    setMissing(gaps);
    if (gaps.length) { reveal("q_" + gaps[0]); return; }
    send(2, () => ({ formSubmitted: true }));
  }

  /* ---------- Qwid's side (demo) ---------- */
  function approve(k) {
    patch((s) => ({ done: { ...s.done, [k]: Date.now() } }));
  }
  function approveDocs(kind, k, all) {
    const waiting = listOf(kind).filter((d) => fileOf(kind, d.id) && !fileOf(kind, d.id).approved);
    const ok = (all ? waiting : waiting.slice(0, 1)).map((d) => d.id);
    patch((s) => {
      const docs = { ...s[kind] };
      ok.forEach((id) => { docs[id] = { ...docs[id], approved: true }; });
      return { [kind]: docs };
    });
    if (listOf(kind).every((d) => (fileOf(kind, d.id) || {}).approved)) approve(k);
  }
  async function sandbox(all) {
    const token = run.current;
    const stopped = () => run.current !== token;
    setRunning(true);
    do {
      if (ref.current.api.passed === TESTS_AT) {
        while (ref.current.api.tests < TEST_CASES.length) {
          patch((s) => ({ api: { ...s.api, tests: s.api.tests + 1 } }));
          await wait(260);
          if (stopped()) return;
        }
      }
      patch((s) => ({ api: { ...s.api, passed: s.api.passed + 1 } }));
      if (all) { await wait(420); if (stopped()) return; }
    } while (all && ref.current.api.passed < MILESTONES.length);
    setRunning(false);
    if (ref.current.api.passed >= MILESTONES.length) approve(7);
  }
  async function finalChecks() {
    const token = run.current;
    setRunning(true);
    while (ref.current.live < LIVE_CHECKS.length) {
      patch((s) => ({ live: s.live + 1 }));
      await wait(1300);
      if (run.current !== token) return;
    }
    setRunning(false);
    approve(8);
  }

  function restart(next) {
    run.current++;
    files.current = {};
    setBusy({});
    setRunning(false);
    setMissing([]);
    setMenu(false);
    setGroup("company");
    setState(next);
  }

  /* ---------- Tab fills in the next answer ---------- */
  // fills one thing on the current step and returns the id of what it filled, or null when nothing is left
  function fillNext(target) {
    const s = ref.current;
    if (statusOf(s, s.step) !== "action") return null;
    if (s.step === 1) {
      if (!s.demo.date) { const d = firstFreeDay(); patch({ demo: { ...s.demo, date: d } }); return "day_" + d; }
      if (!s.demo.time) { const t = firstFreeTime(s.demo.date); patch({ demo: { ...s.demo, time: t } }); return "time_" + t.replace(":", ""); }
      return null;
    }
    if (s.step === 2) {
      const list = visibleFields(s.form).concat({ key: "confirmed", demo: true });
      const here = target && target.closest ? target.closest("[id^='q_']") : null;
      const from = here ? Math.max(0, list.findIndex((f) => "q_" + f.key === here.id)) : 0;
      const f = list.slice(from).concat(list.slice(0, from)).find((x) => !isAnswered(x, s.form));
      if (!f) return null;
      setAnswer(f.key, f.demo);
      return "mq_" + f.key + (f.type === "pills" || f.type === "yesno" ? "_" + f.options.indexOf(f.demo) : "");
    }
    if (s.step === 3) {
      if (busyRef.current["nda:nda"] != null) return null;
      upload("nda", "nda", null, "Mutual NDA (signed)");
      return "ndaDrop";
    }
    if (s.step === 4) {
      if (s.plan.id) return null;
      const id = suggestedPlan(s.form) || "growth";
      patch({ plan: { id, submitted: false } });
      return "plan_" + id;
    }
    const kind = s.step === 5 ? "commercials" : "kyb";
    const d = listOf(kind).find((x) => !fileOf(kind, x.id) && busyRef.current[kind + ":" + x.id] == null);
    if (!d) return null;
    if (kind === "kyb") setGroup(kybGroups(s).find((g) => g.docs.includes(d)).id);
    upload(kind, d.id, null, d.name);
    return "doc_" + d.id;
  }
  function fillAll() {
    for (let i = 0; i < 40 && fillNext(null); i++);
    requestAnimationFrame(() => primary.current && primary.current.focus({ preventScroll: true }));
  }

  function reveal(id) {
    requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (!el) return;
      const box = el.closest("[id^='q_'], label") || el;
      box.scrollIntoView({ block: "center", behavior: "smooth" });
      const target = el.matches("input, select, button") ? el : el.querySelector("input, select, button");
      if (target && !el.matches("li")) target.focus({ preventScroll: true });
    });
  }

  const fillRef = useRef(null);
  fillRef.current = viewing ? null : fillNext;       // the viewer has its own Tab order
  useEffect(() => {
    let filled = false;   // the last Tab filled something, so the next one may move to the main button
    function onKeyDown(e) {
      if (e.key !== "Tab" || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || !fillRef.current) return;
      let id = null;
      flushSync(() => { id = fillRef.current(e.target); });
      if (id) {
        filled = true;
        reveal(id);
      } else if (filled && primary.current && !primary.current.disabled && document.activeElement !== primary.current) {
        filled = false;
        primary.current.focus();
      } else {
        filled = false;
        return;             // nothing left to fill: Tab moves focus as usual
      }
      e.preventDefault();
      e.stopPropagation();
    }
    // on window, so it runs before the page-wide Tab helper
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, []);

  useEffect(() => { import("./pdfjs").catch(() => {}); }, []);   // so the first document opens quickly

  useEffect(() => {
    if (!menu) return undefined;
    const close = (e) => { if (!e.target.closest(".sidebar-top-action")) setMenu(false); };
    const esc = (e) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("click", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("click", close); document.removeEventListener("keydown", esc); };
  }, [menu]);

  /* ---------- What the action bar offers ---------- */
  const next = nextStep(state, n);
  const nextNeedsWork = next && ["action", "progress"].includes(statusOf(state, next));
  let main = null;
  if (status === "action") {
    if (n === 1) main = { label: "Confirm booking", off: !state.demo.date || !state.demo.time, go: () => send(1, (s) => ({ demo: { ...s.demo, booked: true } })) };
    if (n === 2) main = { label: "Submit questionnaire", go: submitForm };
    if (n === 4) main = { label: state.plan.id ? "Choose " + getPlan(state.plan.id).name : "Choose a plan", off: !state.plan.id, go: () => send(4, (s) => ({ plan: { ...s.plan, submitted: true } })) };
    if (n === 6) main = { label: "Submit for approval", off: !kybDocs(state).every((d) => state.kyb[d.id]), go: () => { setGroup("company"); send(6, () => ({ kybSubmitted: true })); } };
  } else if (next && (status === "approved" || (status === "review" && nextNeedsWork))) {
    main = { label: (status === "approved" ? "Continue to " : "Meanwhile, start ") + "step " + next, go: () => goTo(next), next: true };
  }

  // Previous: the nearest earlier step that is open
  const before = STEPS.map((s) => s.n).filter((k) => k < n && isOpen(state, k)).pop();

  const waitingDocs = (kind) => listOf(kind).filter((d) => state[kind][d.id] && !state[kind][d.id].approved).length;
  let demo = [];
  if (status === "review" && n <= 4) {
    demo = [[["Mark demo as done", "Approve questionnaire", "Approve NDA", "Confirm plan"][n - 1], () => approve(n)]];
  } else if (n === 5 && status !== "approved" && waitingDocs("commercials")) {
    demo = [["Approve next", () => approveDocs("commercials", 5, false)], ["Approve all", () => approveDocs("commercials", 5, true)]];
  } else if (n === 6 && status === "review") {
    demo = [["Approve next", () => approveDocs("kyb", 6, false)], ["Approve all", () => approveDocs("kyb", 6, true)]];
  } else if (n === 7 && status === "progress") {
    demo = [["Next milestone", () => sandbox(false)], ["Complete all", () => sandbox(true)]];
  } else if (n === 8 && status === "review") {
    demo = [["Complete final checks", finalChecks]];
  }
  const unfilled = {
    1: () => !state.demo.date || !state.demo.time,
    2: () => !state.form.confirmed || visibleFields(state.form).some((f) => !isAnswered(f, state.form)),
    3: () => busy["nda:nda"] == null,
    4: () => !state.plan.id,
    5: () => commercialDocs(state).some((d) => !state.commercials[d.id] && busy["commercials:" + d.id] == null),
    6: () => kybDocs(state).some((d) => !state.kyb[d.id] && busy["kyb:" + d.id] == null)
  };
  const canFill = status === "action" && !demo.length && unfilled[n]();

  const docProps = (kind) => ({
    state,
    status,
    files: state[kind],
    busy: Object.fromEntries(Object.entries(busy).filter(([k]) => k.startsWith(kind + ":")).map(([k, v]) => [k.slice(kind.length + 1), v])),
    onFiles: (picked, id) => uploadMany(kind, picked, id),
    onReject: reject,
    onOpenSource: openSource,
    onView: (d) => view(kind, d.id, d.name)
  });

  const head = n === 8 && status === "approved" ? null : copyFor(state, n, status);
  const doneCount = Object.keys(state.done).length;
  const est = estimates(state);
  const time = status === "action" || status === "progress" ? "Usually takes " + daysLabel(n) + ". Opened " + ago(openedAt(state, n)) + "." : null;
  const wide = (n === 1 && status === "action") || n >= 6;
  const estimate = (
    <dl className="mc-est">
      <div><dt>{state.done[8] ? "Went live" : "Estimated go-live"}</dt><dd>{fmtDate(est.goLive)}</dd></div>
      <div><dt>{state.done[5] ? "First bill" : "Expected first bill"}</dt><dd>{fmtDate(est.firstBill)}</dd></div>
    </dl>
  );

  return (
    <div className="app mc" id="merchantApp">
      {/* ───────────── The eight steps ───────────── */}
      <aside className="sidebar">
        <div className="mc-who">
          <span className="mc-who-name">{COMPANY}</span>
          <span className="mc-who-sub">{doneCount + " of " + STEPS.length + " steps done"}</span>
        </div>
        <div className="sidebar-top-action">
          <button type="button" className="btn-scenario-trigger" title="Demo menu" aria-label="Demo menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>
          </button>
          <div className="scenario-popover" hidden={!menu}>
            <div className="scenario-popover-title">Start the demo at</div>
            {STEPS.map((s) => (
              <button type="button" className="scenario-popover-item" key={s.n} onClick={() => restart(stateAtStep(s.n))}>{s.n + ". " + s.title}</button>
            ))}
            <div className="scenario-popover-sep"></div>
            <button type="button" className="scenario-popover-item" onClick={onExit}>Back to account types</button>
          </div>
        </div>

        <ol className="stepper mc-stepper" ref={stepper}>
          {STEPS.map((s) => {
            const st = statusOf(state, s.n);
            return (
              <li key={s.n} className={"step mc-step is-" + st + (s.n === n ? " is-current" : "")}>
                <button type="button" disabled={st === "locked"} aria-current={s.n === n ? "step" : undefined} onClick={() => goTo(s.n)}>
                  <span className="step-dot">{st === "approved" ? I.check : s.n}</span>
                  <span className="step-text">
                    <span className="step-title">{s.title}</span>
                    <span className="step-sub">{statusLabel(state, s.n)}</span>
                  </span>
                  {st === "locked" ? <span className="mc-step-lock">{I.lock}</span> : null}
                  <span className="mc-step-days">{st === "approved" ? fmtDate(state.done[s.n]).replace(/ \d{4}$/, "") : daysLabel(s.n)}</span>
                </button>
              </li>
            );
          })}
        </ol>
        {estimate}
        <div className="sidebar-art"><img src="assets/globe%20img.png" alt="" aria-hidden="true" /></div>
      </aside>

      {/* ───────────── The current step ───────────── */}
      <main className="main">
        <header className="topbar">
          <NativeBack />
          <span className="logo"><img src="assets/Coloured.png" alt="Qwid" width="1700" height="628" /></span>
          <NativeTitle />
        </header>

        <section className="m-progress" aria-label="Onboarding progress">
          <div className="m-progress-main">
            <span className="m-ring" aria-hidden="true">
              <svg viewBox="0 0 64 64">
                <defs><linearGradient id="mcRingGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#5BC0FF" /><stop offset="100%" stopColor="#0078E0" /></linearGradient></defs>
                <circle className="m-ring-track" cx="32" cy="32" r="27" />
                <circle className="m-ring-fill" cx="32" cy="32" r="27" style={{ strokeDasharray: RING_LEN, strokeDashoffset: RING_LEN * (1 - n / 8) }} />
              </svg>
              <span className="m-ring-v"><span>{n}</span><small>/8</small></span>
            </span>
            <span className="m-progress-text">
              <span className="m-progress-eyebrow">{"Step " + n + " of 8"}</span>
              <span className="m-progress-title">{stepOf(n).title}</span>
              <span className="m-progress-next"><span>{statusLabel(state, n) + (status === "approved" ? "" : ", usually " + daysLabel(n))}</span></span>
            </span>
          </div>
          <div className="m-segs">
            {STEPS.map((s) => {
              const st = statusOf(state, s.n);
              return (
                <button
                  type="button" key={s.n}
                  className={"m-seg" + (st === "approved" ? " is-done" : "") + (st === "review" ? " is-review" : "") + (s.n === n ? " is-current" : "")}
                  aria-label={"Step " + s.n + ": " + s.title + ", " + statusLabel(state, s.n)}
                  disabled={st === "locked" || s.n === n} onClick={() => goTo(s.n)}
                />
              );
            })}
          </div>
        </section>

        <section className={"content view mc-view" + (wide ? " mc-view--wide" : "")} data-step-title={stepOf(n).title} key={n}>
          {head ? <StepHead tone={status} status={tagFor(state, n, status)} title={head[0]} sub={head[1]} time={time} /> : null}

          {n === 1 ? <StepDemo state={state} status={status} onPick={(p) => patch((s) => ({ demo: { ...s.demo, ...p } }))} onChange={() => patch((s) => ({ demo: { ...s.demo, booked: false } }))} /> : null}
          {n === 2 && status === "review" ? <WaitTrack who="Qwid Operations is reviewing your answers" days={stepOf(2).days} from={sentAt(state, 2)} by={est.end[2]} /> : null}
          {n === 3 && status === "review" ? <WaitTrack who="Qwid Operations is checking your signed copy" days={stepOf(3).days} from={sentAt(state, 3)} by={est.end[3]} /> : null}
          {n === 2 ? <StepQuestionnaire state={state} status={status} missing={missing} onSet={setAnswer} /> : null}
          {n === 3 ? (
            <StepNda
              state={state} status={status} busy={busy["nda:nda"]}
              getBlob={() => blobOf("nda", "nda")} onOpen={() => openSource("nda")} onSave={() => download(ndaPdf(false), "Mutual NDA.pdf")}
              onFiles={(f) => upload("nda", "nda", f[0])} onReject={reject} onView={() => view("nda", "nda", "Signed mutual NDA")}
            />
          ) : null}
          {n === 4 ? <StepPlan state={state} status={status} onPick={(id) => patch({ plan: { id, submitted: false } })} onChange={() => patch((s) => ({ plan: { ...s.plan, submitted: false } }))} /> : null}
          {n === 5 ? <StepCommercials {...docProps("commercials")} /> : null}
          {n === 6 ? <StepKyb {...docProps("kyb")} group={group} onGroup={setGroup} /> : null}
          {n === 7 ? <StepApi state={state} status={status} onCopy={copy} /> : null}
          {n === 8 ? <StepLive state={state} status={status} running={running} /> : null}

          <div className="mc-est-main">{estimate}</div>

          {main || demo.length || canFill || before ? (
            <nav className="actions actions--docked mc-actions" aria-label="Step actions">
              <div className="actions-inner">
                {before ? <button type="button" className="btn-back" data-nav="back" onClick={() => goTo(before)}>{I.back}Previous</button> : null}
                {demo.length ? (
                  <div className="mc-demo" title="Prototype only: stands in for Qwid">
                    <span className="mc-demo-tag">Demo</span>
                    {demo.map(([label, go]) => <button type="button" key={label} disabled={running} onClick={go}>{label}</button>)}
                  </div>
                ) : canFill ? (
                  <div className="mc-demo" title="Prototype only">
                    <span className="mc-demo-tag">Demo</span>
                    <button type="button" onClick={fillAll}>Fill in for me</button>
                    <span className="mc-demo-hint">or press <kbd>Tab</kbd></span>
                  </div>
                ) : null}
                {main ? (
                  <button type="button" className="btn-continue" ref={primary} disabled={main.off} onClick={main.go}>{main.label}{main.next ? ICON_NEXT : null}</button>
                ) : null}
              </div>
            </nav>
          ) : null}
        </section>
      </main>
      {viewing ? <Viewer doc={viewing} onClose={() => setViewing(null)} /> : null}
    </div>
  );
}
