/* Pieces shared by the merchant admin screens */

import { useEffect, useId, useRef, useState } from "react";
import { SetupFlag } from "../shared/flags";
import { STATUS, initials } from "./data";

/* ---------- Icons ---------- */
const svg = (children, w = 1.8) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
export const I = {
  overview: svg(<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>),
  merchants: svg(<><path d="M4 10v9a1.5 1.5 0 0 0 1.5 1.500h13A1.5 1.5 0 0 0 20 19v-9" /><path d="M3 8l1.7-4.500h14.600L21 8a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z" /><path d="M9.5 20.500V15h5v5.5" /></>),
  steps: svg(<><path d="M10 6h11M10 12h11M10 18h11" /><path d="m3 6 1.3 1.300L7 4.700M3 12l1.3 1.300L7 10.700M3 18l1.3 1.300L7 16.7" /></>),
  billing: svg(<><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3 10h18" /><path d="M7 15h3" /></>),
  bell: svg(<><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></>),
  plus: svg(<path d="M12 5v14M5 12h14" />, 2.2),
  minus: svg(<path d="M6 12h12" />, 2.2),
  check: svg(<path d="M20 6 9 17l-5-5" />, 2.6),
  close: svg(<path d="M6 6l12 12M18 6 6 18" />, 2),
  chev: svg(<path d="m6 9 6 6 6-6" />, 2.2),
  next: svg(<path d="m9 6 6 6-6 6" />, 2.2),
  search: svg(<><circle cx="11" cy="11" r="7.5" /><path d="m20.5 20.5-4.2-4.2" /></>, 2),
  clock: svg(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  alert: svg(<><path d="M12 4 2.8 19.500h18.400z" /><path d="M12 10v4M12 17h.01" /></>),
  lock: svg(<><rect x="5" y="11" width="14" height="9.5" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>, 2),
  copy: svg(<><rect x="8.5" y="8.5" width="12" height="12" rx="2.5" /><path d="M15.5 5.500a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2" /></>),
  mail: svg(<><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m4 7.5 8 6 8-6" /></>),
  link: svg(<><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3A4.5 4.5 0 0 0 13 4.600l-1 1" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3A4.5 4.5 0 0 0 11 19.400l1-1" /></>),
  open: svg(<><path d="M14 4h6v6" /><path d="M20 4 11 13" /><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" /></>),
  file: svg(<><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></>),
  eye: svg(<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.8" /></>),
  edit: svg(<><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></>),
  trash: svg(<><path d="M4 7h16M9 7V4.500h6V7" /><path d="M6.5 7l.8 12a1.5 1.5 0 0 0 1.5 1.500h6.400a1.5 1.5 0 0 0 1.5-1.500l.8-12" /></>),
  grip: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{[6, 12, 18].map((y) => <g key={y}><circle cx="9" cy={y} r="1.6" /><circle cx="15" cy={y} r="1.6" /></g>)}</svg>,
  calendar: svg(<><rect x="4" y="5.5" width="16" height="15" rx="2.5" /><path d="M4 10.500h16M8.5 3v4M15.5 3v4" /></>),
  sign: svg(<><path d="M4 20h16" /><path d="M5 15c3-9 6-11 7-9s-3 8-1 9 3-4 5-4 1 3 3 3" /></>),
  rocket: svg(<><path d="M12 15l-3-3c1-5 4-8.5 10-9-.5 6-4 9-9 10" /><path d="M9 12H5l2.5-3.500H11M12 15v4l3.5-2.500V13" /><path d="M6 16c-1.5 1-2 4-2 4s3-.5 4-2" /></>),
  reset: svg(<><path d="M3.6 12a8.4 8.4 0 1 0 2.5-5.9" /><path d="M3.6 4.400V10h5.6" /></>)
};

export const Flag = ({ code }) => <span className="ma-flag"><SetupFlag code={code} /></span>;

const TINTS = 5;
export function Avatar({ name, big }) {
  let h = 4;
  for (const c of name) h = (h * 8 + c.charCodeAt(0)) % 997;
  return <span className={"ma-avatar ma-avatar--" + (h % TINTS) + (big ? " ma-avatar--big" : "")} aria-hidden="true">{initials(name)}</span>;
}

export const Chip = ({ tone, children }) => <span className={"ma-chip ma-chip--" + tone}><i />{children}</span>;
export const StatusChip = ({ status }) => <Chip tone={status}>{STATUS[status]}</Chip>;

export function Head({ title, sub, children }) {
  return (
    <header className="ma-head">
      <div>
        <h1 className="db-greet">{title}</h1>
        {sub ? <p>{sub}</p> : null}
      </div>
      {children ? <div className="ma-head-act">{children}</div> : null}
    </header>
  );
}

export function Btn({ kind = "", small, icon, children, ...rest }) {
  return <button type="button" className={"ma-btn" + (kind ? " ma-btn--" + kind : "") + (small ? " ma-btn--sm" : "")} {...rest}>{icon}{children}</button>;
}

/* ---------- Form pieces ---------- */
export function Field({ label, hint, error, htmlFor, children, wide }) {
  return (
    <div className={"ma-field" + (wide ? " is-wide" : "") + (error ? " is-bad" : "")}>
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {error ? <p className="ma-field-err">{error}</p> : hint ? <p className="ma-field-hint">{hint}</p> : null}
    </div>
  );
}

// a dropdown; options: [{ value, label, flag, note }]. With `search`, typing filters the list
export function Select({ id, value, options, placeholder = "Select", search, label, small, onChange }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const root = useRef(null), btn = useRef(null), list = useRef(null), box = useRef(null);
  const uid = useId();
  const chosen = options.find((o) => o.value === value);
  const shown = options.filter((o) => o.label.toLowerCase().includes(q.trim().toLowerCase()));

  useEffect(() => {
    if (!open) return undefined;
    (search ? box.current : list.current).focus({ preventScroll: true });
    const out = (e) => { if (!root.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", out);
    return () => document.removeEventListener("mousedown", out);
  }, [open, search]);
  useEffect(() => {
    if (open && list.current.children[at]) list.current.children[at].scrollIntoView({ block: "nearest" });
  }, [open, at]);

  function show() { setQ(""); setAt(Math.max(0, options.findIndex((o) => o.value === value))); setOpen(true); }
  function close() { setOpen(false); btn.current.focus({ preventScroll: true }); }
  function pick(o) { onChange(o.value); close(); }
  function onKeyDown(e) {
    if (!open) { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); show(); } return; }
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === "Tab") setOpen(false);
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (shown.length) setAt((at + (e.key === "ArrowDown" ? 1 : -1) + shown.length) % shown.length); }
    else if (e.key === "Enter" || (e.key === " " && !search)) { e.preventDefault(); if (shown[at]) pick(shown[at]); }
  }

  return (
    <div className={"ma-select" + (open ? " is-open" : "") + (small ? " ma-select--sm" : "")} ref={root} onKeyDown={onKeyDown}>
      <button type="button" id={id} ref={btn} className="ma-input ma-select-btn" aria-haspopup="listbox" aria-expanded={open} aria-label={label ? label + ": " + (chosen ? chosen.label : placeholder) : undefined} onClick={() => (open ? close() : show())}>
        {chosen && chosen.flag ? <Flag code={chosen.flag} /> : null}
        <span className={chosen ? "" : "is-empty"}>{chosen ? chosen.label : placeholder}</span>
        {I.chev}
      </button>
      {open ? (
        <div className="ma-pop">
          {search ? (
            <label className="ma-pop-search">{I.search}
              <input ref={box} type="text" placeholder="Search" aria-label={"Search " + (label || "")} autoComplete="off" value={q} aria-controls={uid} aria-activedescendant={shown[at] ? uid + at : undefined} onChange={(e) => { setQ(e.target.value); setAt(0); }} />
            </label>
          ) : null}
          <ul role="listbox" id={uid} ref={list} tabIndex={-1} aria-activedescendant={shown[at] ? uid + at : undefined}>
            {shown.map((o, i) => (
              <li key={o.value} id={uid + i} role="option" aria-selected={o.value === value} className={i === at ? "is-at" : ""} onMouseMove={() => setAt(i)} onClick={() => pick(o)}>
                {o.flag ? <Flag code={o.flag} /> : null}<span>{o.label}</span>{o.count == null ? null : <em>{o.count}</em>}{o.value === value ? I.check : null}
              </li>
            ))}
          </ul>
          {!shown.length ? <p className="ma-pop-none">Nothing matches “{q}”</p> : null}
        </div>
      ) : null}
    </div>
  );
}

// − 3 +  (typing works too)
export function Stepper({ id, value, min = 1, max = 90, unit, label, small, onChange }) {
  const [text, setText] = useState(null);
  const clamp = (n) => Math.min(max, Math.max(min, n));
  const step = (by) => { setText(null); onChange(clamp(value + by)); };
  return (
    <span className={"ma-stepper" + (small ? " ma-stepper--sm" : "")}>
      <button type="button" aria-label={"Less: " + label} disabled={value <= min} onClick={() => step(-1)}>{I.minus}</button>
      <span className="ma-stepper-v">
        <input
          id={id} type="text" inputMode="numeric" aria-label={label} value={text == null ? value : text}
          onChange={(e) => { const t = e.target.value.replace(/\D/g, "").slice(0, 3); setText(t); if (t && Number(t) >= min && Number(t) <= max) onChange(Number(t)); }}
          onBlur={() => { if (text) onChange(clamp(Number(text))); setText(null); }}
          onKeyDown={(e) => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); step(e.key === "ArrowUp" ? 1 : -1); } }}
        />
        {unit ? <span>{typeof unit === "function" ? unit(value) : unit}</span> : null}
      </span>
      <button type="button" aria-label={"More: " + label} disabled={value >= max} onClick={() => step(1)}>{I.plus}</button>
    </span>
  );
}
export const daysUnit = (n) => (n === 1 ? "day" : "days");
export const monthsUnit = (n) => (n === 1 ? "month" : "months");

export function Switch({ id, on, label, onChange }) {
  return <button type="button" id={id} role="switch" aria-checked={on} aria-label={label} className={"ma-switch" + (on ? " is-on" : "")} onClick={() => onChange(!on)}><i /></button>;
}

// a row of choices where one is on: [{ value, label, count }]
export function Segments({ value, options, label, onChange }) {
  return (
    <div className="ma-segs" role="group" aria-label={label}>
      {options.map((o) => (
        <button type="button" key={o.value} aria-pressed={o.value === value} className={o.value === value ? "is-on" : ""} onClick={() => onChange(o.value)}>
          {o.label}{o.count != null ? <b>{o.count}</b> : null}
        </button>
      ))}
    </div>
  );
}

// document names: type one and press Enter to add it
export function DocNames({ id, docs, onChange, placeholder = "Type a document name", fixed = [] }) {
  const [text, setText] = useState("");
  const name = text.trim();
  const taken = docs.concat(fixed).some((d) => d.toLowerCase() === name.toLowerCase());
  const add = () => { if (name && !taken) { onChange(docs.concat(name)); setText(""); } };
  return (
    <div className="ma-docnames">
      <div className="ma-docnames-add">
        <input id={id} className="ma-input" type="text" placeholder={placeholder} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
        <Btn kind="ghost" disabled={!name || taken} onClick={add}>Add</Btn>
      </div>
      {name && taken ? <p className="ma-field-err">This document is already on the list</p> : null}
      {docs.length ? (
        <ul>
          {docs.map((d) => <li key={d}>{I.file}<span>{d}</span><button type="button" aria-label={"Remove " + d} onClick={() => onChange(docs.filter((x) => x !== d))}>{I.close}</button></li>)}
        </ul>
      ) : null}
    </div>
  );
}

/* ---------- Pop-up ---------- */
export function Modal({ title, sub, onClose, children, actions }) {
  const box = useRef(null);
  const uid = useId();
  useEffect(() => {
    const before = document.activeElement;
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    const first = box.current.querySelector("[data-first]") || box.current.querySelector(".ma-modal-body button, .ma-modal-body input, .ma-modal-body textarea") || box.current.querySelector("button");
    first.focus({ preventScroll: true });
    return () => { document.documentElement.style.overflow = overflow; if (before && before.isConnected) before.focus({ preventScroll: true }); };
  }, []);
  function onKeyDown(e) {
    if (e.key === "Escape") { e.stopPropagation(); onClose(); }
    if (e.key !== "Tab") return;
    const all = Array.from(box.current.querySelectorAll("button:not(:disabled), input:not(:disabled), textarea, a[href]")).filter((x) => x.getClientRects().length);
    const i = all.indexOf(document.activeElement);
    if (e.shiftKey ? i <= 0 : i === all.length - 1) { e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0].focus(); }
  }
  return (
    <div className="ma-modal" onKeyDown={onKeyDown}>
      <div className="ma-modal-veil" onClick={onClose} />
      <div className="ma-modal-card" role="dialog" aria-modal="true" aria-labelledby={uid} ref={box}>
        <header>
          <div><h2 id={uid}>{title}</h2>{sub ? <p>{sub}</p> : null}</div>
          <button type="button" className="db-icon-btn" aria-label="Close" onClick={onClose}>{I.close}</button>
        </header>
        <div className="ma-modal-body">{children}</div>
        <footer>{actions}</footer>
      </div>
    </div>
  );
}

export const Empty = ({ icon, title, children }) => (
  <div className="db-tx-empty"><span className="db-tx-empty-icon">{icon}</span><span className="db-tx-empty-title">{title}</span><span className="db-tx-empty-sub">{children}</span></div>
);
