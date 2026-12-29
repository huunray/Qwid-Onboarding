/* ============================================================
   QWID — Onboarding page
   Sign up → Account setup → Business onboarding (KYB). One screen
   shows at a time: the stylesheets key off <html class="is-signup">
   and <html class="is-setup">; with neither, the KYB flow shows.
   Merchant accounts skip setup and open their own flow (is-merchant).
   ============================================================ */

import { useLayoutEffect, useRef, useState } from "react";
import { useNativeShell } from "../../lib/NativeNav";
import { useTabAutofill } from "../../lib/useTabAutofill";
import { useToasts } from "../../lib/useToasts";
import KybApp from "../kyb/KybApp";
import MerchantApp from "../merchant/MerchantApp";
import SetupApp from "../setup/SetupApp";
import SignUp from "./SignUp";
import { KybToasts, SignUpToasts } from "./Toasts";

const root = document.documentElement;

export default function OnboardingApp({ initialScreen }) {
  const [screen, setScreen] = useState(initialScreen);   // "signup" | "setup" | "kyb" | "merchant"
  const setupRef = useRef(null);
  const kybRef = useRef(null);

  const [suToasts, suToast] = useToasts(2600);
  const [kybToasts, kybToast] = useToasts(3000);

  useNativeShell();
  useTabAutofill();

  useLayoutEffect(() => {
    root.classList.toggle("is-signup", screen === "signup");
    root.classList.toggle("is-setup", screen === "setup");
    root.classList.toggle("is-merchant", screen === "merchant");
  }, [screen]);

  // from Get started (the "what happens next" pop-up)
  function showSetup(view) {
    setScreen("setup");
    setupRef.current.show(view);
  }

  // used by Back on Account setup
  function showSignup() {
    setScreen("signup");
    window.scrollTo(0, 0);
  }

  // the merchant's link; ?merchant=1 stays in the address so a reload starts merchant onboarding over
  function openMerchant() {
    history.replaceState(null, "", "?merchant=1");
    setScreen("merchant");
    window.scrollTo(0, 0);
  }
  function closeMerchant() {
    history.replaceState(null, "", window.location.pathname);
    showSignup();
  }

  // account ready → the onboarding opens on a confirmation of the country,
  // and the business lookup starts from the name given in setup
  function onSetupComplete(country, name) {
    kybRef.current.setAccountCountry(country);
    kybRef.current.setAccountBusiness(name);
    setTimeout(() => {
      setScreen("kyb");
      window.scrollTo(0, 0);
    }, 180);
  }

  return (
    <>
      {/* ───────────────────────── SIGN UP (shown first, before the onboarding) ───────────────────────── */}
      <SignUp toast={suToast} onProceed={() => showSetup()} onMerchant={openMerchant} />
      <SignUpToasts toasts={suToasts} />

      {/* ───────────────────────── ACCOUNT SETUP (after Get started, before the business onboarding) ───────────────────────── */}
      <SetupApp
        ref={setupRef}
        startActive={initialScreen === "setup"}
        toast={suToast}
        onBackToSignup={showSignup}
        onComplete={onSetupComplete}
      />

      {/* ───────────────────────── BUSINESS ONBOARDING (KYB) ───────────────────────── */}
      <KybApp ref={kybRef} toast={kybToast} />
      <KybToasts toasts={kybToasts} />

      {/* ───────────────────────── MERCHANT ONBOARDING ───────────────────────── */}
      {screen === "merchant" ? <MerchantApp toast={kybToast} onExit={closeMerchant} /> : null}
    </>
  );
}
