/* ---------- Supported Countries & Provider Routing Matrix ---------- */
export const COUNTRIES = [
  {
    code: "GB",
    name: "United Kingdom",
    providers: ["Sumsub"],
    identityProvider: "Sumsub",
    regReq: true,
    badge: "SUMSUB",
    desc: "Business registry: Sumsub • Identity rail: Sumsub",
    docTypes: ["Passport", "Driving Licence", "Biometric Residence Permit (BRP)"]
  },
  {
    code: "US",
    name: "United States",
    providers: ["Sumsub"],
    identityProvider: "Sumsub",
    regReq: false,
    badge: "SUMSUB",
    desc: "No reg. number required • Search by EIN or Name",
    docTypes: ["Driver's Licence", "State ID", "US Passport", "SSN Card"]
  },
  {
    code: "NG",
    name: "Nigeria",
    providers: ["Dojah", "Sumsub"],
    identityProvider: "Dojah",
    regReq: true,
    badge: "DOJAH",
    desc: "Business registry: Dojah (Sumsub backup) • Identity: Dojah",
    docTypes: ["NIN (National Identity Number)", "BVN (Bank Verification Number)", "Driver's Licence", "International Passport"]
  },
  {
    code: "GH",
    name: "Ghana",
    providers: ["Dojah", "Didit"],
    identityProvider: "Dojah",
    regReq: true,
    badge: "DOJAH",
    desc: "Business registry: Dojah • Identity rail: Dojah",
    docTypes: ["Ghana Card", "Voter ID", "SSNIT Card", "Passport"]
  },
  {
    code: "KE",
    name: "Kenya",
    providers: ["Dojah"],
    identityProvider: "Dojah",
    regReq: true,
    badge: "DOJAH",
    desc: "Business registry: Dojah • Identity rail: Dojah",
    docTypes: ["National ID Card", "Passport", "Driving Licence"]
  },
  {
    code: "ZA",
    name: "South Africa",
    providers: ["Sumsub"],
    identityProvider: "Sumsub",
    regReq: true,
    badge: "SUMSUB",
    desc: "Business registry: Sumsub • Identity rail: Sumsub",
    docTypes: ["South African Smart ID Card", "Passport", "Driver's Licence"]
  },
  {
    code: "FR",
    name: "France",
    providers: ["Didit", "Sumsub"],
    identityProvider: "Didit",
    regReq: true,
    badge: "DIDIT",
    desc: "Business registry: Didit • Identity rail: Didit",
    docTypes: ["Carte Nationale d'Identité", "Passeport", "Titre de Séjour"]
  },
  {
    code: "DE",
    name: "Germany",
    providers: ["Didit"],
    identityProvider: "Didit",
    regReq: true,
    badge: "DIDIT",
    desc: "Business registry: Didit • Identity rail: Didit",
    docTypes: ["Personalausweis (National ID)", "Reisepass (Passport)", "Aufenthaltstitel"]
  },
  {
    code: "SG",
    name: "Singapore",
    providers: ["Sumsub"],
    identityProvider: "Sumsub",
    regReq: true,
    badge: "SUMSUB",
    desc: "Business registry: Sumsub • Identity rail: Sumsub",
    docTypes: ["NRIC (Pink/Blue)", "Singapore Passport", "Employment Pass / FIN Card"]
  },
  {
    code: "AE",
    name: "United Arab Emirates",
    providers: ["Sumsub", "Didit"],
    identityProvider: "Sumsub",
    regReq: true,
    badge: "SUMSUB",
    desc: "Business registry: Sumsub • Identity rail: Sumsub",
    docTypes: ["Emirates ID Card", "Passport", "UAE Residence Visa"]
  }
];

export function getCountry(code) {
  for (let i = 0; i < COUNTRIES.length; i++) {
    if (COUNTRIES[i].code === code) return COUNTRIES[i];
  }
  return COUNTRIES[0];
}

export const STEPS = [
  { n: 1, title: "Country", sub: "Operation & routing" },
  { n: 2, title: "Business Lookup", sub: "Registry or manual" },
  { n: 3, title: "Business Profile", sub: "Review & confirm" },
  { n: 4, title: "People & Shareholders", sub: "Directors & UBOs" },
  { n: 5, title: "Documents", sub: "Corporate records" },
  { n: 6, title: "Compliance", sub: "PEP, sanctions & submit" }
];

export function stepTitle(n) {
  const s = STEPS[n - 1];
  return s ? s.title : "Step " + n;
}

export const STORE_KEY = "qwid_kyb_app_v4";
export const SETUP_KEY = "qwid_setup_v1";

export const DEFAULT_BUSINESS = {
  source: "registry",
  legalName: "Northbridge Payments Ltd",
  regNumber: "08291048",
  bizType: "Private Limited Company",
  incorpDate: "14 Oct 2018",
  sector: "Financial Technology & Payments",
  address: "14 Bishopsgate, London, EC2N 4AG, United Kingdom",
  tradingName: "Northbridge",
  website: "https://northbridgepayments.com"
};

export function initialState() {
  return {
    step: 1,
    furthest: 1,
    selectedCountry: COUNTRIES[0],
    business: { ...DEFAULT_BUSINESS },
    people: [],
    docs: { coi: false, moa: false, poa: false, fin: false, res: false },
    compliance: { pep: "no", sanctions: "no", sof: "Revenue", volume: "$10K-$100K" }
  };
}

/* Default Seed Shareholders (matching exact user mockups) */
export function defaultPeople(code) {
  const c = code || "NG";
  return [
    {
      id: "p1",
      name: "Adebayo Okafor",
      role: "Director",
      isShareholder: true,
      share: 40,
      email: "adebayo@meridian.ng",
      address: "22 Victoria Island, Lagos, Nigeria",
      country: (c === "NG" ? "Nigeria" : "United Kingdom"),
      countryCode: c,
      kyc: "approved"
    },
    {
      id: "p2",
      name: "Sarah Okonkwo",
      role: "Shareholder",
      share: 35,
      email: "sarah@meridian.ng",
      address: "",
      country: (c === "NG" ? "Nigeria" : "United Kingdom"),
      countryCode: c,
      kyc: "in_progress"
    },
    {
      id: "p3",
      name: "Tech Ventures Holdings",
      role: "Corporate",
      share: 25,
      email: "info@techventures.ng",
      address: "",
      country: (c === "NG" ? "Nigeria" : "United Kingdom"),
      countryCode: c,
      kyc: "not_started"
    }
  ];
}

/* ---------- People helpers ---------- */
export function getInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/* older saved records have no isShareholder flag — infer it from the data */
export function holdsShares(p) {
  if (p.role === "Corporate") return false;
  if (p.role === "Shareholder") return true;
  if (typeof p.isShareholder === "boolean") return p.isShareholder;
  return Number(p.share || 0) > 0;
}

/* Directors and representatives don't always hold shares — ask, and only
   show the percentage field when they do. Shareholders always hold shares. */
export function roleAsksShareholding(role) {
  return role === "Director" || role === "Representative";
}

export const SHARE_RULE = "Share % rule: Sole natural person must hold 50%–60%, or multiple holders combined ≥ 70%";

/* Ownership checklist, recomputed from the people list */
export function checklist(people) {
  const naturalHolders = people.filter((p) => p.role !== "Corporate" && Number(p.share || 0) > 0);
  const hasRep = people.some((p) => p.role === "Representative" || p.role === "Director");
  const dirCount = people.filter((p) => p.role === "Director").length;
  const corpCount = people.filter((p) => p.role === "Corporate").length;
  const totalNatural = naturalHolders.reduce((sum, p) => sum + Number(p.share || 0), 0);

  let shareValid = false;
  let shareDesc = "";
  if (naturalHolders.length === 1) {
    const s = Number(naturalHolders[0].share || 0);
    shareValid = (s >= 50 && s <= 60) || (s === 100);
    shareDesc = (s === 100)
      ? "Sole owner has 100% (Rule satisfied)"
      : "Single shareholder: Sole holder has " + s + "% (Rule: must be between 50% and 60% or 100%)";
  } else if (naturalHolders.length >= 2) {
    shareValid = (totalNatural >= 70);
    shareDesc = "Multiple shareholders: Combined total is " + totalNatural + "% (Rule: must be ≥ 70%)";
  } else {
    shareValid = false;
    shareDesc = SHARE_RULE;
  }

  return { hasRep, shareValid, desc: shareDesc, totalNatural, count: naturalHolders.length, dirCount, corpCount };
}
