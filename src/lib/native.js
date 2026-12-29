/* ============================================================
   QWID — Native app shell (detection)
   Runs only when a page is shown inside the /mobile phone frame
   (<iframe data-native>). Adds html.is-native so native.css can
   restyle the flow like an installed app. Imported first by each
   entry so the class lands before React renders.
   ============================================================ */

const root = document.documentElement;

let frameEl = null;
try { frameEl = window.frameElement; } catch (e) {}

export const frame = frameEl && frameEl.hasAttribute("data-native") ? frameEl : null;
export const isNative = !!frame;

// the phone frame says how much of the screen its status bar and home indicator cover
function applyInsets() {
  root.classList.toggle("nv-device", frame.getAttribute("data-device") === "1");
  root.style.setProperty("--nv-sat", (Number(frame.getAttribute("data-sat")) || 0) + "px");
  root.style.setProperty("--nv-sab", (Number(frame.getAttribute("data-sab")) || 0) + "px");
}

if (isNative) {
  root.classList.add("is-native");
  applyInsets();
  // the /mobile page calls this when it resizes the device
  window.__nvApplyInsets = applyInsets;
}
