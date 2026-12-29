/* ============================================================
   QWID Design System — page shell
   Sidebar navigation (active section, filter, mobile drawer),
   copy-to-clipboard with toasts, and the page content.
   ============================================================ */

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useToasts } from "../lib/useToasts";
import DesignSystemContent from "./Content";
import { COLOR_COUNT, copyText } from "./parts";

const NAV = [
  {
    head: "Foundations",
    links: [["colors", "Colors"], ["typography", "Typography"], ["spacing", "Spacing & grid"], ["radius", "Corner radius"], ["shadows", "Shadows"], ["icons", "Icons"], ["motion", "Motion"]]
  },
  {
    head: "Components",
    links: [["buttons", "Buttons"], ["inputs", "Input fields"], ["country", "Country selector"], ["options", "Option pills"], ["badges", "Badges & chips"], ["cards", "Cards"], ["person", "Person card"], ["documents", "Document upload"], ["checklist", "Requirements checklist"]]
  },
  {
    head: "Navigation",
    links: [["stepper", "Sidebar stepper"], ["progress", "Mobile progress"], ["actionbar", "Action bar"], ["tabs", "Wizard tabs"], ["menus", "Menus"], ["dashnav", "Dashboard navigation"]]
  },
  {
    head: "Feedback & overlays",
    links: [["dialogs", "Dialogs & sheets"], ["toasts", "Toasts"]]
  }
];

function isInView(el, container) {
  const r = el.getBoundingClientRect(), c = container.getBoundingClientRect();
  return r.top >= c.top && r.bottom <= c.bottom;
}

export default function DesignSystemApp() {
  const [toasts, toast] = useToasts(1800);
  const [filter, setFilter] = useState("");
  const [drawer, setDrawer] = useState(false);
  const [active, setActive] = useState(null);
  const [componentCount, setComponentCount] = useState(0);
  const navRef = useRef(null);

  useLayoutEffect(() => {
    setComponentCount(document.querySelectorAll('.ds-section[data-kind="component"]').length);
  }, []);

  /* ---------- Sidebar: active section ---------- */
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        setActive(en.target.id);
        const a = navRef.current.querySelector('a[href="#' + en.target.id + '"]');
        if (a && a.scrollIntoView && !isInView(a, navRef.current)) a.scrollIntoView({ block: "nearest" });
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    document.querySelectorAll(".ds-section").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  /* ---------- Generic copy targets (swatches, type specs, tokens) ---------- */
  useEffect(() => {
    function onClick(e) {
      const el = e.target.closest("[data-copy]");
      if (!el) return;
      const value = el.dataset.copy;
      copyText(value).then(() => {
        toast("Copied " + (el.dataset.copyLabel ? el.dataset.copyLabel + " — " : "") + value.split("\n")[0]);
      });
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [toast]);

  const q = filter.trim().toLowerCase();
  let anyShown = false;

  return (
    <>
      {/* ───────────── Sidebar ───────────── */}
      <aside className={"ds-side" + (drawer ? " is-open" : "")} aria-label="Design system sections">
        <a className="ds-brand" href="#top">
          <img src="assets/Coloured.png" alt="QWID by Blinqpay" width="1700" height="628" />
          {" "}
          <span className="ds-brand-tag">Design System</span>
        </a>
        {" "}
        <label className="ds-filter">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7.5" />
            <path d="m20.5 20.5-4.2-4.2" />
          </svg>
          {" "}
          <input type="search" id="dsFilter" placeholder="Filter sections" aria-label="Filter sections" value={filter} onChange={(e) => setFilter(e.target.value)} />
        </label>
        {" "}
        <nav className="ds-nav" ref={navRef}>
          {NAV.map((g) => {
            let shown = 0;
            const links = g.links.map(([id, label]) => {
              const hit = !q || label.toLowerCase().indexOf(q) > -1;
              if (hit) shown++;
              return (
                <Fragment key={id}>
                  {" "}
                  <a href={"#" + id} className={active === id ? "is-active" : undefined} hidden={!hit} onClick={() => setDrawer(false)}>{label}</a>
                </Fragment>
              );
            });
            if (shown) anyShown = true;
            return (
              <div className="ds-nav-group" key={g.head} hidden={shown === 0}>
                <div className="ds-nav-head">{g.head}</div>
                {links}
              </div>
            );
          })}
          <p className="ds-nav-empty" id="dsNavEmpty" hidden={anyShown}>No section matches.</p>
        </nav>
        <div className="ds-side-foot">
          <a className="ds-back" href="index.html">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5" />
              <path d="m11 18-6-6 6-6" />
            </svg>
            {" "}
            Back to onboarding
          </a>
        </div>
      </aside>
      <div className="ds-scrim" id="dsScrim" hidden={!drawer} onClick={() => setDrawer(false)}></div>

      {/* small screens: the sidebar becomes a drawer */}
      <header className="ds-topbar">
        <img src="assets/Coloured.png" alt="QWID by Blinqpay" width="1700" height="628" />
        {" "}
        <button type="button" className="ds-menu-btn" id="dsMenuBtn" onClick={() => setDrawer(true)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="8" y1="6" x2="21" y2="6" />
            <line x1="8" y1="12" x2="21" y2="12" />
            <line x1="8" y1="18" x2="21" y2="18" />
            <line x1="3" y1="6" x2="3.01" y2="6" />
            <line x1="3" y1="12" x2="3.01" y2="12" />
            <line x1="3" y1="18" x2="3.01" y2="18" />
          </svg>
          {" "}
          Sections
        </button>
      </header>

      <DesignSystemContent colorCount={COLOR_COUNT} componentCount={componentCount} onIconCopied={(name) => toast("Copied “" + name + "” icon SVG")} />

      <div id="dsToastHost">
        {toasts.map((t) => (
          <div className="qwid-toast" key={t.id} style={t.leaving ? { transition: "opacity .25s", opacity: "0" } : undefined}>{t.msg}</div>
        ))}
      </div>
    </>
  );
}
