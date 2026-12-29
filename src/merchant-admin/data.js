/* ============================================================
   QWID — Merchant admin: settings, sample merchants and the
   rules that work out each merchant's steps, status and dates.
   ============================================================ */

import {
  ADMIN_STORE, KYB_GROUPS, MILESTONES, PLANS, STEPS, addDays, addMonths, daysBetween, demoForm,
  firstFreeDay, fmtDate, iso
} from "../onboarding/merchant/data";
import { COUNTRIES } from "../onboarding/setup/data";

export { MILESTONES, addDays, addMonths, daysBetween, fmtDate, iso };

export const TEAMS = ["Operations", "Compliance", "Product", "Engineering", "Finance"];
export const USE_CASES = ["Collection", "Payout", "Remittance", "Card", "Virtual account"];
export const PLAN_OPTIONS = PLANS.map((p) => ({ value: p.id, label: p.name }));
export const planName = (id) => (PLANS.find((p) => p.id === id) || {}).name || "";
export const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({ value: c.code, label: c.name, flag: c.code })).sort((a, b) => a.label.localeCompare(b.label));
export const countryName = (code) => (COUNTRIES.find((c) => c.code === code) || {}).name || "";
export const plural = (n, word) => n + " " + word + (n === 1 ? "" : "s");

/* ---------- Settings ---------- */
const IDS = ["demo", "questionnaire", "nda", "plan", "commercials", "kyb", "api", "live"];
const TEAM_OF = ["Operations", "Compliance", "Compliance", "Operations", "Finance", "Compliance", "Engineering", "Engineering"];
const SEES = [
  "Pick a time to see Qwid with our team and ask us anything.",
  "Tell us about your business, expected transactions and compliance.",
  "Read and sign the mutual NDA, then upload the signed copy.",
  "Pick the plan that fits how you’ll use Qwid.",
  "Sign the commercial agreement and pay the setup fee.",
  "Upload every document, then submit them together for approval.",
  "Build and test in the sandbox. This page updates as you reach each milestone.",
  "Your part is done. Qwid is completing the last checks."
];

export function defaultSettings() {
  return {
    steps: STEPS.map((s, i) => ({
      id: IDS[i],
      name: s.title,
      sees: SEES[i],
      who: IDS[i] === "live" ? "qwid" : "merchant",
      team: TEAM_OF[i],
      days: s.days,
      after: s.needs.map((n) => IDS[n - 1]),
      attachment: IDS[i] === "nda" ? { type: "file", value: "Qwid mutual NDA.pdf" } : null,
      docs: IDS[i] === "commercials" ? ["Signed commercial agreement", "Setup fee receipt"]
        : IDS[i] === "kyb" ? KYB_GROUPS.flatMap((g) => g.docs.map((d) => d.name))
        : []
    })),
    billing: { from: "agreement", grace: 2 },
    reminders: { on: true, every: 3 }
  };
}

// a step can only unlock after steps above it. After a move, a rule that no longer fits is
// swapped for the step directly above; returns the steps and the names of any that changed
export function tidyOrder(steps) {
  const changed = [];
  const out = steps.map((s, i) => {
    const above = steps.slice(0, i).map((x) => x.id);
    const kept = s.after.filter((id) => above.includes(id));
    if (kept.length === s.after.length) return s;
    changed.push(s.name);
    return { ...s, after: kept.length || !i ? kept : [above[i - 1]] };
  });
  return { steps: out, changed };
}
// whatever waited for the removed step now waits for what that step waited for
export function removeStep(steps, id) {
  const gone = steps.find((s) => s.id === id);
  return steps.filter((s) => s.id !== id).map((s) => (
    s.after.includes(id) ? { ...s, after: [...new Set(s.after.flatMap((a) => (a === id ? gone.after : [a])))] } : s
  ));
}

/* ---------- One merchant's steps ---------- */
export function stepsFor(settings, m) {
  const own = m.custom || {};
  const all = settings.steps;
  const off = (id) => id !== "live" && !!(own[id] && own[id].off);
  const reach = (id) => (off(id) ? all.find((s) => s.id === id).after.flatMap(reach) : [id]);
  return all.filter((s) => !off(s.id)).map((s) => {
    const c = own[s.id] || {};
    return {
      ...s,
      days: c.days || s.days,
      extra: c.docs || [],
      docs: s.docs.concat(c.docs || []),
      after: [...new Set(s.after.flatMap(reach))],
      attachment: (m.attachments && m.attachments[s.id]) || s.attachment
    };
  });
}

const RANK = { delayed: 0, risk: 1, track: 2, live: 3 };
export const STATUS = { delayed: "Delayed", risk: "At risk", track: "On track", live: "Live" };

// everything the screens show about a merchant, worked out from its record and the settings
export function look(settings, m) {
  const now = Date.now();
  const live = m.done.live || 0;
  let steps = stepsFor(settings, m);
  if (live) steps = steps.filter((s) => m.done[s.id]);
  const byId = Object.fromEntries(steps.map((s) => [s.id, s]));
  const before = (id) => { const s = byId[id]; return s ? s.after.flatMap((a) => [a, ...before(a)]) : []; };

  const end = {};
  steps = steps.map((s, i) => {
    const earlier = [...new Set(before(s.id))].filter((id) => byId[id]);
    const done = m.done[s.id] || 0;
    const open = !done && earlier.every((id) => m.done[id]);
    const opened = Math.max(m.created, ...earlier.map((id) => m.done[id] || 0));
    const elapsed = done ? 0 : Math.max(0, daysBetween(opened, now));
    end[s.id] = done || Math.max(now, addDays(Math.max(m.created, ...s.after.map((id) => end[id] || 0)), s.days));

    const files = m.docs[s.id] || {};
    const docs = s.docs.map((name) => ({ name, extra: s.extra.includes(name), state: done && !files[name] ? "approved" : files[name] || "missing" }));
    const count = (st) => docs.filter((d) => d.state === st).length;
    const withTeam = s.who === "qwid"
      || (docs.length ? !count("missing") && !count("rejected") : s.id === "api" ? m.api === MILESTONES.length : !!m.handed[s.id]);
    const tone = done ? "done" : !open ? "upcoming" : elapsed > s.days ? "delayed" : elapsed >= s.days * 0.75 ? "risk" : "track";
    return {
      ...s, n: i + 1, done, open, opened, elapsed, tone, docs, approved: count("approved"), toReview: count("review"), missing: count("missing") + count("rejected"),
      waiting: open ? (withTeam ? s.team : "merchant") : null
    };
  });

  const open = steps.filter((s) => s.open).sort((a, b) => RANK[a.tone] - RANK[b.tone] || b.elapsed / b.days - a.elapsed / a.days);
  const goLive = live || m.goLive || end.live;
  return {
    m, steps, open, main: open[0] || null, end,
    status: live ? "live" : open.length ? open[0].tone : "track",
    doneCount: steps.filter((s) => s.done).length,
    goLive, goLiveNote: live ? "Live" : m.goLive ? "Confirmed" : "Estimate",
    onQwid: open.some((s) => s.waiting !== "merchant")
  };
}

/* ---------- Billing ---------- */
export function billing(v, rule) {
  const signed = v.end.commercials;
  const fromAgreement = rule.from === "agreement" && !!signed;
  const base = fromAgreement ? signed : v.goLive;
  const grace = v.m.grace == null ? rule.grace : v.m.grace;
  return {
    from: fromAgreement ? "agreement" : "live",
    signed, base, grace, custom: v.m.grace != null,
    date: addMonths(base, grace).getTime(),
    note: (fromAgreement ? v.m.done.commercials : v.m.done.live) ? "Set" : "Expected"
  };
}

/* ---------- Reminders ----------
   Counted from the step opening or the last nudge, whichever is later, then every few days. */
export function reminder(settings, v) {
  const step = v.open.find((s) => s.waiting === "merchant");
  if (!step) return null;
  const today = Date.now();
  if (v.m.remindAt && daysBetween(today, v.m.remindAt) >= 0) return { step, date: v.m.remindAt, inDays: daysBetween(today, v.m.remindAt) };
  const from = Math.max(step.opened, v.m.nudged || 0);
  const every = settings.reminders.every;
  const date = addDays(from, every * Math.max(1, Math.ceil(daysBetween(from, today) / every)));
  return { step, date, inDays: daysBetween(today, date) };
}
export const inDaysLabel = (n) => (n === 0 ? "Today" : n === 1 ? "Tomorrow" : "In " + n + " days");

/* ---------- The merchant's link ---------- */
// the address merchants are given, and where it opens in this prototype
export const merchantLink = (m) => "https://qwid.io/merchants/" + m.id;
export const previewUrl = (m) => new URL("./?merchant=" + m.id, window.location.href.replace(/#.*$/, "").replace(/[^/]*$/, "")).href;

export function newId(name, merchants) {
  const base = name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "merchant";
  let id = base, n = 2;
  while (merchants.some((m) => m.id === id)) id = base + "-" + n++;
  return id;
}

/* ---------- Sample merchants (made up) ---------- */
const DOCS = KYB_GROUPS.flatMap((g) => g.docs.map((d) => d.name));
const files = (approved, review, rejected = 0) => Object.fromEntries(DOCS.slice(0, approved + review + rejected).map((name, i) => [name, i < approved ? "approved" : i < approved + review ? "review" : "rejected"]));

function sample(settings, name, contact, country, useCase, plan, created, doneDaysAgo, more = {}) {
  const at = (d) => addDays(Date.now(), -d);
  const done = Object.fromEntries(Object.entries(doneDaysAgo).map(([k, d]) => [k, at(d)]));
  const stepName = (id) => settings.steps.find((s) => s.id === id).name;
  const slug = name.toLowerCase().replace(/ /g, "");
  return {
    id: newId(name, []), name, contact, email: contact.toLowerCase().replace(/ /g, ".") + "@example.com",
    country, useCase, plan, created: at(created), invited: at(created), done, handed: {}, docs: {}, custom: null, api: 0,
    answers: done.questionnaire ? { ...demoForm(), website: "https://" + slug + ".com", countries: [country], licence: "Business operating licence", ...more.answers } : null,
    demo: { date: iso(new Date(done.demo || addDays(Date.now(), 1))), time: "11:00" },
    grace: null, goLive: null, nudged: 0, remindAt: null, attachments: {},
    ...more.record,
    log: [{ at: at(created), text: "Onboarding created and invite sent" }]
      .concat(Object.entries(done).map(([k, t]) => ({ at: t, text: "Signed off " + stepName(k) }))).sort((a, b) => b.at - a.at)
  };
}

export function sampleStore() {
  const settings = defaultSettings();
  const add = (...a) => sample(settings, ...a);
  const early = { demo: 50, questionnaire: 46, nda: 40, plan: 36, commercials: 15 };
  return {
    settings,
    merchants: [
      add("Halo Lending", "Amara Odhiambo", "KE", "Payout", "growth", 53, early,
        { answers: { industry: "Lending", useCases: ["Payouts", "Card issuance"], years: "3 to 5 years", customers: "Both" }, record: { docs: { kyb: files(13, 3) }, api: 3 } }),
      add("Tundra Mart", "Kojo Mensah", "GH", "Collection", "", 11, { demo: 8 }),
      add("Lumen Health", "Thandi Nkosi", "ZA", "Virtual account", "launch", 42, { demo: 38, questionnaire: 34, nda: 28, plan: 25, kyb: 12, commercials: 18 },
        { answers: { industry: "Healthcare", useCases: ["Virtual accounts"] }, record: { api: 5 } }),
      add("Nova Logistics", "Eric Habimana", "RW", "Payout", "", 9, { demo: 6, questionnaire: 2 },
        { answers: { industry: "Logistics", useCases: ["Payouts"] } }),
      add("Brightpath Schools", "Sarah Nakato", "UG", "Collection", "", 1, {}),
      add("Arcadia Travel", "James Whitfield", "GB", "Card", "enterprise", 12, { demo: 9, questionnaire: 6, nda: 2 },
        { answers: { industry: "Travel and hospitality", useCases: ["Card issuance"], volume: "Over 20 million" }, record: { handed: { plan: true }, docs: { kyb: files(2, 3) } } }),
      add("Ferro Payroll", "Ngozi Eze", "NG", "Payout", "scale", 19, { demo: 16, questionnaire: 13, nda: 9, plan: 4 },
        { answers: { industry: "Fintech", useCases: ["Payouts", "Virtual accounts"], volume: "5 million to 20 million" }, record: { docs: { kyb: files(11, 9), commercials: { "Signed commercial agreement": "review" } } } }),
      add("Orbit Rides", "Daniel Mwangi", "KE", "Collection", "growth", 58, { demo: 55, questionnaire: 52, nda: 48, plan: 45, commercials: 38, kyb: 20, api: 1 },
        { answers: { industry: "Logistics" }, record: { api: 7 } }),
      add("Kiva Remit", "Chloe Tremblay", "CA", "Remittance", "scale", 92, { demo: 89, questionnaire: 86, nda: 82, plan: 79, commercials: 72, kyb: 60, api: 23, live: 21 },
        { answers: { industry: "Fintech", useCases: ["Remittance"] }, record: { api: 7 } })
    ]
  };
}

export function newMerchant(form, settings, merchants) {
  const now = Date.now();
  const done = form.plan && !(form.custom && form.custom.plan && form.custom.plan.off) && settings.steps.some((s) => s.id === "plan") ? { plan: now } : {};
  return {
    id: newId(form.name.trim(), merchants), name: form.name.trim(), contact: form.contact.trim(), email: form.email.trim(),
    country: form.country, useCase: form.useCase, plan: form.plan, created: now, invited: 0, done, handed: {}, docs: {}, custom: form.custom,
    api: 0, answers: null, demo: { date: firstFreeDay(), time: "" }, grace: null, goLive: null, nudged: 0, remindAt: null, attachments: {},
    log: [{ at: now, text: "Onboarding created" }]
  };
}

/* ---------- Saved in this browser, so the team can come back to it ---------- */
export function load() {
  try {
    const s = JSON.parse(localStorage.getItem(ADMIN_STORE));
    if (s && s.settings && Array.isArray(s.merchants)) return s;
  } catch (e) {}
  return sampleStore();
}
export function save(store) {
  try { localStorage.setItem(ADMIN_STORE, JSON.stringify(store)); } catch (e) {}
}
export const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
