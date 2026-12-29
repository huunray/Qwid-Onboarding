import { useCallback, useRef, useState } from "react";
import { flushSync } from "react-dom";

/* A .modal is un-hidden, then gets .is-open on the next frame; closing drops
   .is-open and hides it once the fade (220ms) has run. */
export function useModal() {
  const [state, setState] = useState({ hidden: true, open: false });
  const timer = useRef(null);

  const show = useCallback(() => {
    clearTimeout(timer.current);
    setState((s) => (s.hidden ? { hidden: false, open: s.open } : s));
    requestAnimationFrame(() => {
      flushSync(() => setState({ hidden: false, open: true }));
    });
  }, []);

  const hide = useCallback((then) => {
    setState((s) => ({ hidden: s.hidden, open: false }));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setState({ hidden: true, open: false });
      if (typeof then === "function") then();
    }, 220);
  }, []);

  return { hidden: state.hidden, isOpen: state.open, cls: state.open ? " is-open" : "", show, hide };
}
