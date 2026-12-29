/* ============================================================
   Qwid Business Accounts pricing: all copy and figures.
   Source: Qwid_Business_Accounts_Plans.xlsx, "Plans", "Plan
   comparison" and "Fee schedule" tabs (prices as at December
   2026, in USD; fee schedule issued 20/12/2026). Change the
   sheet first, then here.
   ============================================================ */

const SIGN_UP_URL = "./";
const CONTACT_URL = "mailto:support@qwid.io?subject=Business%20Accounts%20Enterprise%20plan";

// annual / monthly: plan fee per month, USD. null = custom.
const PLANS = [
  {
    id: "essential",
    name: "Essential",
    annual: 29,
    monthly: 35,
    tagline: "Get the essentials to start operating straight away.",
    bullets: [
      "Unlimited team members",
      "10 no-fee local transfers",
      "Exchange $1,000 at the market rate, no markup",
      "Accept payments with payment links"
    ],
    cta: "Sign up"
  },
  {
    id: "plus",
    name: "Plus",
    annual: 79,
    monthly: 99,
    popular: true,
    tagline: "Unlock the tools you need to manage payments with ease.",
    bullets: [
      "1 no-fee international transfer",
      "20 no-fee local transfers",
      "Exchange $15,000 at the market rate, no markup",
      "Bulk payments, approvals and permissions"
    ],
    cta: "Sign up"
  },
  {
    id: "pro",
    name: "Pro",
    annual: 249,
    monthly: 299,
    tagline: "Access higher allowances to pay and get paid globally.",
    bullets: [
      "3 no-fee international transfers",
      "80 no-fee local transfers",
      "Exchange $60,000 at the market rate, no markup",
      "Dedicated account manager"
    ],
    cta: "Sign up"
  },
  {
    id: "enterprise",
    name: "Enterprise",
    annual: null,
    monthly: null,
    customLine: "Built around your business",
    tagline: "Create a plan that fits your exact needs.",
    bullets: [
      "Custom allowances across every service",
      "Rates negotiated on your volumes",
      "High-risk and FI businesses on approval",
      "SLA and 24/7 incident line"
    ],
    cta: "Contact sales"
  }
];

// biggest saving from paying annually, for the toggle label
const MAX_SAVING = Math.max(
  ...PLANS.filter((p) => p.annual).map((p) => Math.round((1 - p.annual / p.monthly) * 100))
);

// "Plan comparison" tab. true = ✓, false = –, string = shown as written
const Y = true, N = false;
const all = (v) => [v, v, v, v];

const COMPARE = [
  {
    group: "Plan terms",
    icon: "plan",
    rows: [
      ["Monthly fee (billed monthly)", ["35.00 USD / month", "99.00 USD / month", "299.00 USD / month", "Custom"]],
      ["Monthly fee (billed annually)", ["29.00 USD / month", "79.00 USD / month", "249.00 USD / month", "Custom"]],
      ["Account opening", all("Free")]
    ]
  },
  {
    group: "Banking",
    icon: "accounts",
    rows: [
      ["Named accounts in USD, EUR, GBP, AED and selected exotic currencies", all(Y)],
      ["Send and receive SWIFT in 50+ currencies", all(Y)],
      ["Canada (CAD): Interac e-Transfer and EFT pay-ins and payouts", all(Y)],
      ["Currency exchange at market rate, no markup", ["$1,000", "$15,000", "$60,000", "Custom"]]
    ]
  },
  {
    group: "Transfers",
    icon: "globe",
    rows: [
      ["No-fee international transfers", ["0", "1", "3", "Custom"]],
      ["No-fee local transfers", ["10", "20", "80", "Custom"]],
      ["Free transfers between Qwid accounts", all(Y)],
      ["Bulk payments", [N, Y, Y, Y]],
      ["Payouts to Africa: Nigeria, Ghana, Kenya, South Africa, Tanzania, Uganda, Zambia", all(Y)],
      ["Payouts to Asia: 15 markets incl. India, China, Philippines", all(Y)]
    ]
  },
  {
    group: "Currency exchange",
    icon: "fx",
    rows: [
      ["Markup on majors, beyond allowance", ["0.60%", "0.50%", "0.40%", "Custom"]],
      ["Markup on exotics, beyond allowance", ["1.00%", "0.90%", "0.80%", "Custom"]]
    ]
  },
  {
    group: "Team and controls",
    icon: "team",
    rows: [
      ["Unlimited team members", all(Y)],
      ["Roles and permissions", [N, Y, Y, Y]],
      ["Payment approvals", [N, Y, Y, Y]]
    ]
  },
  {
    group: "Getting paid",
    icon: "link",
    rows: [
      ["Payment links and checkout", all(Y)]
    ]
  },
  {
    group: "Risk profiles",
    icon: "shield",
    rows: [
      ["High-risk and FI businesses", [N, N, "On approval", Y]]
    ]
  },
  {
    group: "Support",
    icon: "support",
    rows: [
      ["Email and help centre", all(Y)],
      ["Priority email and chat", [N, Y, Y, Y]],
      ["Dedicated account manager", [N, N, Y, Y]],
      ["SLA and 24/7 incident line", [N, N, N, Y]]
    ]
  }
];

const FOOTNOTE =
  "Business accounts subject to KYB approval. Allowances reset monthly and do not roll over. Transfers beyond the allowance are charged per the fee schedule below. Network, correspondent and underlying bank charges may be passed through at cost.";

// The rows marked ✓ for every plan, shown as "Included on every plan"
const EVERY_PLAN = [
  { id: "accounts", icon: "accounts", title: "Named accounts", text: "Accounts in USD, EUR, GBP, AED and selected exotic currencies, free to open." },
  { id: "swift", icon: "globe", title: "SWIFT in 50+ currencies", text: "Send and receive internationally, with free transfers between Qwid accounts." },
  { id: "cad", icon: "rails", title: "Canada pay-ins and payouts", text: "Interac e-Transfer and EFT in CAD, on every plan." },
  { id: "payouts", icon: "pin", title: "Africa and Asia payouts", text: "Pay out to 7 African markets, including Nigeria, Ghana and Kenya, and to 15 markets in Asia." },
  { id: "team", icon: "team", title: "Unlimited team members", text: "Add as many teammates as you need, on every plan." },
  { id: "links", icon: "link", title: "Payment links and checkout", text: "Get paid by your customers with payment links and checkout." }
];

// Every answer restates the sheet: nothing here that the plans or fee schedule don't say.
const FAQS = [
  {
    q: "Does it cost anything to open an account?",
    a: "No. Account opening is free on every plan and includes KYB, document checks and account set-up. Business accounts are subject to approval."
  },
  {
    q: "What's the difference between monthly and annual billing?",
    a: "Monthly billing has no minimum term, and you can cancel any time. Annual billing is 12 months paid upfront at a lower monthly price: $29 instead of $35 on Essential, $79 instead of $99 on Plus and $249 instead of $299 on Pro."
  },
  {
    q: "What happens if I go beyond my monthly allowance?",
    a: "Nothing stops. Transfers beyond your allowance are charged per transaction, as listed in the fee schedule: for example $10 per ACH transfer, $30 per SWIFT or Fedwire transfer and 0.80 EUR per SEPA transfer. Currency exchange beyond your allowance is charged at your plan's markup on the market rate."
  },
  {
    q: "Do unused allowances roll over?",
    a: "No. No-fee transfers and market-rate currency exchange reset every month and do not roll over."
  },
  {
    q: "Which currencies count as majors?",
    a: "USD, EUR, GBP, CAD, CHF, JPY and AUD. Every other currency is charged at the exotic markup: 1.00% on Essential, 0.90% on Plus and 0.80% on Pro, against 0.60%, 0.50% and 0.40% for majors."
  },
  {
    q: "Can high-risk businesses or financial institutions open an account?",
    a: "Yes, on Pro (subject to approval) and on Enterprise, which also covers FIs. Essential and Plus support low and medium-risk businesses. High-risk businesses have their own transfer fees, listed in the fee schedule."
  },
  {
    q: "Are there any other charges?",
    a: "Payment acceptance fees for payment links and checkout are quoted separately. Network, correspondent and underlying bank charges may be passed through at cost. Investigations, recalls, returns and other service fees are listed in the fee schedule."
  }
];

/* ---------------- "Fee schedule" tab ----------------
   rows: [item, value, note?]. value is one string when every plan pays
   the same, or [Essential, Plus, Pro, Enterprise]. Notes that only said
   "Per transaction" are left out: the footnote says it once. */
const SWIFT_CURRENCIES = "AED, AUD, BBD, BGN, BHD, BSD, BWP, CAD, CHF, CLP, CNY, CRC, CZK, DKK, EUR, FJD, GBP, GHS, HKD, HUF, IDR, ILS, ISK, INR, JMD, JPY, KWD, KES, LKR, MAD, MXN, MYR, NOK, NZD, OMR, PEN, PHP, PKR, PLN, QAR, RON, RSD, SAR, SEK, SGD, THB, TRY, TTD, USD, UGX, ZAR, ZMW";
const NA = "Not available";
const hr = (v) => [NA, NA, v, v]; // high-risk fees: Pro and Enterprise only

const FEES = [
  {
    group: "Plan fees",
    rows: [
      ["Monthly fee, billed monthly", ["35.00 USD / month", "99.00 USD / month", "299.00 USD / month", "Custom"], "No minimum term on monthly billing; cancel any time."],
      ["Monthly fee, billed annually", ["29.00 USD / month", "79.00 USD / month", "249.00 USD / month", "Custom"], "12 months paid upfront, at a lower monthly price than monthly billing."],
      ["Account opening", "Free", "Includes KYB, document checks and account set-up. Subject to approval."],
      ["Named accounts", "Included", "Named accounts in USD, EUR, GBP, AED and selected exotic currencies. CAD is pay-in and payout only, via Interac e-Transfer and EFT."],
      ["Team members", "Unlimited"],
      ["Roles, permissions and payment approvals", ["Not included", "Included", "Included", "Included"]],
      ["Bulk payments", ["Not included", "Included", "Included", "Included"], "Pay many recipients in one batch."],
      ["Payment links and checkout", "Included", "Accept payments from your customers. Acceptance fees quoted separately."],
      ["Business risk profiles", ["Low / medium risk", "Low / medium risk", "Low, medium and high risk (on approval)", "All, incl. FIs and high risk"]],
      ["Support", ["Email and help centre", "Priority email and chat", "Dedicated account manager", "Dedicated account manager, SLA and 24/7 incident line"]]
    ]
  },
  {
    group: "Included every month",
    rows: [
      ["No-fee local transfers", ["10", "20", "80", "Custom"], "Outgoing ACH, SEPA, FPS, BACS, Interac e-Transfer, EFT, AED domestic and Nigeria domestic transfers. Unused transfers do not roll over."],
      ["No-fee international transfers", ["0", "1", "3", "Custom"], "Outgoing SWIFT transfers. Unused transfers do not roll over."],
      ["Currency exchange at market rate, no markup (USD equivalent)", ["$1,000", "$15,000", "$60,000", "Custom"], "Then the plan's markup below. Unused allowance does not roll over."],
      ["Transfers between Qwid accounts", "Free"]
    ]
  },
  {
    group: "Currency exchange",
    rows: [
      ["Major currencies, beyond allowance", ["0.60%", "0.50%", "0.40%", "Custom"], "Markup on the market rate. Majors: USD, EUR, GBP, CAD, CHF, JPY, AUD."],
      ["Exotic currencies, beyond allowance", ["1.00%", "0.90%", "0.80%", "Custom"], "Markup on the market rate."],
      ["SWIFT currencies", SWIFT_CURRENCIES.split(", ").length + " currencies", SWIFT_CURRENCIES]
    ]
  },
  {
    group: "Transfers beyond allowance: USD, EUR, GBP, AED",
    rows: [
      ["ACH in", "$10"],
      ["ACH out", "$10"],
      ["Fedwire in", "$30"],
      ["Fedwire out", "$30"],
      ["SWIFT in", "$30"],
      ["SWIFT out", "$30"],
      ["SEPA in", "0.80 EUR"],
      ["SEPA out", "0.80 EUR"],
      ["FPS in", "0.80 GBP"],
      ["FPS out", "0.80 GBP"],
      ["BACS in", "5 GBP"],
      ["CHAPS in", "25 GBP"],
      ["CHAPS out", "25 GBP"],
      ["AED domestic in", "2.50 USD + 0.10%"],
      ["AED domestic out", "2.50 USD + 0.10%"]
    ]
  },
  {
    group: "Transfers beyond allowance: Canada (CAD)",
    rows: [
      ["Interac e-Transfer in / out", "0.20% + CAD 5.00", "Interac business limits apply."],
      ["EFT in / out", "0.20% + CAD 10.00", "Incoming EFT funds are held for 3 business days before release."]
    ]
  },
  {
    group: "Africa transfers",
    rows: [
      ["Nigeria domestic in", "0.00 USD"],
      ["Nigeria domestic out", "0.50 USD + 7.5% VAT"],
      ["GHS bank out", "0.30% + GHS 18"],
      ["GHS mobile money out", "0.30% + GHS 18"],
      ["KES bank out", "KES 80.00"],
      ["KES mobile money out", "0.30% + KES 70"],
      ["ZAR bank out", "0.30% + ZAR 10"],
      ["TZS bank out", "0.30% + TZS 4,000"],
      ["TZS mobile money out", "0.30% + TZS 3,200"],
      ["UGX bank out", "2.40%"],
      ["UGX mobile money out", "0.30% + UGX 1,400"],
      ["ZMW bank out", "0.30% + ZMW 20"],
      ["ZMW mobile money out", "0.30% + ZMW 20"]
    ]
  },
  {
    group: "Asia payouts",
    rows: [
      ["Bangladesh bank out", "$4.50"],
      ["China Alipay out", "$5.00"],
      ["China WeChat out", "$5.00"],
      ["China UnionPay out", "$5.00"],
      ["India bank out", "$1.50"],
      ["Indonesia bank out", "$1.50"],
      ["Japan bank out", "$6.00"],
      ["Korea bank out", "$1.50"],
      ["Malaysia bank out", "$1.50"],
      ["Nepal bank out", "$1.75"],
      ["Pakistan bank out", "$2.00"],
      ["Philippines bank out", "$1.50"],
      ["Sri Lanka bank out", "$3.25"],
      ["Thailand bank out", "$2.00"],
      ["Vietnam bank out", "$1.00"]
    ]
  },
  {
    group: "High-risk businesses",
    rows: [
      ["SWIFT in", hr("$35")],
      ["SWIFT out", hr("$35")],
      ["Fedwire in", hr("$35")],
      ["Fedwire out", hr("$35")],
      ["ACH in (USD bank transfer)", hr("$15")],
      ["ACH out (USD bank transfer)", hr("$15")],
      ["SEPA in", hr("5 EUR")],
      ["SEPA out", hr("10 EUR")],
      ["FPS in", hr("5 GBP")],
      ["FPS out", hr("15 GBP")],
      ["BACS in", hr("10 GBP")],
      ["CHAPS in", hr("30 GBP")],
      ["CHAPS out", hr("30 GBP")],
      ["Nigeria domestic in", hr("0.00 USD")],
      ["Nigeria domestic out", hr("0.50 USD + 7.5% VAT")],
      ["AED domestic in", hr("3.00 USD + 0.30%")],
      ["AED domestic out", hr("3.00 USD + 0.30%")]
    ]
  },
  {
    group: "High-risk businesses: Canada (CAD)",
    rows: [
      ["Interac e-Transfer in / out", hr("0.35% + CAD 6.00")],
      ["Interac e-Transfer Request Money (pull)", hr("0.70% + CAD 6.00")],
      ["EFT in / out", hr("0.35% + CAD 15.00"), "Incoming EFT funds are held for 3 business days; a longer hold may apply after risk review."]
    ]
  },
  {
    group: "Other fees",
    rows: [
      ["UETR", "USD 0.00"],
      ["MT103", "USD 30.00"],
      ["Rejection fee", "EUR 2.00 / GBP 2.00", "R-transactions: Reject: payment not accepted for normal execution before settlement. Recall: originator asks to cancel an outbound transfer after settlement. Refund: client returns funds to the payer. Return: outbound transfer diverted after settlement and sent back by the beneficiary."],
      ["Recall fee", "EUR 30.00 / GBP 30.00 / USD 30.00"],
      ["Refund fee: SEPA", "2.00 EUR"],
      ["Refund fee: FPS / BACS", "2.00 GBP"],
      ["Refund fee: CHAPS", "30.00 GBP"],
      ["Return fee (AED)", "$35.00"],
      ["Return fee (EUR / GBP)", "2.00 EUR / 2.00 GBP"],
      ["RFI / banking query (AED)", "$35.00"],
      ["SWIFT investigation", "$150.00"],
      ["Basic investigations", "$100.00"],
      ["Advanced investigations and other back-office support", "$100.00"],
      ["Account investigation", "$60 / hour", "Minimum 1 hour. For extensive research on a transaction; the client is told before research begins if a fee will apply."],
      ["Fraud investigation", "$2,500.00", "In any month with 2 or more reported fraud incidents, an enhanced due diligence fee of $3,000 is charged for that month."],
      ["Periodic corporate review (where required)", "$3,500.00"],
      ["High-risk compliance fee", "Up to 1%", "May apply to transactions involving PEPs, sanctioned individuals or companies, adverse media, or that triggered inquiries from partner banks/FIs."]
    ]
  },
  {
    group: "Other fees: Canada (CAD)",
    rows: [
      ["CAD reject / recall / reversal / chargeback (EFT, Interac)", "CAD 15.00", "Per item."],
      ["CAD item dispute / trace", "CAD 15.00", "Per item."],
      ["Overdrawn CAD balance", "30% APR", "Charged on the overdrawn amount, calculated daily."],
      ["Underlying bank charges (CAD)", "At cost", "Non-transaction fees charged by the settlement bank for the client's CAD activity are passed through without markup."]
    ]
  }
];

const FEES_INTRO = "Issued 20 December 2026. All amounts in USD unless another currency is stated. Enterprise pricing is tailored to your volumes.";
const FEES_FOOTNOTE = "Fees are per transaction unless stated. Network, correspondent and underlying bank charges may be passed through at cost.";

export const BUSINESS = {
  active: "Business",
  PLANS, COMPARE, EVERY_PLAN, FAQS, FOOTNOTE, MAX_SAVING, SIGN_UP_URL, CONTACT_URL,
  FEES, FEES_INTRO, FEES_FOOTNOTE,
  copy: {
    everyTitle: "Everything your business needs to move money",
    faqSub: "Everything you need to know about plans, allowances and fees on Qwid Business Accounts.",
    closingTitle: "Ready to open your business account?",
    closingSub: "Start on Essential from $29 a month, or talk to us about a plan built around your business."
  }
};
