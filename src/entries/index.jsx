import "../lib/native";
import { createRoot } from "react-dom/client";
import OnboardingApp from "../onboarding/OnboardingApp/OnboardingApp";

import "../styles/pages/onboarding.css";

// Every fresh load (including a browser reload) starts over at Get started with nothing saved.
// In-app links that resume the stepper add ?flow=1 (dashboard); the /mobile test menu uses ?scenario=;
// ?setup=1 opens Account setup (setup tools reset); ?merchant=1 is the merchant's own link and always starts at step 1.
const q = window.location.search;
const resumes = /[?&](flow|scenario)=/.test(q);
if (!resumes) {
  try {
    localStorage.removeItem("qwid_kyb_app_v4");
    localStorage.removeItem("qwid_setup_v1");
  } catch (e) {}
}
let initialScreen = "kyb";
if (/[?&]setup=/.test(q)) {
  initialScreen = "setup";
  history.replaceState(null, "", window.location.pathname);
} else if (/[?&]merchant=/.test(q)) {
  initialScreen = "merchant";
} else if (!resumes) {
  initialScreen = "signup";
}
document.documentElement.classList.toggle("is-setup", initialScreen === "setup");
document.documentElement.classList.toggle("is-signup", initialScreen === "signup");
document.documentElement.classList.toggle("is-merchant", initialScreen === "merchant");

createRoot(document.getElementById("root")).render(<OnboardingApp initialScreen={initialScreen} />);
