/* ============================================================
   Qwid Embedded Finance pricing: all copy and figures.
   Source: "Pricing page (public)" sheet. Figures in green on the
   sheet are linked to the 'Tiered rate card': change them there
   first, then here.
   ============================================================ */

export const SIGN_UP_URL = "./";
export const CONTACT_URL = "mailto:support@qwid.io?subject=Embedded%20Finance%20Enterprise%20plan";

// annual / monthly: platform fee per month, USD. null = custom.
export const PLANS = [
  {
    id: "launch",
    name: "Launch",
    annual: 449,
    monthly: 529,
    tagline: "Get live fast with no setup fee.",
    bullets: [
      "50 free customer onboardings / month",
      "75 free virtual accounts / month",
      "Exchange $25,000 at the market rate, no markup",
      "Named accounts in USD, EUR, GBP, AED and exotic currencies"
    ],
    cta: "Sign up"
  },
  {
    id: "growth",
    name: "Growth",
    annual: 999,
    monthly: 1190,
    popular: true,
    tagline: "Unlock lower rates as your volume grows.",
    bullets: [
      "125 free customer onboardings / month",
      "200 free virtual accounts / month",
      "Exchange $100,000 at the market rate, no markup",
      "Shared support channel, next-business-day replies"
    ],
    cta: "Sign up"
  },
  {
    id: "scale",
    name: "Scale",
    annual: 2250,
    monthly: 2500,
    tagline: "Our best rates and higher allowances to scale globally.",
    bullets: [
      "300 free customer onboardings / month",
      "500 free virtual accounts / month",
      "Exchange $500,000 at the market rate, no markup",
      "Dedicated account manager"
    ],
    cta: "Sign up"
  },
  {
    id: "enterprise",
    name: "Enterprise",
    annual: null,
    monthly: null,
    customLine: "Built around your volumes",
    tagline: "Create a plan that fits your exact needs.",
    bullets: [
      "Custom allowances across every product",
      "Rates below Scale, negotiated on volume",
      "FI and high-risk customers on approval",
      "Dedicated account manager, SLA and 24/7 incident line"
    ],
    cta: "Contact sales"
  }
];

// biggest saving from paying annually, for the toggle label
export const MAX_SAVING = Math.max(
  ...PLANS.filter((p) => p.annual).map((p) => Math.round((1 - p.annual / p.monthly) * 100))
);

// true = ✓, false = –, string = shown as written
const Y = true, N = false;
const all = (v) => [v, v, v, v];

export const COMPARE = [
  {
    group: "Plan",
    icon: "plan",
    rows: [
      ["Monthly fee (billed monthly)", ["529.00 USD / month", "1,190.00 USD / month", "2,500.00 USD / month", "From 5,000.00 USD / month"]],
      ["Monthly fee (billed annually)", ["449.00 USD / month", "999.00 USD / month", "2,250.00 USD / month", "Custom"]],
      ["Setup fee", ["Waived", "750.00 USD", "2,000.00 USD", "Custom"]],
      ["Minimum term", ["6 months, then monthly", "Minimum 12 months", "Minimum 24 months", "24–36 months"]],
      ["Reserve account", ["1 month of platform fee", "2 months of platform fee", "3 months of platform fee", "3 months of platform fee"]],
      ["Monthly processing volume", ["Up to $500k / month", "Up to $5m / month", "Up to $50m / month", "Unlimited"]]
    ]
  },
  {
    group: "Accounts",
    icon: "accounts",
    rows: [
      ["Named accounts in USD, EUR, GBP, AED and selected exotic currencies", all(Y)],
      ["Send and receive SWIFT in 50+ currencies", all(Y)],
      ["Free transfers between Qwid accounts", all(Y)],
      ["FI and high-risk customer accounts", [N, N, "On approval", Y]]
    ]
  },
  {
    group: "Included every month",
    icon: "gift",
    rows: [
      ["Free individual onboardings", ["50", "125", "300", "Custom"]],
      ["Free corporate onboardings", ["3", "6", "15", "Custom"]],
      ["Free active individual virtual accounts", ["75", "200", "500", "Custom"]],
      ["FX at market rate, no markup", ["$25,000", "$100,000", "$500,000", "Custom"]]
    ]
  },
  {
    group: "Onboarding and compliance",
    icon: "shield",
    rows: [
      ["KYC / KYB, document checks and account monitoring via API", all(Y)],
      ["AML and fraud transaction monitoring", all(Y)],
      ["Individual onboarding, beyond allowance", all("$5.00")],
      ["Corporate onboarding, beyond allowance", all("$50.00")],
      ["Individual virtual account, beyond allowance (per month)", all("$1.95")],
      ["Corporate virtual account (per month)", all("$19.95")],
      ["Priority corporate onboarding", all("$250.00")]
    ]
  },
  {
    group: "Payments and FX",
    icon: "fx",
    rows: [
      ["Outgoing payments processing", ["0.15%", "0.10%", "0.08%", "0.08%"]],
      ["Volume discount bands", [N, N, Y, Y]],
      ["FX markup – major currencies", ["0.35%", "0.20%", "0.12%", "0.12%"]],
      ["FX markup – exotic currencies", ["0.60%", "0.45%", "0.30%", "0.30%"]],
      ["Local rails: ACH, RTP, Fedwire, SEPA, FPS, BACS, CHAPS", all(Y)],
      ["Canada (CAD): Interac e-Transfer and EFT pay-ins and payouts", all(Y)],
      ["Africa: Nigeria, Ghana, Kenya, South Africa, Tanzania, Uganda, Zambia", all(Y)],
      ["Asia payouts: 15 markets incl. India, China, Philippines", all(Y)],
      ["Southeast Asia collections: ShopeePay, PayNow, PromptPay, QRIS and more", all(Y)]
    ]
  },
  {
    group: "Platform",
    icon: "api",
    rows: [
      ["APIs for transactions, KYC and account monitoring", all(Y)],
      ["Dedicated environment", [N, N, N, Y]]
    ]
  },
  {
    group: "Support",
    icon: "support",
    rows: [
      ["Email and help centre", all(Y)],
      ["Shared support channel", [N, Y, Y, Y]],
      ["Dedicated account manager", [N, N, Y, Y]],
      ["SLA and 24/7 incident line", [N, N, N, Y]]
    ]
  }
];

// Markets strip under the hero: [flag code, label, detail]
export const MARKETS = [
  ["US", "USD", "ACH · RTP · Fedwire"],
  ["EU", "EUR", "SEPA"],
  ["GB", "GBP", "FPS · BACS · CHAPS"],
  ["AE", "AED", "Named accounts"],
  ["CA", "CAD", "Interac · EFT"],
  ["NG", "Nigeria", "Pay-ins & payouts"],
  ["GH", "Ghana", "Pay-ins & payouts"],
  ["KE", "Kenya", "Pay-ins & payouts"],
  ["ZA", "South Africa", "Pay-ins & payouts"],
  ["TZ", "Tanzania", "Pay-ins & payouts"],
  ["UG", "Uganda", "Pay-ins & payouts"],
  ["IN", "India", "Payouts"],
  ["SG", "Singapore", "PayNow collections"]
];

// The rows marked ✓ for every plan, shown as "Every plan includes"
export const EVERY_PLAN = [
  { id: "accounts", icon: "accounts", title: "Named accounts", text: "Accounts in USD, EUR, GBP, AED and selected exotic currencies." },
  { id: "swift", icon: "globe", title: "SWIFT in 50+ currencies", text: "Send and receive internationally, with free transfers between Qwid accounts." },
  { id: "kyc", icon: "shield", title: "KYC / KYB via API", text: "Document checks and account monitoring, built into your onboarding." },
  { id: "rails", icon: "rails", title: "Local rails", text: "ACH, RTP, Fedwire, SEPA, FPS, BACS and CHAPS, plus Interac e-Transfer and EFT in Canada." },
  { id: "aml", icon: "radar", title: "AML and fraud monitoring", text: "Transaction monitoring on every payment, on every plan." },
  { id: "coverage", icon: "pin", title: "Africa and Asia coverage", text: "Payouts across 7 African markets and 15 in Asia, plus Southeast Asia collections." }
];


// Every answer restates the sheet: nothing here that the rate card doesn't say.
export const FAQS = [
  {
    q: "Is there a setup fee?",
    a: "Launch has no setup fee. Growth has a one-off setup fee of $750 and Scale $2,000. On Enterprise, setup is agreed as part of your custom plan."
  },
  {
    q: "What happens if I go beyond my monthly allowance?",
    a: "Nothing stops. Usage beyond your allowance is charged per unit on every plan: $5.00 per individual onboarding, $50.00 per corporate onboarding and $1.95 per month for each extra active individual virtual account. Corporate virtual accounts are $19.95 per month."
  },
  {
    q: "Do unused allowances roll over?",
    a: "No. Allowances reset every month and do not roll over."
  },
  {
    q: "How long is the minimum term?",
    a: "Launch has a 6-month minimum term, then runs monthly. Growth has a 12-month minimum and Scale a 24-month minimum. Enterprise terms run 24–36 months."
  },
  {
    q: "What is the reserve account?",
    a: "Each plan holds a reserve equal to a set number of months of platform fee: 1 month on Launch, 2 months on Growth, and 3 months on Scale and Enterprise."
  },
  {
    q: "Can I onboard financial institutions or high-risk customers?",
    a: "Yes, on Scale (subject to approval) and on Enterprise. Launch and Growth don't support FI and high-risk customer accounts."
  },
  {
    q: "Are there any other charges?",
    a: "Network, correspondent and underlying bank charges may be passed through at cost. Local rail fees are listed in the full fee schedule."
  }
];

export const FOOTNOTE =
  "Accounts and onboarding subject to KYC/KYB approval. Allowances reset monthly and do not roll over. Network, correspondent and underlying bank charges may be passed through at cost. Local rail fees are listed in the full fee schedule.";

// Everything the shared pricing layout (PricingApp) needs for this page
export const EMBEDDED = {
  active: "Pricing",
  PLANS, COMPARE, EVERY_PLAN, FAQS, FOOTNOTE, MAX_SAVING, SIGN_UP_URL, CONTACT_URL,
  copy: {
    everyTitle: "Everything you need to embed finance",
    faqSub: "Everything you need to know about plans, allowances and fees on Qwid Embedded Finance.",
    closingTitle: "Ready to embed finance in your product?",
    closingSub: "Start on Launch with no setup fee, or talk to us about a plan built around your volumes."
  }
};
