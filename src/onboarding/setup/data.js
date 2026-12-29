/* Reference data for Account setup */

export const COUNTRIES = [
  { code: "GB", name: "United Kingdom", dial: "+44" },
  { code: "NG", name: "Nigeria", dial: "+234" },
  { code: "US", name: "United States", dial: "+1" },
  { code: "GH", name: "Ghana", dial: "+233" },
  { code: "KE", name: "Kenya", dial: "+254" },
  { code: "ZA", name: "South Africa", dial: "+27" },
  { code: "AE", name: "United Arab Emirates", dial: "+971" },
  { code: "SG", name: "Singapore", dial: "+65" },
  { code: "FR", name: "France", dial: "+33" },
  { code: "DE", name: "Germany", dial: "+49" },
  { code: "CA", name: "Canada", dial: "+1" },
  { code: "IE", name: "Ireland", dial: "+353" },
  { code: "NL", name: "Netherlands", dial: "+31" },
  { code: "ES", name: "Spain", dial: "+34" },
  { code: "IT", name: "Italy", dial: "+39" },
  { code: "IN", name: "India", dial: "+91" },
  { code: "EG", name: "Egypt", dial: "+20" },
  { code: "RW", name: "Rwanda", dial: "+250" },
  { code: "UG", name: "Uganda", dial: "+256" },
  { code: "TZ", name: "Tanzania", dial: "+255" },
  { code: "CI", name: "Côte d’Ivoire", dial: "+225" },
  { code: "SN", name: "Senegal", dial: "+221" },
  { code: "MA", name: "Morocco", dial: "+212" },
  { code: "SA", name: "Saudi Arabia", dial: "+966" },
  { code: "QA", name: "Qatar", dial: "+974" },
  { code: "HK", name: "Hong Kong", dial: "+852" },
  { code: "AU", name: "Australia", dial: "+61" },
  { code: "BR", name: "Brazil", dial: "+55" }
];

// a few real-looking addresses per country for the suggestion list
export const ADDRESSES = {
  GB: [["14 Bishopsgate", "London", "EC2N 4AG"], ["1 Canada Square", "London", "E14 5AB"], ["30 St Mary Axe", "London", "EC3A 8BF"], ["100 Liverpool Street", "London", "EC2M 2AT"], ["1 Spinningfields", "Manchester", "M3 3JE"]],
  NG: [["22 Adeola Odeku Street, Victoria Island", "Lagos", "101241"], ["Plot 1261 Bishop Aboyade Cole Street", "Lagos", "106104"], ["35 Aminu Kano Crescent, Wuse II", "Abuja", "904101"], ["12 Admiralty Way, Lekki Phase 1", "Lagos", "105102"]],
  US: [["350 Fifth Avenue", "New York, NY", "10118"], ["1 World Trade Center", "New York, NY", "10007"], ["101 California Street", "San Francisco, CA", "94111"], ["233 South Wacker Drive", "Chicago, IL", "60606"]],
  KE: [["Delta Towers, Chiromo Road, Westlands", "Nairobi", "00100"], ["The Mirage, Waiyaki Way", "Nairobi", "00800"], ["UAP Old Mutual Tower, Upper Hill", "Nairobi", "00100"]],
  GH: [["World Trade Center, Independence Avenue", "Accra", "GA-110"], ["One Airport Square, Airport City", "Accra", "GA-020"]],
  ZA: [["1 Sandton Drive, Sandhurst", "Johannesburg", "2196"], ["The Towers, 2 Heerengracht", "Cape Town", "8001"]],
  AE: [["Emirates Towers, Sheikh Zayed Road", "Dubai", "00000"], ["Gate Village 3, DIFC", "Dubai", "00000"]],
  SG: [["8 Marina View, Asia Square Tower 1", "Singapore", "018960"], ["1 Raffles Place", "Singapore", "048616"]],
  FR: [["35 Avenue des Champs-Élysées", "Paris", "75008"], ["1 Place de la Défense", "Paris", "92800"]],
  DE: [["Neue Mainzer Straße 52", "Frankfurt", "60311"], ["Friedrichstraße 76", "Berlin", "10117"]]
};

export const QUESTIONS = [
  "What was the name of your first school?",
  "In what city were you born?",
  "What was the name of your first pet?",
  "What is your mother’s maiden name?",
  "What was the make of your first car?",
  "What was the name of your childhood best friend?",
  "What street did you grow up on?",
  "What was your first job?"
];

export const STEP_TITLES = { info: "Business information", email: "Email verification", phone: "Phone verification", security: "Security PIN" };
export const STEP_ORDER = ["info", "email", "phone", "security"];
export const STEP_OF = { info: "info", email: "email", phone: "phone", security: "security", pin: "security", questions: "security" };

export const CHANNELS = {
  sms: { name: "SMS", via: "by SMS" },
  whatsapp: { name: "WhatsApp", via: "on WhatsApp" },
  telegram: { name: "Telegram", via: "on Telegram" }
};

// simulated for now: addresses we treat as already registered
export const TAKEN_EMAILS = ["finance@company.com", "admin@northbridgepayments.com", "payments@acme.com", "ops@acme.com"];
export const TAKEN_LOCAL = ["admin", "info", "hello", "contact", "support", "test"];

export function countryBy(code) {
  for (let i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i].code === code) return COUNTRIES[i];
  return null;
}
