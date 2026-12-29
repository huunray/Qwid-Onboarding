import { useCallback, useState } from "react";

let uid = 0;

/* Toast queue: each toast shows for `duration` ms, then is marked leaving
   (its host fades it out) and is removed 250ms later. */
export function useToasts(duration) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((msg) => {
    const id = ++uid;
    setToasts((list) => list.concat({ id, msg, leaving: false }));
    setTimeout(() => {
      setToasts((list) => list.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
      setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 250);
    }, duration);
  }, [duration]);
  return [toasts, push];
}
