/* ============================================================
   QWID — Merchant admin (/merchant-admin)
   Where the Qwid team creates, tracks and manages merchants.
   Screens live behind the address hash (#/merchants, #/billing …)
   so Back, Forward and reload all work. Changes are saved in this
   browser; emails and reminders are not really sent (prototype).
   ============================================================ */

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRefState } from "../lib/useRefState";
import { useToasts } from "../lib/useToasts";
import Billing from "./Billing";
import Merchant from "./Merchant";
import Merchants from "./Merchants";
import NewOnboarding from "./NewOnboarding";
import Nudge from "./Nudge";
import Overview from "./Overview";
import Reminders from "./Reminders";
import Steps from "./Steps";
import { load, look, newMerchant, sampleStore, save } from "./data";
import { I } from "./ui";

const NAV = [
  { to: "", label: "Overview", icon: I.overview },
  { to: "merchants", label: "Merchants", icon: I.merchants },
  { group: "Settings" },
  { to: "steps", label: "Onboarding steps", short: "Steps", icon: I.steps },
  { to: "billing", label: "Billing", icon: I.billing },
  { to: "reminders", label: "Reminders", icon: I.bell }
];

function readRoute() {
  const [path, query] = window.location.hash.replace(/^#\/?/, "").split("?");
  const [page = "", id] = path.split("/");
  return { page, id: id ? decodeURIComponent(id) : null, query: new URLSearchParams(query || "") };
}
export const go = (to) => { window.location.hash = "/" + to; };

export default function AdminApp() {
  const [store, setStore, ref] = useRefState(load);
  const [route, setRoute] = useState(readRoute);
  const [draft, setDraft] = useState(null);          // unsaved changes to the onboarding steps
  const [nudging, setNudging] = useState(null);      // the merchant being nudged
  const [created, setCreated] = useState(null);      // the merchant just created
  const [menu, setMenu] = useState(false);
  const [toasts, toast] = useToasts(3000);
  const menuBox = useRef(null);

  useEffect(() => {
    const on = () => {
      const next = readRoute();
      setRoute(next);
      setCreated((c) => (c === next.id ? c : null));   // the "share the link" heading only greets a new merchant once
      setMenu(false);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [route.page, route.id]);
  useEffect(() => { import("../onboarding/merchant/pdfjs").catch(() => {}); }, []);   // so the first document opens quickly

  useEffect(() => {
    if (!menu) return undefined;
    const out = (e) => { if (!menuBox.current.contains(e.target)) setMenu(false); };
    const esc = (e) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("mousedown", out);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", out); document.removeEventListener("keydown", esc); };
  }, [menu]);

  const commit = (next) => save(setStore(next));
  const setSettings = (part) => commit((s) => ({ ...s, settings: { ...s.settings, ...part } }));
  // change one merchant; `log` adds a line to its activity
  const update = (id, change, log) => commit((s) => ({
    ...s,
    merchants: s.merchants.map((m) => {
      if (m.id !== id) return m;
      const next = { ...m, ...(typeof change === "function" ? change(m) : change) };
      return log ? { ...next, log: [{ at: Date.now(), text: log }, ...m.log] } : next;
    })
  }));
  function create(form) {
    const m = newMerchant(form, ref.current.settings, ref.current.merchants);
    commit((s) => ({ ...s, merchants: [m, ...s.merchants] }));
    setCreated(m.id);
    go("merchants/" + m.id);
  }
  function reset() {
    commit(sampleStore());
    setDraft(null);
    setMenu(false);
    go("");
    toast("Sample data restored.");
  }

  const { settings } = store;
  const views = useMemo(() => store.merchants.map((m) => look(store.settings, m)), [store]);
  const page = route.page === "new" ? "merchants" : route.page;
  const current = NAV.find((n) => n.to === page) || NAV[0];
  const view = route.page === "merchants" && route.id ? views.find((v) => v.m.id === route.id) : null;
  const leaf = route.page === "new" ? "New onboarding" : route.id ? (view ? view.m.name : "Not found") : null;
  const common = { settings, views, toast, go, onNudge: setNudging };

  useEffect(() => { document.title = (leaf || current.label) + " · Qwid merchant admin"; }, [leaf, current]);

  let screen;
  if (route.page === "new") screen = <NewOnboarding {...common} onCreate={create} />;
  else if (route.page === "merchants" && route.id) screen = <Merchant key={route.id} {...common} v={view} isNew={created === route.id} onUpdate={update} />;
  else if (route.page === "merchants") screen = <Merchants key={route.query.toString()} {...common} filter={route.query.get("show")} />;
  else if (route.page === "steps") screen = <Steps {...common} draft={draft} onDraft={setDraft} onSave={(steps) => { setSettings({ steps }); setDraft(null); toast("Onboarding steps saved."); }} />;
  else if (route.page === "billing") screen = <Billing {...common} onSave={(billing) => { setSettings({ billing }); toast("Billing rule saved."); }} />;
  else if (route.page === "reminders") screen = <Reminders {...common} onUpdate={update} onSave={(reminders) => { setSettings({ reminders }); toast("Reminder settings saved."); }} />;
  else screen = <Overview {...common} />;

  return (
    <>
      <div className="db-app ma">
        <aside className="db-side">
          <a className="db-logo" href="#/" aria-label="Qwid merchant admin"><img src="assets/Coloured.png" alt="Qwid" width="1700" height="628" /></a>
          <nav className="db-nav" aria-label="Main">
            {NAV.map((n) => (n.group ? <span className="ma-nav-group" key={n.group}>{n.group}</span> : (
              <a key={n.to} className={"db-nav-item" + (n === current ? " is-active" : "")} href={"#/" + n.to} title={n.label} aria-current={n === current ? "page" : undefined}>
                {n.icon}<span className="ma-nav-full">{n.label}</span><span className="ma-nav-short">{n.short || n.label}</span>
                {n.to === "steps" && draft ? <i className="ma-nav-dot" title="Unsaved changes" /> : null}
              </a>
            )))}
          </nav>
        </aside>

        <div className="db-main">
          <header className="db-top">
            <a className="db-top-logo" href="#/" aria-label="Qwid merchant admin"><img src="assets/Coloured.png" alt="Qwid" width="1700" height="628" /></a>
            <nav className="ma-crumbs" aria-label="You are here">
              <span>Merchant admin</span>{I.next}
              {leaf ? <><a href={"#/" + current.to}>{current.label}</a>{I.next}<b>{leaf}</b></> : <b>{current.label}</b>}
            </nav>
            <div className="db-top-right ma-account" ref={menuBox}>
              <button type="button" className="ma-account-btn" aria-expanded={menu} aria-label="Account menu" onClick={() => setMenu(!menu)}>
                <span className="db-avatar">QO</span>
              </button>
              {menu ? (
                <div className="ma-menu">
                  <p><b>Qwid Operations</b>Merchant admin</p>
                  <button type="button" onClick={reset}>{I.reset}Restore sample data</button>
                </div>
              ) : null}
            </div>
          </header>
          <main className="db-content">{screen}</main>
        </div>
      </div>

      {nudging ? <Nudge settings={settings} v={views.find((v) => v.m.id === nudging)} onClose={() => setNudging(null)} onUpdate={update} toast={toast} /> : null}
      <div id="dbToastHost" aria-live="polite">
        {toasts.map((t) => <div className={"db-toast" + (t.leaving ? " is-leaving" : "")} key={t.id}>{t.msg}</div>)}
      </div>
    </>
  );
}
