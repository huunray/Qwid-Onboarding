/* ============================================================
   QWID — Native app shell (nav bar)
   Inside the /mobile phone frame each topbar gets an app-style
   nav bar: a back chevron that drives the step's own Back button,
   a compact title that fades in on scroll, and push transitions
   between steps. useNativeShell() watches the rendered screen;
   <NativeBack/> and <NativeTitle/> render its result.
   ============================================================ */

import { useEffect, useSyncExternalStore } from "react";
import { frame, isNative } from "./native";

const root = document.documentElement;

/* ---------- tiny shared store: every topbar shows the same back button / title ---------- */
let snapshot = { back: false, title: "" };
const listeners = new Set();
function publish(next) {
  if (next.back === snapshot.back && next.title === snapshot.title) return;
  snapshot = next;
  listeners.forEach((l) => l());
}
function subscribe(l) {
  listeners.add(l);
  return () => listeners.delete(l);
}
const getSnapshot = () => snapshot;

/* ---------- reading the screen ---------- */
function shown(el) { return !!el && el.getClientRects().length > 0; }
function first(list, test) {
  for (let i = 0; i < list.length; i++) if (test(list[i])) return list[i];
  return null;
}
function currentApp() { return first(document.querySelectorAll(".app"), shown); }
function currentView() {
  const app = currentApp();
  return app ? first(app.querySelectorAll(".view, .acs-view"), (v) => !v.hidden) : null;
}
// the step's own Back button in its docked action bar (hidden on native, driven from the nav bar)
function currentBack() {
  const v = currentView();
  const b = v && v.querySelector(".actions--docked [data-nav='back'], .actions--docked [data-acs-back]");
  return b && !b.disabled && !b.closest("[hidden]") ? b : null;
}

function goBack() {
  const target = currentBack();
  if (!target) return;
  root.classList.add("nv-going-back");
  target.click();
  setTimeout(() => root.classList.remove("nv-going-back"), 400);
}

export function NativeBack() {
  const s = useSyncExternalStore(subscribe, getSnapshot);
  if (!isNative) return null;
  return (
    <button type="button" className="nv-back" aria-label="Back" hidden={!s.back} onClick={goBack}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
    </button>
  );
}

export function NativeTitle() {
  const s = useSyncExternalStore(subscribe, getSnapshot);
  if (!isNative) return null;
  return <span className="nv-title" aria-hidden="true">{s.title}</span>;
}

export function useNativeShell() {
  useEffect(() => {
    if (!isNative) return undefined;
    let lastView = null;
    let queued = false;

    // large title collapses into the nav bar once it scrolls under it
    function onScroll() {
      root.classList.toggle("nv-scrolled", window.scrollY > 2);
      const v = currentView();
      const head = v && v.querySelector(".headline");
      const app = currentApp();
      const cover = app && (app.querySelector(".m-progress") || app.querySelector(".topbar"));
      const edge = shown(cover) ? cover.getBoundingClientRect().bottom : 0;
      root.classList.toggle("nv-title-on", !!(shown(head) && head.getBoundingClientRect().bottom < edge + 4));
    }

    function sync() {
      const v = currentView();
      const head = v && v.querySelector(".headline");
      const text = v ? (v.dataset.stepTitle || (head && head.textContent) || "") : "";
      publish({ back: !!currentBack(), title: text.trim() });

      // a new screen slides in: from the right going forward, from the left going back
      if (v && v !== lastView) {
        if (lastView) {
          const cls = root.classList.contains("nv-going-back") ? "nv-pop" : "nv-push";
          v.classList.remove("nv-push", "nv-pop");
          void v.offsetWidth;
          v.classList.add(cls);
          setTimeout(() => v.classList.remove(cls), 600);
        }
        lastView = v;
      }

      // a toast is the Dynamic Island expanding; the frame hides its status bar meanwhile
      const island = !!document.querySelector("#toastContainer > *, #suToastHost > *, #dbToastHost > *");
      try { frame.ownerDocument.documentElement.classList.toggle("mv-island-open", island); } catch (e) {}
      onScroll();
    }

    function queue() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; sync(); });
    }

    const bodyObserver = new MutationObserver(queue);
    bodyObserver.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["hidden", "disabled"]
    });
    const rootObserver = new MutationObserver(queue);
    rootObserver.observe(root, { attributes: true, attributeFilter: ["class"] });
    const onHide = () => {
      try { frame.ownerDocument.documentElement.classList.remove("mv-island-open"); } catch (e) {}
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", onHide);
    sync();

    return () => {
      bodyObserver.disconnect();
      rootObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", onHide);
    };
  }, []);
}
