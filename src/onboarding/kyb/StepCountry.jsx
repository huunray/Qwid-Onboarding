/* ---------- Step 1: Country Selection — searchable dropdown ---------- */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { KybFlag } from "../../shared/flags";
import ActionBar from "./ActionBar";
import { COUNTRIES } from "./data";
import { ICON_COMBO_CHEV, ICON_GLOBE, ICON_NEXT, ICON_SEARCH } from "./icons";

/* Step 1 as a confirmation of the account-setup country */
const STEP1_COPY = {
  ask: { h: "Where does your business operate?", s: "Your selection configures verified business registry connections and identity rails." },
  confirm: { h: "Confirm where your business operates", s: "We’ve pre-selected the country from your account details. Change it only if your business operates somewhere else." }
};

function countrySubtext(c) {
  return c.regReq
    ? "Registry via " + c.providers[0] + " · ID checks via " + c.identityProvider
    : "No registration number · Search by EIN or name";
}

export default function StepCountry({ state, hidden, accountCountry, btnRef, onCommit, onAskChange, onContinue, onLater }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [active, setActive] = useState(-1);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const openRef = useRef(false);
  openRef.current = open;

  const c = state.selectedCountry;
  const has = !!(state.countryChosen && c);
  const chosen = has ? c.code : null;

  const q = search.trim().toLowerCase();
  const visible = COUNTRIES.filter((x) => !q || x.name.toLowerCase().indexOf(q) > -1 || x.code.toLowerCase().indexOf(q) > -1);

  // keep a sensible keyboard cursor: the selected row, else the first one
  function cursorFor(filter) {
    const f = (filter || "").trim().toLowerCase();
    if (f) return 0;
    const list = COUNTRIES.filter((x) => !f || x.name.toLowerCase().indexOf(f) > -1);
    const i = list.findIndex((x) => x.code === chosen);
    return i > -1 ? i : 0;
  }

  function openPanel() {
    if (openRef.current) return;
    setSearch("");
    setActive(cursorFor(""));
    setOpen(true);
  }

  /* keep the open list above the docked action bar, then bring the cursor into view */
  useLayoutEffect(() => {
    if (!open) return;
    const list = listRef.current;
    list.style.maxHeight = "";
    const bar = document.querySelector("#kybApp .view:not([hidden]) .actions--docked");
    const floor = bar ? bar.getBoundingClientRect().top : window.innerHeight;
    const room = floor - list.getBoundingClientRect().top - 20;
    list.style.maxHeight = Math.max(200, Math.min(318, room)) + "px";
    const a = list.querySelector(".country-opt.is-active");
    if (a) a.scrollIntoView({ block: "nearest" });
    inputRef.current.focus();
  }, [open]);

  function closePanel(refocus) {
    if (!openRef.current) return;
    openRef.current = false;
    setOpen(false);
    if (refocus) btnRef.current.focus();
  }

  function choose(x) {
    // moving away from the country given in account setup needs a confirmation
    if (accountCountry && x.code !== accountCountry.code && state.countryChosen && c && x.code !== c.code) {
      closePanel(false);
      onAskChange(x);
      return;
    }
    onCommit(x);
    closePanel(true);
  }

  function moveCursor(next) {
    flushSync(() => setActive(next));
    const a = listRef.current.querySelector(".country-opt.is-active");
    if (a) a.scrollIntoView({ block: "nearest" });
  }

  function onSearchKey(e) {
    const n = visible.length;
    if (e.key === "ArrowDown" && n) {
      e.preventDefault();
      moveCursor((active + 1) % n);
    } else if (e.key === "ArrowUp" && n) {
      e.preventDefault();
      moveCursor((active - 1 + n) % n);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (visible[active]) choose(visible[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      closePanel(true);
    } else if (e.key === "Tab") {
      closePanel(false);
    }
  }

  useEffect(() => {
    function onDocClick(e) {
      if (!e.target.closest("#countryCombo")) closePanel(false);
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  const copy = accountCountry ? STEP1_COPY.confirm : STEP1_COPY.ask;
  const activeOpt = visible[active];

  return (
    <section className="content view" data-view="1" data-step-title="Country" hidden={hidden}>
      <h1 className="headline" id="step1Headline">{copy.h}</h1>
      <p className="subhead" id="step1Subhead">{copy.s}</p>

      <div className="field country-field">
        <span className="field-label" id="countryPickerLabel">Country of operation</span>
        {" "}
        {/* Searchable country dropdown (built on the QWID .combo pattern) */}
        <div className={"combo country-combo" + (has ? " has-value" : "") + (open ? " is-open" : "")} id="countryCombo">
          <button
            type="button"
            className="combo-btn country-combo-btn"
            id="countryComboBtn"
            ref={btnRef}
            aria-haspopup="listbox"
            aria-expanded={String(open)}
            aria-labelledby="countryPickerLabel countryComboBtn"
            onClick={() => (openRef.current ? closePanel(false) : openPanel())}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                openPanel();
              } else if (e.key === "Tab" && !e.shiftKey && !has) {
                // Tab to autofill: the country picker takes the demo country
                choose(COUNTRIES[0]);
              }
            }}
          >
            <span className="country-combo-lead" id="countryComboLead">{has ? <KybFlag code={c.code} /> : ICON_GLOBE}</span>
            {" "}
            <span className={"combo-value" + (has ? "" : " is-placeholder")} id="countryComboValue">
              {has ? <><span className="country-combo-name">{c.name}</span><span className="badge country-combo-badge">{c.badge}</span></> : "Select a country"}
            </span>
            {" "}
            {ICON_COMBO_CHEV}
          </button>
          {" "}
          <div className="combo-panel country-panel" id="countryComboPanel" hidden={!open}>
            <label className="combo-search">
              {ICON_SEARCH}
              {" "}
              <input
                type="text"
                id="countrySearchInput"
                ref={inputRef}
                placeholder="Search country or code"
                autoComplete="off"
                aria-label="Search countries"
                aria-controls="countryComboList"
                aria-activedescendant={activeOpt ? "countryOpt_" + activeOpt.code : ""}
                value={search}
                onChange={(e) => { setSearch(e.target.value); setActive(cursorFor(e.target.value)); }}
                onKeyDown={onSearchKey}
              />
            </label>
            {" "}
            <div className="country-panel-meta"><span>Supported countries</span> <span id="countryResultCount">{visible.length + (visible.length === 1 ? " country" : " countries")}</span></div>
            <ul
              className="combo-list country-list"
              id="countryComboList"
              role="listbox"
              aria-labelledby="countryPickerLabel"
              ref={listRef}
              onMouseMove={(e) => {
                const opt = e.target.closest(".country-opt");
                if (!opt) return;
                const idx = Number(opt.dataset.idx);
                if (idx !== active) setActive(idx);
              }}
            >
              {visible.length ? visible.map((x, i) => {
                const isSel = x.code === chosen;
                return (
                  <li
                    key={x.code}
                    className={"combo-opt country-opt" + (isSel ? " is-selected" : "") + (i === active ? " is-active" : "")}
                    role="option"
                    id={"countryOpt_" + x.code}
                    data-code={x.code}
                    data-idx={i}
                    aria-selected={String(isSel)}
                    onClick={() => choose(x)}
                  >
                    <span className="country-opt-flag"><KybFlag code={x.code} /></span>
                    <span className="country-opt-body">
                      <span className="country-opt-name">{x.name}<span className="country-opt-code">{x.code}</span></span>
                      <span className="country-opt-sub">{countrySubtext(x)}</span>
                    </span>
                    <span className="badge country-opt-badge">{x.badge}</span>
                    <svg className="country-opt-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                  </li>
                );
              }) : (
                <li className="combo-empty country-empty">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7.5" /><path d="m20.5 20.5-4.2-4.2" /></svg>
                  <span>{"No supported country matches “" + search + "”"}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <p className="country-prefill-note" id="countryPrefillNote" hidden={!(accountCountry && c && c.code === accountCountry.code)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
          {" "}
          Pre-selected from your account details
        </p>

        {/* Routing preview for the chosen country */}
        <div className="country-routing" id="countryRouting" hidden={!has}>
          <div className="country-routing-item">
            <span className="country-routing-icon">{ICON_REGISTRY_ROUTE}</span>
            {" "}
            <span className="country-routing-text">
              <span className="country-routing-k">Business registry</span>
              {" "}
              <span className="country-routing-v" id="routeRegistry">{has ? c.providers.join(" + ") : "Sumsub"}</span>
            </span>
          </div>
          <div className="country-routing-item">
            <span className="country-routing-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="5" width="18" height="14" rx="2.5" />
                <circle cx="9" cy="11" r="2.2" />
                <path d="M5.8 16c.6-1.5 1.8-2.3 3.2-2.3s2.6.8 3.2 2.3" />
                <path d="M15 10h3" />
                <path d="M15 13.5h3" />
              </svg>
            </span>
            {" "}
            <span className="country-routing-text">
              <span className="country-routing-k">Identity checks</span>
              {" "}
              <span className="country-routing-v" id="routeIdentity">{has ? c.identityProvider : "Sumsub"}</span>
            </span>
          </div>
          <div className="country-routing-item">
            <span className="country-routing-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                <path d="M14 3v5h5" />
                <path d="M9 13h6" />
                <path d="M9 17h4" />
              </svg>
            </span>
            {" "}
            <span className="country-routing-text">
              <span className="country-routing-k">Registration no.</span>
              {" "}
              <span className="country-routing-v" id="routeRegNo">{has ? (c.regReq ? "Required" : "Not required") : "Required"}</span>
            </span>
          </div>
        </div>
      </div>

      <ActionBar onLater={onLater}>
        <button type="button" className="btn-continue" id="step1ContinueBtn" data-nav="next" disabled={!state.countryChosen} onClick={onContinue}>
          Continue
          {" "}
          {ICON_NEXT}
        </button>
      </ActionBar>
    </section>
  );
}

const ICON_REGISTRY_ROUTE = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 21h18" />
    <path d="M6 18v-7" />
    <path d="M10 18v-7" />
    <path d="M14 18v-7" />
    <path d="M18 18v-7" />
    <path d="m12 3 8 5H4z" />
  </svg>
);
