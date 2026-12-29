/* ============================================================
   QWID — Tab to autofill (prototype helper)
   Pressing Tab on an empty field fills it with demo data, then
   moves on as usual, so the whole flow can be clicked through
   quickly. A field's demo value comes from data-demo, or else
   from its example placeholder. Empty selects take their first
   available option. Code boxes and the country pickers handle
   Tab themselves.
   ============================================================ */

import { useEffect } from "react";

// placeholders that are instructions, not example values
const NOT_AN_EXAMPLE = /^(start typing|enter |re-enter|select|search)/i;

function demoFor(el) {
  if (el.dataset.demo) return el.dataset.demo;
  const ph = (el.getAttribute("placeholder") || "").trim();
  if (!ph || NOT_AN_EXAMPLE.test(ph)) return "";
  return ph.replace(/^e\.g\.\s*/i, "");
}

// set the value the way typing would, so React's onChange sees it
function setNativeValue(el, value) {
  const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
    : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype
    : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
}

function fire(el, type) { el.dispatchEvent(new Event(type, { bubbles: true })); }

export function useTabAutofill() {
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key !== "Tab" || e.shiftKey) return;
      const el = e.target;
      if (!el || !el.classList) return;
      if (!el.classList.contains("input") || el.readOnly || el.disabled) return;

      if (el.tagName === "SELECT") {
        if (el.value) return;
        const opt = Array.prototype.find.call(el.options, (o) => o.value && !o.disabled);
        if (!opt) return;
        setNativeValue(el, opt.value);
        fire(el, "change");
        return;
      }

      if (el.value.trim()) return;
      const v = demoFor(el);
      if (!v) return;
      setNativeValue(el, v);
      fire(el, "input");
      fire(el, "change");
    }
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, []);
}
