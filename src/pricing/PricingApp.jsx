import { createContext, useContext, useEffect, useRef, useState } from "react";
import { SetupFlag, DashboardFlag } from "../shared/flags";
import Earth from "./Earth";
import { MARKETS, EMBEDDED } from "./data";

/* One layout, two pricing pages: Embedded Finance (/pricing) and
   Business Accounts (/business-pricing). Each page passes its plans,
   compare table, FAQs and copy in as `page` (see EMBEDDED in data.js
   and BUSINESS in businessData.js). */
const Page = createContext(EMBEDDED);
const usePage = () => useContext(Page);

const LOGO = "assets/qwid-logo-white.svg";

export const fmt = (n) => "$" + n.toLocaleString("en-US");

/* ---------------- icons ---------------- */
const ICONS = {
  plan: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3 10h18M7 15h4" /></>,
  accounts: <><path d="M3 10 12 4l9 6" /><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18" /></>,
  gift: <><rect x="3" y="9" width="18" height="12" rx="2" /><path d="M12 9v12M3 13h18M12 9s-1.5-5-4.5-5a2.5 2.5 0 0 0 0 5M12 9s1.5-5 4.5-5a2.5 2.5 0 0 1 0 5" /></>,
  shield: <><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3Z" /><path d="m8.8 12.2 2.2 2.2 4.3-4.6" /></>,
  fx: <><path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5" /></>,
  api: <><path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" /></>,
  support: <><path d="M4 13v-1a8 8 0 0 1 16 0v1" /><rect x="3" y="13" width="4" height="6" rx="1.5" /><rect x="17" y="13" width="4" height="6" rx="1.5" /><path d="M19 19c0 1.5-1.5 2.5-4 2.5h-2" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" /></>,
  rails: <><path d="M7 3 5 21M17 3l2 18M6.3 8h11.4M5.8 13h12.4M5.2 18h13.6" /></>,
  radar: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><path d="M12 12 18 6" /><circle cx="12" cy="12" r="1" /></>,
  pin: <><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  team: <><circle cx="9" cy="8.5" r="3.2" /><path d="M3.5 19.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" /><circle cx="16.8" cy="9.5" r="2.5" /><path d="M16 14.6c2.3.1 4 1.6 4.5 4.2" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2" /></>
};
export function Icon({ name, className = "" }) {
  return (
    <svg className={"pp-ico " + className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}
export const Check = ({ className = "pp-check" }) => (
  <svg className={className} viewBox="0 0 20 20" aria-hidden="true">
    <path d="m5 10.5 3.2 3.2L15 6.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const Chevron = ({ className = "" }) => (
  <svg className={"pp-chev " + className} viewBox="0 0 12 12" aria-hidden="true">
    <path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const Arrow = () => (
  <svg className="pp-arrow" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function Flag({ code }) {
  return <span className="pp-flag">{code === "EU" ? <DashboardFlag code="EU" /> : <SetupFlag code={code} />}</span>;
}

/* ---------------- nav ---------------- */
// [label, has a menu, page it opens]; the current page's link is highlighted and goes to the top
const NAV_ITEMS = [
  ["Individual"], ["Business", false, "./business-pricing"], ["Institute", true], ["Pricing", false, "./pricing"],
  ["Services", true], ["Company", true], ["Account", true]
];
function Nav() {
  const { active: current } = usePage();
  const NAV = NAV_ITEMS.map(([label, menu, href]) => [label, menu, label === current, href]);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={"pp-nav" + (scrolled ? " is-scrolled" : "") + (open ? " is-open" : "")}>
      <div className="pp-nav-in">
        <a className="pp-logo" href="#top" aria-label="Qwid home">
          <img src={LOGO} alt="qwid" />
        </a>
        <nav className="pp-links" aria-label="Main">
          {NAV.map(([label, menu, active, href]) => (
            <a key={label} href={active ? "#top" : href || "#"} className={active ? "is-active" : ""} aria-current={active ? "page" : undefined}>
              {label}{menu && <Chevron />}
            </a>
          ))}
        </nav>
        <div className="pp-nav-end">
          <a className="pp-btn pp-btn-blue pp-btn-sm" href={EMBEDDED.SIGN_UP_URL}>Log in</a>
          <span className="pp-lang"><Icon name="globe" /> EN</span>
          <button className="pp-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            <span /><span />
          </button>
        </div>
      </div>
      <div className="pp-drawer">
        {NAV.map(([label, , active, href]) => (
          <a key={label} href={active ? "#top" : href || "#"} className={active ? "is-active" : ""} onClick={() => setOpen(false)}>{label}</a>
        ))}
      </div>
    </header>
  );
}

/* ---------------- hero (Embedded Finance) ---------------- */
function Hero() {
  const { CONTACT_URL } = usePage();
  return (
    <section className="pp-hero" id="top">
      <div className="pp-hero-sky" aria-hidden="true"><div className="pp-stars-hero" /></div>
      <Earth
        mode="halo"
        dotDeg={1.15}
        layout={(w, h) => {
          const r = Math.min(Math.max(w * 0.43, 300), h * 0.8, 720);
          return { cx: w / 2, cy: h * 0.66, r };
        }}
        spin0={-0.35}
        spinSpeed={0.05}
        tilt={0.36}
        className="pp-hero-earth"
      />
      <div className="pp-wrap pp-hero-in">
        <h1>A plan for every platform</h1>
        <p className="pp-hero-sub">
          Simple pricing for accounts, onboarding, payments and FX. Get live fast, and unlock lower rates as your volume grows.
        </p>
        <div className="pp-hero-ctas pp-center">
          <a className="pp-btn pp-btn-blue pp-btn-lg" href="#plans">See plans <Arrow /></a>
          <a className="pp-btn pp-btn-ghost pp-btn-lg" href={CONTACT_URL}>Talk to sales</a>
        </div>
      </div>
      <div className="pp-markets" aria-label="Currencies and markets">
        <div className="pp-markets-track">
          {[0, 1].map((k) => (
            <ul key={k} aria-hidden={k === 1 || undefined}>
              {MARKETS.map(([code, label, detail]) => (
                <li key={code}>
                  <Flag code={code} />
                  <strong>{label}</strong>
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- billing toggle ---------------- */
function BillingToggle({ annual, setAnnual, compact = false }) {
  const { MAX_SAVING } = usePage();
  return (
    <div className={"pp-toggle" + (compact ? " is-compact" : "")} role="radiogroup" aria-label="Billing period">
      <span className={"pp-toggle-thumb" + (annual ? " is-right" : "")} aria-hidden="true" />
      <button role="radio" aria-checked={!annual} className={!annual ? "is-on" : ""} onClick={() => setAnnual(false)}>Monthly</button>
      <button role="radio" aria-checked={annual} className={annual ? "is-on" : ""} onClick={() => setAnnual(true)}>
        Annually {!compact && <em>Save up to {MAX_SAVING}%</em>}
      </button>
    </div>
  );
}

function priceLine(plan, annual) {
  if (!plan.annual) return null;
  return annual
    ? `Billed annually, or ${fmt(plan.monthly)} monthly`
    : `Billed monthly, or ${fmt(plan.annual)}/month billed annually`;
}

/* ---------------- plan cards ---------------- */
function PlanCard({ plan, annual }) {
  const { SIGN_UP_URL, CONTACT_URL } = usePage();
  const ctaHref = (p) => (p.annual ? SIGN_UP_URL : CONTACT_URL);
  const price = plan.annual ? (annual ? plan.annual : plan.monthly) : null;
  return (
    <article className="pp-plan" aria-label={plan.name + " plan"}>
      <h3>{plan.name}</h3>
      <p className="pp-plan-price">
        {price ? <>From <b key={price}>{fmt(price)}</b>/month</> : <b>Custom</b>}
      </p>
      <p className="pp-billed">{priceLine(plan, annual) || plan.customLine}</p>
      <p className="pp-tagline">{plan.tagline}</p>
      <ul className="pp-bullets">
        {plan.bullets.map((b) => <li key={b}><Check />{b}</li>)}
      </ul>
      <a className="pp-btn pp-btn-dark pp-btn-plan" href={ctaHref(plan)}>{plan.cta}</a>
    </article>
  );
}

function Plans({ annual, setAnnual }) {
  const { PLANS } = usePage();
  return (
    <section className="pp-plans" id="plans">
      <div className="pp-wrap">
        <div className="pp-head">
          <h2>Find your perfect fit</h2>
          <BillingToggle annual={annual} setAnnual={setAnnual} />
        </div>
        <div className="pp-plan-grid">
          {PLANS.map((p) => <PlanCard key={p.id} plan={p} annual={annual} />)}
        </div>
      </div>
    </section>
  );
}

/* ---------------- every plan includes ---------------- */
// A hairline grid: the lines glow around the pointer, and the icons
// draw themselves in when the grid scrolls into view.
function EveryPlan() {
  const { EVERY_PLAN, copy } = usePage();
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    el.querySelectorAll(".pp-inc-ico path, .pp-inc-ico circle, .pp-inc-ico rect").forEach((s) => s.setAttribute("pathLength", "1"));
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const track = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", e.clientX - r.left + "px");
    e.currentTarget.style.setProperty("--y", e.clientY - r.top + "px");
  };
  return (
    <section className="pp-every">
      <div className="pp-wrap">
        <div className="pp-head">
          <p className="pp-eyebrow">Included on every plan</p>
          <h2>{copy.everyTitle}</h2>
        </div>
        <div ref={ref} className={"pp-inc" + (seen ? " is-in" : "")} onPointerMove={track}>
          {EVERY_PLAN.map((f, i) => (
            <div className="pp-inc-item" key={f.id} style={{ "--i": i }}>
              <span className="pp-inc-n">{String(i + 1).padStart(2, "0")}</span>
              <Icon name={f.icon} className="pp-inc-ico" />
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- compare plans ---------------- */
function Cell({ v }) {
  if (v === true) return <span className="pp-yes" aria-label="Included"><Check className="pp-check-sm" /></span>;
  if (v === false) return <span className="pp-no" aria-label="Not included">–</span>;
  return <span className="pp-val">{v}</span>;
}

function Compare({ annual, setAnnual }) {
  const { PLANS, COMPARE, FOOTNOTE, SIGN_UP_URL, CONTACT_URL } = usePage();
  const [col, setCol] = useState(1); // plan shown on small screens
  return (
    <section className="pp-compare" id="compare">
      <div className="pp-wrap">
        <div className="pp-head">
          <h2>Compare plans</h2>
          <div className="pp-head-ctas">
            <a className="pp-btn pp-btn-dark" href={SIGN_UP_URL}>Get started</a>
            <a className="pp-btn pp-btn-outline" href={CONTACT_URL}>Talk to sales</a>
          </div>
        </div>

        <div className="pp-cmp" data-col={col}>
          <div className="pp-cmp-picker" role="tablist" aria-label="Plan to compare">
            {PLANS.map((p, i) => (
              <button key={p.id} role="tab" aria-selected={col === i} className={col === i ? "is-on" : ""} onClick={() => setCol(i)}>{p.name}</button>
            ))}
          </div>

          <div className="pp-cmp-head">
            <div className="pp-cmp-corner">
              <span className="pp-cmp-corner-k">Billing</span>
              <BillingToggle annual={annual} setAnnual={setAnnual} compact />
            </div>
            {PLANS.map((p, i) => (
              <div key={p.id} className={"pp-cmp-plan c" + i}>
                <strong>{p.name}</strong>
                <span>{p.annual ? <>From <b key={annual}>{fmt(annual ? p.annual : p.monthly)}</b>/month</> : "Custom"}</span>
              </div>
            ))}
          </div>

          {COMPARE.map((g) => (
            <div key={g.group} className="pp-group">
              <div className="pp-row pp-group-row">
                <h3 className="pp-group-title">{g.group}</h3>
                {PLANS.map((p, i) => <div key={p.id} className={"pp-cell c" + i} aria-hidden="true" />)}
              </div>
              {g.rows.map(([label, vals]) => (
                <div className="pp-row" key={label}>
                  <div className="pp-row-label">{label}</div>
                  {vals.map((v, i) => (
                    <div key={i} className={"pp-cell c" + i}><Cell v={v} /></div>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
        <p className="pp-footnote">{FOOTNOTE}</p>
      </div>
    </section>
  );
}

/* ---------------- FAQ ---------------- */
function Faq() {
  const { FAQS, copy } = usePage();
  const [open, setOpen] = useState(0);
  return (
    <section className="pp-faq">
      <div className="pp-wrap pp-faq-in">
        <div className="pp-head">
          <p className="pp-eyebrow">Frequently Asked Questions</p>
          <h2>Pricing, answered fast</h2>
          <p>{copy.faqSub}</p>
        </div>
        <div className="pp-faq-list">
          {FAQS.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className={"pp-qa" + (isOpen ? " is-open" : "")}>
                <button aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : i)}>
                  {f.q}
                  <span className="pp-plus" aria-hidden="true" />
                </button>
                <div className="pp-answer"><div><p>{f.a}</p></div></div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------- closing CTA + footer ---------------- */
function Closing() {
  const { copy, SIGN_UP_URL, CONTACT_URL } = usePage();
  return (
    <section className="pp-closing">
      <div className="pp-stars" aria-hidden="true" />
      <div className="pp-wrap pp-closing-in">
        <p className="pp-pill-tag"><span className="pp-dot pp-dot-gold" /> Get started today</p>
        <h2>{copy.closingTitle}</h2>
        <p>{copy.closingSub}</p>
        <div className="pp-hero-ctas pp-center">
          <a className="pp-btn pp-btn-white pp-btn-lg" href={SIGN_UP_URL}>Get started <Arrow /></a>
          <a className="pp-btn pp-btn-ghost pp-btn-lg" href={CONTACT_URL}>Talk to sales</a>
        </div>
      </div>
      <div className="pp-horizon">
        <Earth
          mode="real"
          layout={(w) => { const r = Math.max(w * 0.82, 720); return { cx: w / 2, cy: 64 + r, r }; }}
          spin0={-2.88}
          spinSpeed={0.012}
          tilt={1.28}
          sun={[0.1, 0.9, 0.05]}
          glow={46}
        />
      </div>
    </section>
  );
}

const SOCIAL = {
  TikTok: <path d="M14 4v9.5a3.5 3.5 0 1 1-3-3.46M14 4c.4 2.2 1.9 3.6 4 3.8" />,
  Instagram: <><rect x="4" y="4" width="16" height="16" rx="4.5" /><circle cx="12" cy="12" r="3.6" /><circle cx="16.8" cy="7.2" r=".6" fill="currentColor" /></>,
  LinkedIn: <><rect x="4" y="4" width="16" height="16" rx="2.5" /><path d="M8.5 10.5v5M8.5 8v.01M12 15.5v-5M12 12.8c0-1.4 1-2.3 2.1-2.3s1.9.8 1.9 2.2v2.8" /></>,
  X: <path d="m5 5 14 14M19 5 5 19" />
};
const FOOT = [
  ["Products", ["Personal Account", "Business Account", "Virtual Accounts", "Embedded Finance"]],
  ["Company", ["About Us", "FAQs", "Blog", "Careers", "Help center"]],
  ["Policies", ["Terms and conditions", "Privacy Policy", "Cookies policy", "Disclaimer"]],
  ["Contact us", ["support@qwid.io", "Nigeria: +234 706 175 1041", "UK: +44 (800) 1026864", "Canada: +1 (877) 2025103"]]
];
function Footer() {
  return (
    <footer className="pp-footer">
      <div className="pp-wrap">
        <div className="pp-foot-top">
          <img className="pp-foot-logo" src={LOGO} alt="qwid" />
          <div className="pp-social">
            {Object.entries(SOCIAL).map(([k, d]) => (
              <a key={k} href="#" aria-label={k}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
              </a>
            ))}
          </div>
        </div>
        <div className="pp-foot-cols">
          {FOOT.map(([h, items]) => (
            <div key={h}>
              <h4>{h}</h4>
              <ul>
                {items.map((t) => (
                  <li key={t}>
                    <a href={t === "support@qwid.io" ? "mailto:support@qwid.io" : t === "Embedded Finance" ? "https://qwid.io/en-US/institute/embedded-finance" : "#"}>{t}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="pp-legal">
          <p>Qwid, a product of Blinqpay</p>
          <p>Licensed by Financial Transactions and Reports Analysis Centre of Canada (FINTRAC) as an MSB (Money Services Business) in Canada.</p>
          <p>Qwid Canada Inc. is registered with the Central Bank of Canada as a Payment service provider applicant under the Retail Payment Activities Act.</p>
          <p>Incorporation number: 1583123 -7, Regulated by The Financial Conduct Authority of the UK (FCA) as a PSD agent.</p>
          <p className="pp-copy">© Qwid Inc. {new Date().getFullYear()}. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
}

// page: the page's data and copy; hero: replaces the Embedded Finance hero;
// afterCompare: an extra section right after the compare table (the Business fee schedule)
export default function PricingApp({ page = EMBEDDED, hero = null, afterCompare = null }) {
  const [annual, setAnnual] = useState(true);
  return (
    <Page.Provider value={page}>
      <Nav />
      <main>
        {hero || <Hero />}
        <Plans annual={annual} setAnnual={setAnnual} />
        <Compare annual={annual} setAnnual={setAnnual} />
        {afterCompare}
        <EveryPlan />
        <Faq />
        <Closing />
      </main>
      <Footer />
    </Page.Provider>
  );
}
