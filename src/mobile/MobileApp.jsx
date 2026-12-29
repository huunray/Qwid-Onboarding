/* ============================================================
   QWID — Mobile view
   The whole onboarding runs inside a phone. The framed page picks
   up html.is-native (lib/native + native.css) and styles itself as
   an app; this page only draws the device: bezel, status bar,
   Dynamic Island and home indicator, and tells the app how much
   of the screen they cover.
   ============================================================ */

import { Fragment, useEffect, useRef, useState } from "react";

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

function clockText() {
  const d = new Date();
  return (d.getHours() % 12 || 12) + ":" + String(d.getMinutes()).padStart(2, "0");
}

export default function MobileApp() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("happy");
  const [clock, setClock] = useState(clockText);
  const menuRef = useRef(null);
  const screenRef = useRef(null);
  const deviceRef = useRef(null);

  useEffect(() => {
    function onDocClick(e) {
      if (!menuRef.current.contains(e.target)) setOpen(false);
    }
    function onKeyDown(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  // the device is drawn at true size and scaled down to fit the window;
  // on a real phone there is no drawing, so the app gets no status-bar insets
  useEffect(() => {
    const screen = screenRef.current;
    const device = deviceRef.current;
    const phone = window.matchMedia("(max-width: 480px)");
    function layout() {
      const drawn = !phone.matches;
      screen.setAttribute("data-device", drawn ? "1" : "0");
      screen.setAttribute("data-sat", drawn ? "54" : "0");
      screen.setAttribute("data-sab", drawn ? "34" : "0");
      try { if (screen.contentWindow.__nvApplyInsets) screen.contentWindow.__nvApplyInsets(); } catch (e) {}
      if (drawn) {
        let s = Math.max(0.4, Math.min(1, (window.innerHeight - 96) / 868, (window.innerWidth - 48) / 414));
        // snap so the screen lands on whole pixels (a fractional edge shows a light seam)
        s = Math.floor(390 * s) / 390;
        device.style.transform = "scale(" + s.toFixed(4) + ")";
      }
    }
    window.addEventListener("resize", layout);
    if (phone.addEventListener) phone.addEventListener("change", layout);
    layout();
    return () => {
      window.removeEventListener("resize", layout);
      if (phone.removeEventListener) phone.removeEventListener("change", layout);
    };
  }, []);

  // live clock in the status bar
  useEffect(() => {
    const t = setInterval(() => setClock(clockText()), 15000);
    return () => clearInterval(t);
  }, []);

  // scenarios and reset reload the framed flow, which applies them on boot
  function load(src) {
    screenRef.current.src = src;
    setOpen(false);
  }

  return (
    <>
      <header className="mv-bar">
        <div className="mv-menu" ref={menuRef}>
          <button
            type="button"
            className="mv-menu-btn mv-glass"
            id="mvMenuBtn"
            title="Switch Scenarios"
            aria-label="Switch scenario"
            aria-expanded={String(open)}
            aria-controls="mvMenu"
            onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="8" y1="6" x2="21" y2="6"></line>
              <line x1="8" y1="12" x2="21" y2="12"></line>
              <line x1="8" y1="18" x2="21" y2="18"></line>
              <line x1="3" y1="6" x2="3.01" y2="6"></line>
              <line x1="3" y1="12" x2="3.01" y2="12"></line>
              <line x1="3" y1="18" x2="3.01" y2="18"></line>
            </svg>
            {" "}
            Scenarios
          </button>
          {" "}
          <div className="mv-pop" id="mvMenu" hidden={!open}>
            <div className="mv-pop-title">Test Scenarios</div>
            {SCENARIOS.map((sc) => (
              <Fragment key={sc.key}>
                {" "}
                <button
                  type="button"
                  className={"mv-pop-item" + (selected === sc.key ? " is-selected" : "")}
                  data-scenario={sc.key}
                  onClick={() => { setSelected(sc.key); load("index.html?scenario=" + encodeURIComponent(sc.key)); }}
                >
                  {sc.label}
                </button>
              </Fragment>
            ))}
            {" "}
            <div className="mv-pop-sep"></div>
            {" "}
            <button type="button" className="mv-pop-item mv-pop-item--reset" id="mvReset" onClick={() => load("index.html?reset=1")}>Reset onboarding (start fresh)</button>
            {" "}
            <div className="mv-pop-sep"></div>
            {" "}
            <a className="mv-pop-item" href="index.html">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2.5" y="4" width="19" height="13" rx="2" /><path d="M8 21h8" /><path d="M12 17v4" /></svg>
              {" "}
              Exit mobile view
            </a>
            {" "}
            <a className="mv-pop-item" href="design-system">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3 9 5-9 5-9-5 9-5z" /><path d="m3 13 9 5 9-5" /></svg>
              {" "}
              Design system
            </a>
          </div>
        </div>
        {" "}
        <span className="mv-meta mv-glass">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M11 18.5h2" /></svg>
          {" "}
          <b>Native preview</b><i></i>390 × 844
        </span>
      </header>

      <main className="mv-stage">
        <div className="mv-device" id="mvDevice" ref={deviceRef}>
          <span className="mv-key mv-key--action"></span>
          {" "}
          <span className="mv-key mv-key--up"></span>
          {" "}
          <span className="mv-key mv-key--down"></span>
          {" "}
          <span className="mv-key mv-key--power"></span>
          {" "}
          <div className="mv-screen">
            <iframe
              src="index.html"
              id="mvScreen"
              ref={screenRef}
              title="QWID business onboarding, mobile view"
              data-native=""
              data-device="1"
              data-sat="54"
              data-sab="34"
            ></iframe>

            <div className="mv-status" aria-hidden="true">
              <span className="mv-status-time" id="mvClock">{clock}</span>
              {" "}
              <span className="mv-status-icons">
                {/* signal */}
                <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
                {" "}
                {/* wi-fi */}
                <svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor"><path d="M8.5 2.3c2.3 0 4.4.9 6 2.4l1.2-1.2A10.1 10.1 0 0 0 8.5.6 10.1 10.1 0 0 0 1.3 3.5l1.2 1.2a8.5 8.5 0 0 1 6-2.4z" /><path d="M8.5 5.6c1.4 0 2.7.5 3.7 1.4l1.2-1.2a7 7 0 0 0-9.8 0L4.8 7a5.3 5.3 0 0 1 3.7-1.4z" /><path d="M8.5 8.9c.6 0 1.1.2 1.5.6L8.5 11 7 9.5c.4-.4.9-.6 1.5-.6z" /></svg>
                {" "}
                {/* battery */}
                <svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.8" stroke="currentColor" opacity=".38" /><rect x="2" y="2" width="18" height="9" rx="2.5" fill="currentColor" /><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="currentColor" opacity=".45" /></svg>
              </span>
            </div>
            {" "}
            <span className="mv-island" aria-hidden="true"></span>
            {" "}
            <span className="mv-home" aria-hidden="true"></span>
          </div>
        </div>
      </main>
    </>
  );
}
