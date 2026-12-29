/* "What happens next" pop-up, shown after Get started and before Account setup.
   Receives its useModal() handle, a ref for the Proceed button, and what
   closing and proceeding do. */

export default function SignUpIntroModal({ modal, goRef, onClose, onGo }) {
  return (
    <div className={"modal su-intro" + modal.cls} id="suIntro" hidden={modal.hidden}>
      <div className="modal-veil" data-intro-close="" onClick={onClose}></div>
      <div className="modal-card su-intro-card" role="dialog" aria-modal="true" aria-labelledby="suIntroTitle" aria-describedby="suIntroText">
        <button type="button" className="su-intro-x" data-intro-close="" aria-label="Close" onClick={onClose}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
        {" "}
        <div className="su-intro-hero" aria-hidden="true">
          <span className="su-intro-orbit"></span>
          {" "}
          <span className="su-intro-orbit su-intro-orbit--2"></span>
          {" "}
          <span className="su-intro-badge su-intro-badge--main">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3.5 8.5 12 4l8.5 4.5" />
              <path d="M4 8.5h16" />
              <path d="M6.5 11v6.5" />
              <path d="M10 11v6.5" />
              <path d="M14 11v6.5" />
              <path d="M17.5 11v6.5" />
              <path d="M3.5 20h17" />
            </svg>
          </span>
          {" "}
          <span className="su-intro-badge su-intro-badge--a">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="5" width="18" height="14" rx="2.5" />
              <path d="m3.5 7 8.5 6 8.5-6" />
            </svg>
          </span>
          {" "}
          <span className="su-intro-badge su-intro-badge--b">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </span>
        </div>

        <h2 className="su-intro-title" id="suIntroTitle">Let’s set up your business account</h2>
        <p className="su-intro-text" id="suIntroText">Here’s what you’ll do next. It only takes a few minutes.</p>

        <ol className="su-intro-steps">
          <li className="su-intro-step">
            <span className="su-intro-ic">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                <path d="M14 3v5h5" />
                <path d="M9 13h6" />
                <path d="M9 17h4" />
              </svg>
            </span>
            <span className="su-intro-copy">
              <span className="su-intro-name">Fill in your business information</span>
              <span className="su-intro-desc">Company name, address, email and a password</span>
            </span>
          </li>
          <li className="su-intro-step">
            <span className="su-intro-ic">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
                <path d="M11 18.5h2" />
              </svg>
            </span>
            <span className="su-intro-copy">
              <span className="su-intro-name">Verify your email and phone</span>
              <span className="su-intro-desc">Enter the 6-digit codes we send you</span>
            </span>
          </li>
          <li className="su-intro-step">
            <span className="su-intro-ic">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
            </span>
            <span className="su-intro-copy">
              <span className="su-intro-name">Set up security and your PIN</span>
              <span className="su-intro-desc">Protect sign-ins and approve payments</span>
            </span>
          </li>
        </ol>

        <p className="su-intro-note">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          {" "}
          About 5 minutes · keep your company details to hand
        </p>

        <button type="button" className="su-start su-intro-go" id="suIntroGo" ref={goRef} onClick={onGo}>Proceed</button>
      </div>
    </div>
  );
}
