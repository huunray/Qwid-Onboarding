/* Toast hosts for the onboarding page: one for Sign up / Account setup,
   one for the business onboarding (KYB). Each takes the list from useToasts(). */

export function SignUpToasts({ toasts }) {
  return (
    <div className="su-toast-host" id="suToastHost" aria-live="polite">
      {toasts.map((t) => (
        <div className="su-toast" key={t.id} style={t.leaving ? { opacity: "0" } : undefined}>{t.msg}</div>
      ))}
    </div>
  );
}

export function KybToasts({ toasts }) {
  return (
    <div id="toastContainer">
      {toasts.map((t) => (
        <div className="qwid-toast" key={t.id} style={t.leaving ? { opacity: "0", transition: "opacity 0.25s" } : undefined}>{t.msg}</div>
      ))}
    </div>
  );
}
