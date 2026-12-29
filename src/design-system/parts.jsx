/* Design system building blocks: live examples with their code panels,
   colour swatches and the icon gallery. */

import { createElement, useRef, useState } from "react";
import SNIPPETS from "./codeSnippets.json";
import { COLORS, ICONS } from "./data";

const ICON_COPY = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="12" height="12" rx="2.5" /><path d="M5 15a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2" /></svg>;
const ICON_CHECK = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>;
const ICON_CODE = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m8 7-5 5 5 5" /><path d="m16 7 5 5-5 5" /></svg>;
const ICON_CHEV = <svg className="ds-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>;

export const COLOR_COUNT = Object.keys(COLORS).reduce((n, k) => n + COLORS[k].length, 0);

/* ---------- Clipboard ---------- */
export function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
  // http://localhost is a secure context, but keep a fallback for file:// or LAN IPs
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand("copy"); } catch (e) {}
  ta.remove();
  return Promise.resolve();
}

/* ---------- Code panels ---------- */
// one pass over the raw markup, so highlight spans are never re-highlighted
function highlight(code) {
  const out = [];
  let k = 0;
  code.replace(/<!--[\s\S]*?-->|<(\/?)([\w-]+)([^>]*)>|[^<]+|</g, (m, slash, name, attrs) => {
    if (m.indexOf("<!--") === 0) { out.push(<span className="t-com" key={k++}>{m}</span>); return ""; }
    if (name === undefined) { out.push(m); return ""; }
    out.push("<" + slash, <span className="t-tag" key={k++}>{name}</span>);
    let last = 0;
    attrs.replace(/([\w:-]+)(="[^"]*")?/g, (x, n, v, at) => {
      if (at > last) out.push(attrs.slice(last, at));
      out.push(<span className="t-attr" key={k++}>{n}</span>);
      if (v) out.push("=", <span className="t-str" key={k++}>{v.slice(1)}</span>);
      last = at + x.length;
      return "";
    });
    if (last < attrs.length) out.push(attrs.slice(last));
    out.push(">");
    return "";
  });
  // adjacent text becomes one text node, as in the original markup
  return out.reduce((acc, x) => {
    if (typeof x === "string" && typeof acc[acc.length - 1] === "string") acc[acc.length - 1] += x;
    else acc.push(x);
    return acc;
  }, []);
}

/* A live example, followed by its "Show code / Copy code" bar and the code itself
   (the markup to copy, as rendered by the product stylesheets). */
export function DsExample({ index, children, ...props }) {
  const code = SNIPPETS[index];
  const id = "dsCode" + (index + 1);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  function onCopy() {
    copyText(code).then(() => {
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <>
      <div {...props}>{children}</div>
      {code == null ? null : (
        <>
          <div className="ds-codebar">
            <button type="button" className="ds-code-toggle" aria-expanded={String(open)} aria-controls={id} onClick={() => setOpen((o) => !o)}>
              {ICON_CODE}<span>{open ? "Hide code" : "Show code"}</span>{ICON_CHEV}
            </button>
            <button type="button" className={"ds-copy" + (copied ? " is-copied" : "")} onClick={onCopy}>
              {copied ? ICON_CHECK : ICON_COPY}<span>{copied ? "Copied" : "Copy code"}</span>
            </button>
          </div>
          <pre className="ds-code" id={id} hidden={!open}>{highlight(code)}</pre>
        </>
      )}
    </>
  );
}

/* ---------- Colour swatches (click copies the hex) ---------- */
function isLight(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 225;
}

export function Swatches({ group }) {
  return COLORS[group].map((c) => (
    <button type="button" className="ds-swatch" data-copy={c.hex} data-copy-label={c.name} key={c.name}>
      <span className={"ds-swatch-chip" + (isLight(c.hex) ? " is-light" : "")} style={c.note ? { background: c.hex, opacity: ".45" } : { background: c.hex }}>
        <span className="ds-swatch-copy">{ICON_COPY}Copy</span>
      </span>
      <span className="ds-swatch-body">
        <span className="ds-swatch-name">{c.name}</span>
        <span className="ds-swatch-hex">{c.hex + (c.note ? " · " + c.note : "")}</span>
        {c.token ? <span className="ds-swatch-token">{"var(" + c.token + ")"}</span> : null}
        <span className="ds-swatch-use">{c.use}</span>
      </span>
    </button>
  ));
}

/* ---------- Icon gallery (click copies the SVG) ---------- */
export function iconMarkup(els) {
  return els.map(([t, a]) => "<" + t + " " + a.map(([k, v]) => k + '="' + v + '"').join(" ") + "/>").join("");
}
export function iconSvg(els) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + iconMarkup(els) + "</svg>";
}

function Icon({ name, els, onCopied }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  function onClick() {
    copyText(iconSvg(els)).then(() => {
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1400);
      onCopied(name);
    });
  }
  return (
    <button type="button" className={"ds-icon" + (copied ? " is-copied" : "")} data-copy-icon={name} title={"Copy " + name + " SVG"} onClick={onClick}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {els.map(([t, a], i) => createElement(t, { key: i, ...Object.fromEntries(a) }))}
      </svg>
      <span className="ds-icon-name">{name}</span>
      <span className="ds-icon-hint">{copied ? "Copied" : "Copy SVG"}</span>
    </button>
  );
}

export function IconGallery({ onCopied }) {
  return ICONS.map(([name, els]) => <Icon key={name} name={name} els={els} onCopied={onCopied} />);
}
