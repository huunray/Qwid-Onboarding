/* Pieces shared by the merchant onboarding steps */

import { useEffect, useRef, useState } from "react";
import { SetupFlag } from "../../shared/flags";
import { COUNTRIES } from "../setup/data";
import { ICON_COMBO_CHEV, ICON_SEARCH } from "../kyb/icons";
import { ago, daysBetween, fmtSize, shortDay } from "./data";

/* ---------- Icons ---------- */
const svg = (children, w = 1.9) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
export const I = {
  check: svg(<path d="M20 6 9 17l-5-5" />, 2.8),
  clock: svg(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>, 2),
  lock: svg(<><rect x="5" y="11" width="14" height="9.5" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>, 2),
  file: svg(<><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M9 13h6" /><path d="M9 17h4" /></>, 1.7),
  upload: svg(<><path d="M12 15.6V4.2" /><path d="m7.8 8.4 4.2-4.2 4.2 4.2" /><path d="M4.6 15.2v3.2a2 2 0 0 0 2 2h10.8a2 2 0 0 0 2-2v-3.2" /></>),
  open: svg(<><path d="M14 4h6v6" /><path d="M20 4 11 13" /><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" /></>),
  replace: svg(<><path d="M20.4 12a8.4 8.4 0 1 1-2.5-5.9" /><path d="M20.4 4.4V10h-5.6" /></>),
  info: svg(<><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8h.01" /></>, 2),
  calendar: svg(<><rect x="4" y="5.5" width="16" height="15" rx="2.5" /><path d="M4 10.5h16" /><path d="M8.5 3v4" /><path d="M15.5 3v4" /></>, 1.8),
  chev: svg(<path d="m6 9 6 6 6-6" />, 2.2),
  back: svg(<path d="m14.5 6-6 6 6 6" />, 2.2),
  next: svg(<path d="m9.5 6 6 6-6 6" />, 2.2),
  minus: svg(<path d="M6 12h12" />, 2.2),
  plus: svg(<path d="M6 12h12M12 6v12" />, 2.2),
  eye: svg(<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.8" /></>, 1.9),
  download: svg(<><path d="M12 4.2v11.4" /><path d="m7.8 11.4 4.2 4.2 4.2-4.2" /><path d="M4.6 19.8h14.8" /></>),
  video: svg(<><rect x="3" y="6.5" width="12.5" height="11" rx="2.5" /><path d="m15.5 11 5.5-3v8l-5.5-3z" /></>, 1.8),
  globe: svg(<><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18" /></>, 1.8),
  building: svg(<><path d="M4 20.5V5.5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v15" /><path d="M15 9.5h3a2 2 0 0 1 2 2v9" /><path d="M2.5 20.5h19" /><path d="M8 8h3M8 12h3M8 16h3" /></>, 1.8),
  people: svg(<><circle cx="9" cy="8" r="3.4" /><path d="M2.8 19.5a6.3 6.3 0 0 1 12.4 0" /><path d="M16 5a3.4 3.4 0 0 1 0 6.2" /><path d="M18.2 14.5a6.3 6.3 0 0 1 3 5" /></>, 1.8),
  chart: svg(<><path d="M4 20h16" /><path d="M7 16.5v-5" /><path d="M12 16.5V6" /><path d="M17 16.5V9.5" /></>, 1.9),
  shield: svg(<><path d="M12 21.5s7.5-3.5 7.5-9.5V5.2L12 2.5 4.5 5.2V12c0 6 7.5 9.5 7.5 9.5z" /><path d="m9 11.8 2.2 2.2 4-4.2" /></>, 1.8),
  key: svg(<><circle cx="8" cy="15.5" r="4.5" /><path d="m11.3 12.3 8.2-8.3" /><path d="m16 7.5 3 3" /></>, 1.9),
  copy: svg(<><rect x="8.5" y="8.5" width="12" height="12" rx="2.5" /><path d="M15.5 5.5a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2" /></>, 1.9)
};

/* ---------- Step header: status first, then the title ---------- */
export function StepHead({ tone, status, title, sub, time }) {
  return (
    <header className="mc-head">
      <p className={"mc-tag mc-tag--" + tone} aria-live="polite">
        {tone === "approved" ? I.check : tone === "review" ? I.clock : <span className="mc-tag-dot" />}
        <span>{status}</span>
      </p>
      <h1 className="headline">{title}</h1>
      {sub ? <p className="subhead">{sub}</p> : null}
      {time ? <p className="mc-time">{I.clock}{time}</p> : null}
    </header>
  );
}

/* ---------- How long the wait is: one segment per day, today marked ---------- */
export function WaitTrack({ who, days, from, by, began = "Sent", children }) {
  const day = Math.min(days, daysBetween(from, Date.now()) + 1);
  return (
    <section className="mc-wait" aria-label="How long this takes">
      <div className="mc-wait-top">
        <div>
          <p className="mc-wait-who">{who}</p>
          <p className="mc-wait-big">{"Usually takes " + days + " days"}</p>
        </div>
        <div className="mc-wait-by"><span>Expected by</span><b>{shortDay(by)}</b></div>
      </div>
      <div className="mc-wait-days" aria-hidden="true">
        {Array.from({ length: days }, (_, i) => <i key={i} className={i + 1 < day ? "is-past" : i + 1 === day ? "is-today" : ""} />)}
      </div>
      <p className="mc-wait-foot"><span>{"Day " + day + " of " + days}</span><span>{began + " " + ago(from)}</span></p>
      {children}
    </section>
  );
}

/* ---------- Small status label ---------- */
export function Chip({ tone, children }) {
  return <span className={"mc-chip mc-chip--" + tone}>{children}</span>;
}

/* ---------- "Nothing to do right now" note ---------- */
export function Note({ icon = I.clock, title, children, action }) {
  return (
    <div className="mc-note">
      <span className="mc-note-ic">{icon}</span>
      <div className="mc-note-body">
        <p className="mc-note-title">{title}</p>
        {children ? <p className="mc-note-text">{children}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Meter({ value, total, label }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <span className="mc-meter" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={value}>
      <span style={{ width: pct + "%" }} />
    </span>
  );
}

/* ---------- Files ---------- */
const ACCEPT = ".pdf,.jpg,.jpeg,.png";
const isAccepted = (f) => /\.(pdf|jpe?g|png)$/i.test(f.name);

// a click or drop target; onFiles gets the accepted files, onReject runs when none were
export function DropZone({ id, multiple, compact, busy, title, sub, onFiles, onReject }) {
  const input = useRef(null);
  const [over, setOver] = useState(false);
  function take(list) {
    const files = Array.from(list).filter(isAccepted);
    if (files.length) onFiles(multiple ? files : files.slice(0, 1));
    else if (list.length) onReject();
  }
  return (
    <div
      className={"mc-drop" + (compact ? " mc-drop--compact" : "") + (over ? " is-over" : "")}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); if (busy == null) take(e.dataTransfer.files); }}
    >
      <button type="button" className="mc-drop-btn" id={id} disabled={busy != null} onClick={() => input.current.click()}>
        <span className="mc-drop-ic">{I.upload}</span>
        <span className="mc-drop-copy">
          <span className="mc-drop-title">{busy != null ? "Uploading… " + busy + "%" : title}</span>
          <span className="mc-drop-sub">{sub}</span>
        </span>
      </button>
      {busy != null ? <Meter value={busy} total={100} label="Upload progress" /> : null}
      <input ref={input} type="file" accept={ACCEPT} multiple={multiple} hidden onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
    </div>
  );
}

/* One document: upload → uploaded → in review → approved. The file opens in the viewer. */
export function DocRow({ id, doc, file, busy, status, canReplace, onOpenSource, onFiles, onReject, onView }) {
  const input = useRef(null);
  const pick = () => input.current.click();
  return (
    <li className={"doc mc-doc" + (file ? " has-file" : "")} id={id}>
      <span className="doc-icon">{I.file}</span>
      <span className="doc-body">
        <span className="doc-name">{doc.name}</span>
        {busy != null ? (
          <Meter value={busy} total={100} label={"Uploading " + doc.name} />
        ) : file ? (
          <span className="mc-doc-file">{file.name}</span>
        ) : doc.hint ? (
          <span className="mc-doc-hint">{doc.hint}</span>
        ) : null}
        {!file && busy == null && doc.open ? (
          <button type="button" className="mc-link mc-doc-open" onClick={onOpenSource}>{I.eye}{doc.open}</button>
        ) : null}
      </span>
      <span className="doc-actions">
        {busy != null ? (
          <span className="mc-doc-pct">{busy + "%"}</span>
        ) : file ? (
          <>
            <Chip tone={status.tone}>{status.label}</Chip>
            <button type="button" className="icon-btn" title="View" aria-label={"View " + doc.name} onClick={onView}>{I.eye}</button>
            {canReplace ? <button type="button" className="icon-btn" title="Replace file" aria-label={"Replace " + doc.name} onClick={pick}>{I.replace}</button> : null}
          </>
        ) : (
          <button type="button" className="btn-upload" aria-label={"Upload " + doc.name} onClick={pick}>{I.upload}Upload</button>
        )}
      </span>
      <input
        ref={input} type="file" accept={ACCEPT} hidden
        onChange={(e) => {
          const files = Array.from(e.target.files).filter(isAccepted);
          if (files.length) onFiles(files); else if (e.target.files.length) onReject();
          e.target.value = "";
        }}
      />
    </li>
  );
}

export const fileMeta = (f) => f.name + " · " + fmtSize(f.size);

/* ---------- Multi-select dropdown (use cases, countries with flags) ---------- */
export function MultiSelect({ id, label, placeholder, options, value, search, invalid, onChange }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const root = useRef(null);
  const btn = useRef(null);
  const list = useRef(null);

  const shown = options.filter((o) => !q || o.label.toLowerCase().includes(q.trim().toLowerCase()));
  const chosen = options.filter((o) => value.includes(o.value));

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (!root.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("focusin", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("focusin", close); };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const a = list.current.children[active];
    if (a) a.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : value.concat(v));
  function show() { setQ(""); setActive(0); setOpen(true); }

  function onKey(e) {
    if (!open) {
      if (e.key === "ArrowDown") { e.preventDefault(); show(); }
      return;
    }
    if (e.key === "Escape") { e.preventDefault(); setOpen(false); btn.current.focus(); }
    else if (e.key === "ArrowDown" && shown.length) { e.preventDefault(); setActive((active + 1) % shown.length); }
    else if (e.key === "ArrowUp" && shown.length) { e.preventDefault(); setActive((active - 1 + shown.length) % shown.length); }
    else if (e.key === "Enter" || (e.key === " " && !search)) { e.preventDefault(); if (shown[active]) toggle(shown[active].value); }
  }

  return (
    <div className={"combo mc-multi" + (open ? " is-open" : "") + (chosen.length ? " has-value" : "")} ref={root} onKeyDown={onKey}>
      <button
        type="button" id={id} ref={btn} className={"combo-btn" + (invalid ? " is-invalid" : "")}
        aria-haspopup="listbox" aria-expanded={open} onClick={() => (open ? setOpen(false) : show())}
      >
        <span className="mc-multi-text">
          <span className="mc-multi-label">{label}</span>
          <span className={"combo-value" + (chosen.length ? "" : " is-placeholder")}>
            {chosen.length ? (
              chosen[0].flag
                ? <span className="mc-multi-flags">{chosen.slice(0, 4).map((o) => <SetupFlag key={o.value} code={o.flag} />)}<span>{chosen.length === 1 ? chosen[0].label : chosen.length + " countries"}</span></span>
                : chosen.map((o) => o.label).join(", ")
            ) : placeholder}
          </span>
        </span>
        {ICON_COMBO_CHEV}
      </button>
      {open ? (
        <div className="combo-panel">
          {search ? (
            <label className="combo-search">
              {ICON_SEARCH}
              <input type="text" autoFocus autoComplete="off" placeholder="Search" aria-label={"Search " + label} value={q} onChange={(e) => { setQ(e.target.value); setActive(0); }} />
            </label>
          ) : null}
          <ul className="combo-list" role="listbox" aria-multiselectable="true" aria-label={label} ref={list}>
            {shown.map((o, i) => {
              const on = value.includes(o.value);
              return (
                <li key={o.value} role="option" aria-selected={on} className={"combo-opt" + (i === active ? " is-active" : "")} onMouseMove={() => { if (i !== active) setActive(i); }} onClick={() => toggle(o.value)}>
                  <span className={"mc-box" + (on ? " is-on" : "")}>{I.check}</span>
                  {o.flag ? <SetupFlag code={o.flag} /> : null}
                  <span className="mc-opt-name">{o.label}</span>
                </li>
              );
            })}
          </ul>
          {shown.length ? null : <p className="combo-empty">No matches</p>}
        </div>
      ) : null}
    </div>
  );
}

export const COUNTRY_OPTIONS = COUNTRIES
  .map((c) => ({ value: c.code, label: c.name, flag: c.code }))
  .sort((a, b) => a.label.localeCompare(b.label));
export const countryNames = (codes) => codes.map((c) => (COUNTRY_OPTIONS.find((o) => o.value === c) || {}).label).join(", ");
