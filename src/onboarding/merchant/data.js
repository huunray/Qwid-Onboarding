/* ============================================================
   QWID — Merchant account onboarding: copy, options and the
   rules that decide each step's status.
   ============================================================ */

import { COMPARE, PLANS as EMBEDDED_PLANS } from "../../pricing/data";

/* Whose onboarding this is. A link shared from /merchant-admin carries the merchant (?merchant=halo-lending);
   without one, the example company is used. */
export const ADMIN_STORE = "qwid_merchant_admin_v1";
function invited() {
  const slug = new URLSearchParams(window.location.search).get("merchant");
  if (!slug || slug === "1") return null;
  try {
    const m = JSON.parse(localStorage.getItem(ADMIN_STORE)).merchants.find((x) => x.id === slug);
    if (m) return { name: m.name, contact: m.contact };
  } catch (e) {}
  // opened somewhere the admin's data isn't: read the name from the link
  const name = slug.replace(/[^a-z0-9]+/gi, " ").trim().slice(0, 60).replace(/\b\w/g, (c) => c.toUpperCase());
  return name ? { name, contact: name } : null;
}
const guest = invited();
export const COMPANY = guest ? guest.name : "Bright Spark School";
export const CONTACT = guest ? guest.contact : "Grace Namubiru";
export const MERCHANT_LINK = "qwid.io/merchant/bright-spark-school";
const SITE = "https://" + (COMPANY.toLowerCase().replace(/[^a-z0-9]/g, "") || "example") + ".com";

// needs: the steps that must be approved before this one opens
export const STEPS = [
  { n: 1, title: "Book a demo", needs: [], reviewer: "Qwid Operations", days: 3 },
  { n: 2, title: "Business questionnaire", needs: [1], reviewer: "Qwid Operations", days: 3 },
  { n: 3, title: "Sign NDA", needs: [2], reviewer: "Qwid Operations", days: 3 },
  { n: 4, title: "Choose a plan", needs: [3], reviewer: "Qwid Operations", days: 3 },
  { n: 5, title: "Commercials and setup fee", needs: [4], reviewer: "Qwid Finance", days: 7 },
  { n: 6, title: "Business KYB", needs: [3], reviewer: "Qwid Compliance", days: 14 },
  { n: 7, title: "Integrate API", needs: [5], reviewer: "Qwid Engineering", days: 21 },
  { n: 8, title: "Go live", needs: [6, 7], reviewer: "Qwid Engineering", days: 2 }
];

/* ---------- Step 2: questionnaire ---------- */
const YES_NO = ["Yes", "No"];

// demo: what Tab fills in. type: select | multi | countries | pills | text
export const SECTIONS = [
  {
    title: "Business",
    fields: [
      { key: "industry", type: "select", label: "Industry", demo: "Education",
        options: ["Fintech", "Lending", "Banking", "Insurance", "Education", "E-commerce and retail", "Healthcare", "Logistics", "Travel and hospitality", "Other"] },
      { key: "useCases", type: "multi", label: "Main use cases", placeholder: "Select all that apply", demo: ["Collections", "Payouts"],
        options: ["Collections", "Payouts", "Remittance", "Card issuance", "Virtual accounts", "Currency exchange"] },
      { key: "countries", type: "countries", label: "Countries you transact with", placeholder: "Select countries", demo: ["UG", "KE", "GB"] },
      { key: "website", type: "text", label: "Website", placeholder: "https://", demo: SITE },
      { key: "years", type: "pills", label: "Years in operation", demo: "5 to 10 years",
        options: ["Under 1 year", "1 to 3 years", "3 to 5 years", "5 to 10 years", "Over 10 years"] },
      { key: "customers", type: "pills", label: "Who are your customers?", demo: "Individuals (B2C)",
        options: ["Individuals (B2C)", "Businesses (B2B)", "Both"] }
    ]
  },
  {
    title: "Transaction profile",
    fields: [
      { key: "txCount", type: "pills", label: "Expected monthly transaction count", demo: "1,000 to 10,000",
        options: ["Under 1,000", "1,000 to 10,000", "10,000 and above"] },
      { key: "volume", type: "pills", label: "Expected monthly volume (USD)", demo: "1 million to 5 million",
        options: ["Under 50,000", "50,000 to 250,000", "250,000 to 1 million", "1 million to 5 million", "5 million to 20 million", "Over 20 million"] },
      { key: "goLive", type: "pills", label: "When do you want to go live?", demo: "1 to 3 months",
        options: ["Within 1 month", "1 to 3 months", "3 to 6 months", "Over 6 months"] }
    ]
  },
  {
    title: "Compliance",
    fields: [
      { key: "regulated", type: "pills", label: "Is your business licensed or regulated?", demo: "Yes",
        options: ["Yes", "No", "Application in progress"] },
      { key: "licence", type: "text", label: "Licence type and regulator", optional: true, placeholder: "Private school licence, Ministry of Education",
        demo: "Private school licence, Ministry of Education", when: (f) => f.regulated && f.regulated !== "No" },
      { key: "aml", type: "yesno", label: "Do you have an AML/CFT compliance programme?", demo: "Yes", options: YES_NO },
      { key: "sanctions", type: "yesno", label: "Any sanctions or regulatory actions?", demo: "No", options: YES_NO,
        info: "Answer Yes if the business, or any of its directors or owners, has been sanctioned, fined, or investigated by a regulator or government body." },
      { key: "pep", type: "yesno", label: "Are any directors or owners politically exposed persons?", demo: "No", options: YES_NO,
        info: "A politically exposed person holds, or recently held, a senior public role, such as a minister, judge or military leader. Close family and associates count too." }
    ]
  }
];

export const visibleFields = (form) =>
  SECTIONS.flatMap((s) => s.fields).filter((f) => !f.when || f.when(form));

export function isAnswered(field, form) {
  const v = form[field.key];
  return Array.isArray(v) ? v.length > 0 : !!(v && String(v).trim());
}

/* ---------- Step 4: plans (names, prices and setup fees come from the pricing page) ---------- */
const row = (label) => {
  for (const g of COMPARE) for (const r of g.rows) if (r[0] === label) return r[1];
  return [];
};
const FEES = row("Setup fee");
const VOLUMES = row("Monthly processing volume");
const money = (fee) => (/^[\d,.]+ USD$/.test(fee) ? "$" + fee.replace(/(\.00)? USD$/, "") : fee);

const FIT = {
  launch: "Get live quickly, with lower volumes",
  growth: "Lower rates as your volume grows",
  scale: "Best rates for high volumes",
  enterprise: "Custom rates and dedicated support"
};

const TERMS = row("Minimum term");

export const PLANS = EMBEDDED_PLANS.map((p, i) => ({
  ...p,
  fit: FIT[p.id],
  term: TERMS[i],
  fee: money(FEES[i]),            // "Waived" | "$750" | "$2,000" | "Custom"
  volume: VOLUMES[i]
}));

const PLAN_FOR_VOLUME = {
  "Under 50,000": "launch",
  "50,000 to 250,000": "launch",
  "250,000 to 1 million": "growth",
  "1 million to 5 million": "growth",
  "5 million to 20 million": "scale",
  "Over 20 million": "enterprise"
};
export const suggestedPlan = (form) => PLAN_FOR_VOLUME[form.volume] || null;
export const getPlan = (id) => PLANS.find((p) => p.id === id) || null;

/* ---------- Step 5: commercial documents ---------- */
export function commercialDocs(state) {
  const plan = getPlan(state.plan.id);
  const docs = [{
    id: "agreement",
    name: "Signed commercial agreement",
    hint: "Sign the agreement, then upload the signed copy.",
    open: "View agreement"
  }];
  // a plan with no setup fee has nothing to pay
  if (!plan || plan.fee !== "Waived") {
    docs.push({
      id: "fee",
      name: "Setup fee receipt",
      hint: plan && plan.fee.startsWith("$")
        ? "Pay " + plan.fee + " using the details on your invoice, then upload the receipt."
        : "Pay the fee agreed with Qwid Operations, then upload the receipt.",
      open: "View invoice"
    });
  }
  return docs;
}

/* ---------- Step 6: KYB documents ---------- */
export const KYB_GROUPS = [
  {
    id: "company", title: "Company registration",
    docs: [
      { id: "coi", name: "Certificate of incorporation" },
      { id: "moa", name: "Memorandum and articles of association" },
      { id: "tax", name: "Tax registration certificate" },
      { id: "addr", name: "Business proof of address" },
      { id: "licence", name: "Operating licence", ifRegulated: true },
      { id: "board", name: "Board resolution to onboard" }
    ]
  },
  {
    id: "people", title: "Ownership and people",
    docs: [
      { id: "directors", name: "Register of directors" },
      { id: "shareholders", name: "Register of shareholders" },
      { id: "ubo", name: "Ultimate beneficial owner declaration" },
      { id: "org", name: "Organisation chart" },
      { id: "dirid", name: "Director ID documents" },
      { id: "diraddr", name: "Director proof of address" },
      { id: "officer", name: "Compliance officer details" }
    ]
  },
  {
    id: "finance", title: "Finances",
    docs: [
      { id: "bank", name: "Last 6 months’ bank statements" },
      { id: "audited", name: "Latest audited financial statements" },
      { id: "sof", name: "Source of funds statement" }
    ]
  },
  {
    id: "policies", title: "Policies and website",
    docs: [
      { id: "amlpol", name: "AML/CFT policy" },
      { id: "kycpol", name: "KYC and customer due diligence policy" },
      { id: "terms", name: "Website and terms of service" },
      { id: "privacy", name: "Privacy policy" }
    ]
  }
];

// the operating licence is only asked for when the questionnaire says the business is regulated
export const kybGroups = (state) =>
  KYB_GROUPS.map((g) => ({ ...g, docs: g.docs.filter((d) => !d.ifRegulated || state.form.regulated !== "No") }));
export const kybDocs = (state) => kybGroups(state).flatMap((g) => g.docs);

/* ---------- Step 7: integration ----------
   Names, addresses, keys and requests below are stand-ins until the real sandbox is connected. */
export const MILESTONES = [
  { name: "Sandbox API keys generated", text: "Your test keys are ready to use." },
  { name: "Authentication working", text: "Your server can sign in to the sandbox." },
  { name: "Customer created", text: "You created a test customer through the API." },
  { name: "First test transaction", text: "A test payment went through from start to finish." },
  { name: "Webhooks received", text: "Your server is receiving our payment updates." },
  { name: "Test cases passed", text: "Every payment scenario behaves as expected." },
  { name: "Production details submitted", text: "Your live callback address is on file." }
];
export const TESTS_AT = 5;   // index of "Test cases passed"
export const TEST_CASES = [
  { name: "Successful payment", expect: "Payment is confirmed" },
  { name: "Declined payment", expect: "Customer sees a clear error" },
  { name: "Refund", expect: "Money returns to the payer" },
  { name: "Duplicate request", expect: "Customer is charged once" },
  { name: "Payout to bank account", expect: "Payout reaches the account" },
  { name: "Webhook retry", expect: "Missed update is sent again" }
];
export const SANDBOX = {
  url: "https://sandbox.qwid.io/v1",
  key: "qwid_test_7Hq2mX4pLs9vRk3f9a",
  webhook: SITE + "/qwid/webhooks"
};
// one line of sandbox activity per milestone reached
export const ACTIVITY = [
  { call: "POST /keys", result: "201 Created" },
  { call: "POST /auth/token", result: "200 OK" },
  { call: "POST /customers", result: "201 Created" },
  { call: "POST /payments", result: "201 Created" },
  { call: "payment.completed", result: "Delivered" },
  { call: "Test run", result: "6 of 6 passed" },
  { call: "PUT /production-details", result: "200 OK" }
];

/* ---------- Step 8 ---------- */
export const LIVE_CHECKS = [
  { todo: "Final checks", doing: "Final checks are ongoing", done: "Final checks done" },
  { todo: "Production keys", doing: "Issuing production keys", done: "Production keys issued" },
  { todo: "Go-live date", doing: "Recording your go-live date", done: "Go-live date recorded for billing" }
];

/* ---------- State ---------- */
export function initialState() {
  return {
    step: 1,
    done: {},                                    // step number → when it was approved
    started: Date.now(),
    sent: {},                                    // step number → when the merchant handed it over
    demo: { date: "", time: "", booked: false },
    form: { confirmed: false },
    formSubmitted: false,
    nda: null,                                   // the signed copy: { name, size, at, sample }
    plan: { id: "", submitted: false },
    commercials: {},                             // doc id → { name, size, at, sample, approved }
    kyb: {},
    kybSubmitted: false,
    api: { passed: 1, tests: 0 },
    live: 0                                      // how many LIVE_CHECKS are done
  };
}

export const stepOf = (n) => STEPS[n - 1];
export const isOpen = (state, n) => stepOf(n).needs.every((k) => state.done[k]);

// locked | action | progress | review | approved
export function statusOf(state, n) {
  if (state.done[n]) return "approved";
  if (!isOpen(state, n)) return "locked";
  switch (n) {
    case 1: return state.demo.booked ? "review" : "action";
    case 2: return state.formSubmitted ? "review" : "action";
    case 3: return state.nda ? "review" : "action";
    case 4: return state.plan.submitted ? "review" : "action";
    case 5: return commercialDocs(state).every((d) => state.commercials[d.id]) ? "review" : "action";
    case 6: return state.kybSubmitted ? "review" : "action";
    case 7: return "progress";
    default: return "review";
  }
}

export function statusLabel(state, n) {
  const st = statusOf(state, n);
  if (st === "locked") return "Opens after step" + (stepOf(n).needs.length > 1 ? "s " : " ") + stepOf(n).needs.join(" and ");
  if (n === 8) return st === "approved" ? "Live" : "Final checks";
  // the demo and the plan are followed up by a person rather than reviewed
  return { approved: n === 1 || n === 7 ? "Completed" : "Approved", review: n === 1 || n === 4 ? "Waiting for Qwid" : "In review", progress: "In progress", action: "Action required" }[st];
}

/* ---------- Timing ----------
   Every step has a usual length in days. A step's clock starts when the steps it needs are approved. */
export const daysLabel = (n) => stepOf(n).days + " days";
export const addDays = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
export const openedAt = (state, n) => Math.max(state.started, ...stepOf(n).needs.map((k) => state.done[k] || 0));

// when each step should be finished, following the steps it depends on
export function estimates(state) {
  const end = {};
  STEPS.forEach(({ n, needs, days }) => {
    end[n] = state.done[n] || addDays(Math.max(state.started, ...needs.map((k) => end[k])), days);
  });
  return { end, goLive: end[8], firstBill: addMonths(end[5], 2) };
}
export function sentAt(state, n) {
  if (n === 3) return state.nda.at;
  if (n === 5) return Math.max(...Object.values(state.commercials).map((f) => f.at));
  return state.sent[n] || openedAt(state, n);
}
const midnight = (t) => new Date(t).setHours(0, 0, 0, 0);
export const daysBetween = (a, b) => Math.round((midnight(b) - midnight(a)) / 86400000);
export function ago(t) {
  const d = daysBetween(t, Date.now());
  return d === 0 ? "today" : d === 1 ? "yesterday" : d + " days ago";
}

// where to go next: the first open step after this one that needs the merchant, wrapping round
export function nextStep(state, from) {
  const order = STEPS.map((s) => s.n).filter((n) => n !== from);
  const ahead = order.filter((n) => n > from).concat(order.filter((n) => n < from));
  return ahead.find((n) => ["action", "progress"].includes(statusOf(state, n)))
    || ahead.find((n) => statusOf(state, n) === "review")
    || null;
}

/* ---------- Demo data ---------- */
export const sampleFile = (name) => ({ name: name + ".pdf", size: 184320, at: Date.now(), sample: true });

export function demoForm() {
  const form = { confirmed: true };
  SECTIONS.forEach((s) => s.fields.forEach((f) => { form[f.key] = f.demo; }));
  return form;
}

// everything before step n answered and approved, so a demo can start there
export function stateAtStep(n) {
  const s = initialState();
  const now = Date.now();
  const day = firstFreeDay();
  s.step = n;
  for (let k = 1; k < n; k++) s.done[k] = now;
  if (n > 1) s.demo = { date: day, time: firstFreeTime(day), booked: true };
  if (n > 2) { s.form = demoForm(); s.formSubmitted = true; }
  if (n > 3) s.nda = sampleFile("Mutual NDA (signed)");
  if (n > 4) s.plan = { id: "growth", submitted: true };
  if (n > 5) commercialDocs(s).forEach((d) => { s.commercials[d.id] = { ...sampleFile(d.name), approved: true }; });
  if (n > 6) { kybDocs(s).forEach((d) => { s.kyb[d.id] = { ...sampleFile(d.name), approved: true }; }); s.kybSubmitted = true; }
  if (n > 7) s.api = { passed: MILESTONES.length, tests: TEST_CASES.length };
  return s;
}

/* ---------- Dates ---------- */
export const shortDay = (t) => new Date(t).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
export const DEMO_TIMES = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:00", "14:00", "14:30", "15:00", "16:00", "16:30"];

export const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
// demos run on working days from tomorrow, up to about two months ahead
export function isBookable(day) {
  const d = parseDay(day);
  const ahead = daysBetween(Date.now(), d);
  const holiday = (d.getMonth() === 11 && d.getDate() === 25) || (d.getMonth() === 0 && d.getDate() === 1);
  return ahead >= 1 && ahead <= 62 && d.getDay() % 6 !== 0 && !holiday;
}
// some times are already taken; the pattern is made up, but always the same for a given day
export const isFree = (day, time) => {
  let h = 7;
  for (const c of day + time) h = (h * 31 + c.charCodeAt(0)) % 9973;
  return h % 3 !== 0;
};
export const freeTimes = (day) => DEMO_TIMES.filter((t) => isFree(day, t));
export function firstFreeDay() {
  const d = new Date();
  do d.setDate(d.getDate() + 1); while (!isBookable(iso(d)) || !freeTimes(iso(d)).length);
  return iso(d);
}
export const firstFreeTime = (day) => freeTimes(day).find((t) => t >= "10:00") || freeTimes(day)[0];
export const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const fmtDate = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
export const fmtDay = (s) => parseDay(s).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
export function addMonths(t, n) {
  const d = new Date(t);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return d;
}
export const fmtSize = (b) => (b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB");
