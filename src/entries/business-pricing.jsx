import { createRoot } from "react-dom/client";
import PricingApp from "../pricing/PricingApp";
import BusinessHero from "../pricing/BusinessHero";
import FeeSchedule from "../pricing/FeeSchedule";
import { BUSINESS } from "../pricing/businessData";

import "../styles/pages/business-pricing.css";

createRoot(document.getElementById("root")).render(
  <PricingApp
    page={BUSINESS}
    hero={<BusinessHero page={BUSINESS} />}
    afterCompare={<FeeSchedule page={BUSINESS} />}
  />
);
