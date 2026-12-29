/* ============================================================
   QWID — Sign up (first screen of the onboarding page)
   Account type choice: Business → "what happens next" pop-up →
   Account setup. Merchant → the link they were sent, which opens
   merchant onboarding. Personal isn't available yet.
   ============================================================ */

import { useEffect, useRef, useState } from "react";
import { useModal } from "../../lib/useModal";
import { COMPANY, MERCHANT_LINK } from "../merchant/data";
import SignUpIntroModal from "./SignUpIntroModal";

export default function SignUp({ toast, onProceed, onMerchant }) {
  const [accountType, setAccountType] = useState("business");
  const intro = useModal();
  const contRef = useRef(null);
  const goRef = useRef(null);

  /* ---------- Account type ---------- */
  function onSubmit(e) {
    e.preventDefault();
    if (!accountType) return;
    if (accountType === "business") openIntro();
    else if (accountType === "merchant") onMerchant();
    else toast("Personal accounts are coming soon.");
  }

  function onBack() {
    if (history.length > 1) history.back();
  }

  /* ---------- "What happens next" pop-up → Account setup ---------- */
  function openIntro() {
    intro.show();
    setTimeout(() => goRef.current && goRef.current.focus(), 250);
  }
  function closeIntro(then) {
    intro.hide(then);
  }
  const closeAndRefocus = () => closeIntro(() => contRef.current && contRef.current.focus());

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape" && !intro.hidden) closeAndRefocus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });

  // Proceed → Account setup, starting at Business information (or where they left off)
  function onGo() {
    closeIntro(() => onProceed());
  }

  return (
    <>
      <div className="su" id="signupScreen">
        {/* ───────────── Left: brand ───────────── */}
        <section className="su-brand">
          <a className="su-brand-logo" href="index.html" aria-label="Qwid">
            <img src="assets/Coloured.png" alt="Qwid" width="1700" height="628" />
          </a>
        </section>

        {/* ───────────── Right: account type ───────────── */}
        <main className="su-panel">
          <form className="su-form" id="suForm" noValidate onSubmit={onSubmit}>
            <h2 className="su-title">Choose an account type</h2>
            <p className="su-sub">What kind of account would you like to open today?</p>

            <fieldset className="su-types">
              <legend className="su-visually-hidden">Account type</legend>
              {" "}
              <label className="su-type">
                <input type="radio" name="accountType" value="personal" checked={accountType === "personal"} onChange={() => setAccountType("personal")} />
                {" "}
                <span className="su-type-head">
                  <svg className="su-type-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="9.25" />
                    <circle cx="12" cy="10" r="3.1" />
                    <path d="M6.3 18.7a6.5 6.5 0 0 1 11.4 0" />
                  </svg>
                  {" "}
                  <span className="su-type-title">Personal account</span>
                </span>
                {" "}
                <span className="su-type-sub">Send, spend, and receive money from around the world</span>
              </label>
              {" "}
              <label className="su-type">
                <input type="radio" name="accountType" value="business" checked={accountType === "business"} onChange={() => setAccountType("business")} />
                {" "}
                <span className="su-type-head">
                  <svg className="su-type-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3.5 8.5 12 4l8.5 4.5" />
                    <path d="M4 8.5h16" />
                    <path d="M4.5 10.5h15" />
                    <path d="M6.5 12v5.5" />
                    <path d="M10 12v5.5" />
                    <path d="M14 12v5.5" />
                    <path d="M17.5 12v5.5" />
                    <path d="M4.5 19.5h15" />
                    <path d="M3.5 21h17" />
                  </svg>
                  {" "}
                  <span className="su-type-title">Business account</span>
                </span>
                {" "}
                <span className="su-type-sub">Do business or work as a freelancer internationally</span>
              </label>
              {" "}
              <label className="su-type">
                <input type="radio" name="accountType" value="merchant" checked={accountType === "merchant"} onChange={() => setAccountType("merchant")} />
                {" "}
                <span className="su-type-head">
                  <svg className="su-type-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4.5 4h15l1.5 5.2a2.6 2.6 0 0 1-4.5 1.6 3 3 0 0 1-4.5 0 3 3 0 0 1-4.5 0A2.6 2.6 0 0 1 3 9.2z" />
                    <path d="M5 12.2V20h14v-7.8" />
                    <path d="M10 20v-4.5h4V20" />
                  </svg>
                  {" "}
                  <span className="su-type-title">Merchant account</span>
                </span>
                {" "}
                <span className="su-type-sub">Collect payments and send payouts through our API</span>
              </label>
            </fieldset>

            {accountType === "merchant" ? (
              <div className="su-link" aria-live="polite">
                <p className="su-link-title">Click on the link below</p>
                <a className="su-link-card" id="suMerchantLink" href="?merchant=1" onClick={(e) => { e.preventDefault(); onMerchant(); }}>
                  <span className="su-link-copy">
                    <span className="su-link-url">{MERCHANT_LINK}</span>
                    <span className="su-link-for">{"Sent to " + COMPANY}</span>
                  </span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>
                </a>
              </div>
            ) : (
              <button type="submit" className="su-start" id="suContinue" ref={contRef}>Get Started</button>
            )}

            <button type="button" className="su-back" id="suBack" onClick={onBack}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m14.5 6-6 6 6 6" /></svg>
              {" "}
              Back
            </button>
          </form>
        </main>
      </div>

      {/* Before setup: what the person is about to do */}
      <SignUpIntroModal modal={intro} goRef={goRef} onClose={closeAndRefocus} onGo={onGo} />
    </>
  );
}
