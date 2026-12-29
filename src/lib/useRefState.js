import { useCallback, useRef, useState } from "react";

/* State that can also be read synchronously (ref.current) from timers and
   chained handlers, so a value set a moment ago is never read stale. */
export function useRefState(initial) {
  const [value, setValue] = useState(initial);
  const ref = useRef(value);
  const set = useCallback((next) => {
    const v = typeof next === "function" ? next(ref.current) : next;
    ref.current = v;
    setValue(v);
    return v;
  }, []);
  return [value, set, ref];
}
