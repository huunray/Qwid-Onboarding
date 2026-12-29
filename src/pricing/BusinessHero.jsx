import { Arrow } from "./PricingApp";

/* Business pricing hero: a night sky crossed by glossy ribbons (Qwid
   blue and cyan running into violet, pink and orange), with Qwid coins
   floating in front and a few sparkles. The ribbons draw themselves in
   on load, the coins bob and drift a little with the pointer. All of it
   is SVG and CSS: nothing to download. */

/* ---- ribbons: [path, gradient, width] in a 1440 × 900 box ---- */
// kept minimal: one slim ribbon low across the page, two coins, three sparkles
const RIBBONS = [
  ["M -120 760 C 260 610, 560 860, 900 740 S 1300 590, 1560 660", "bp-rg-1", 46]
];

/* ---- coins ----
   k: how much the face is tilted away (1 = facing you), angle: rotation,
   d: how far it drifts with the pointer (depth) */
const COINS = [
  { tone: "v", k: 0.6, angle: -16, d: 18, cls: "bp-coin-1" },
  { tone: "b", k: 0.7, angle: 18, d: 10, cls: "bp-coin-2" }
];

// sparkles: [left %, top %, size px, delay s]
const GLINTS = [
  [12, 18, 16, 0], [86, 24, 14, 1.6], [70, 74, 12, 0.8]
];

// the qwid "q" from the favicon (ring bowl + stem), centred on 0,0
function Mark({ fill, stroke }) {
  return (
    <>
      <circle cx="0" cy="-15.6" r="27.3" fill="none" stroke={stroke} strokeWidth="20.8" />
      <rect x="16.9" y="-53.3" width="20.8" height="106.6" rx="3" fill={fill} />
    </>
  );
}

function Coin({ tone, k, angle, d, cls }) {
  const r = 96, c = 120, ry = r * k;
  const t = 30 * Math.sqrt(1 - k * k) + 5; // edge shows more as the coin tilts
  const face = `url(#bp-face-${tone})`, edge = `url(#bp-edge-${tone})`;
  return (
    <div className={"bp-coin " + cls} style={{ "--d": d }} aria-hidden="true">
      <svg viewBox="0 0 240 240">
        <g transform={`rotate(${angle} ${c} ${c})`}>
          {/* edge: the lower half of the rim, pushed down by the thickness */}
          <path d={`M ${c - r} ${c} L ${c - r} ${c + t} A ${r} ${ry} 0 0 0 ${c + r} ${c + t} L ${c + r} ${c} Z`} fill={edge} />
          <ellipse cx={c} cy={c + t} rx={r} ry={ry} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="1.5" />
          {/* face, bevelled rim */}
          <ellipse cx={c} cy={c} rx={r} ry={ry} fill={face} />
          <ellipse cx={c} cy={c + 1.5} rx={r * 0.85} ry={ry * 0.85} fill="none" stroke="rgba(30,10,80,.22)" strokeWidth="3" />
          <ellipse cx={c} cy={c} rx={r * 0.85} ry={ry * 0.85} fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="2.5" />
          {/* embossed mark: light edge, dark edge, then the mark itself */}
          <g transform={`translate(${c} ${c}) scale(0.9 ${0.9 * k})`}>
            <g transform="translate(-2 -2.5)" opacity=".7"><Mark fill="#fff" stroke="#fff" /></g>
            <g transform="translate(2.5 3)" opacity=".35"><Mark fill="#1d0b55" stroke="#1d0b55" /></g>
            <Mark fill={face} stroke={face} />
          </g>
          {/* specular glint */}
          <ellipse cx={c - r * 0.3} cy={c - ry * 0.45} rx={r * 0.5} ry={ry * 0.28} fill="url(#bp-spec)" />
        </g>
      </svg>
    </div>
  );
}

function Glint({ x, y, s, delay }) {
  return (
    <svg className="bp-glint" viewBox="-12 -12 24 24" aria-hidden="true"
      style={{ left: x + "%", top: y + "%", width: s, height: s, animationDelay: delay + "s" }}>
      <path d="M0 -12 C 1 -1.2 1.2 -1 12 0 C 1.2 1 1 1.2 0 12 C -1 1.2 -1.2 1 -12 0 C -1.2 -1 -1 -1.2 0 -12 Z" fill="#fff" />
    </svg>
  );
}

export default function BusinessHero({ page }) {
  const track = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5) * 2);
    e.currentTarget.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5) * 2);
  };
  const from = Math.min(...page.PLANS.filter((p) => p.annual).map((p) => p.annual));

  return (
    <section className="pp-hero bp-hero" id="top" onPointerMove={track}>
      {/* shared paints for the ribbons and coins */}
      <svg className="bp-defs" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="bp-rg-1" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1440" y2="0">
            <stop offset="0" stopColor="#ff8a5c" stopOpacity="0" />
            <stop offset=".18" stopColor="#ff6aa8" />
            <stop offset=".5" stopColor="#8b5cf6" />
            <stop offset=".82" stopColor="#0092ff" />
            <stop offset="1" stopColor="#4fe0ff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="bp-hl" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1440" y2="0">
            <stop offset=".08" stopColor="#fff" stopOpacity="0" />
            <stop offset=".3" stopColor="#fff" stopOpacity=".45" />
            <stop offset=".75" stopColor="#fff" stopOpacity=".45" />
            <stop offset=".95" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <filter id="bp-soft" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>

          <radialGradient id="bp-face-v" cx=".36" cy=".3" r=".85">
            <stop offset="0" stopColor="#fbf8ff" />
            <stop offset=".45" stopColor="#cdbcff" />
            <stop offset="1" stopColor="#8a72ee" />
          </radialGradient>
          <linearGradient id="bp-edge-v" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#4a2fa8" />
            <stop offset=".35" stopColor="#9c86f5" />
            <stop offset="1" stopColor="#3a2386" />
          </linearGradient>
          <radialGradient id="bp-face-b" cx=".36" cy=".3" r=".85">
            <stop offset="0" stopColor="#f2fbff" />
            <stop offset=".45" stopColor="#9fd8ff" />
            <stop offset="1" stopColor="#3f8af0" />
          </radialGradient>
          <linearGradient id="bp-edge-b" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#1c4fb5" />
            <stop offset=".35" stopColor="#6fb6ff" />
            <stop offset="1" stopColor="#163b8c" />
          </linearGradient>
          <radialGradient id="bp-spec">
            <stop offset="0" stopColor="#fff" stopOpacity=".75" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>

      <div className="bp-sky" aria-hidden="true"><div className="bp-stars" /></div>

      <svg className="bp-ribbons" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {RIBBONS.map(([d, g, w], i) => (
          <g key={g} className={"bp-rib bp-rib-" + (i + 1)}>
            {/* soft glow under the ribbon, the ribbon, a thin highlight, then a light that runs along it */}
            <path className="bp-rib-glow" d={d} pathLength="1" stroke={`url(#${g})`} strokeWidth={w * 2.2} filter="url(#bp-soft)" />
            <path d={d} pathLength="1" stroke={`url(#${g})`} strokeWidth={w} />
            <path d={d} pathLength="1" stroke="url(#bp-hl)" strokeWidth={w * 0.08} transform={`translate(0 ${-w * 0.3})`} />
            <path className="bp-rib-run" d={d} pathLength="1" stroke="#fff" strokeWidth={w * 0.4} />
          </g>
        ))}
      </svg>

      {COINS.map((c) => <Coin key={c.cls} {...c} />)}
      {GLINTS.map(([x, y, s, delay], i) => <Glint key={i} x={x} y={y} s={s} delay={delay} />)}

      <div className="pp-wrap pp-hero-in bp-hero-in">
        <h1>Business accounts that grow with you</h1>
        <p className="pp-hero-sub">
          Named accounts in USD, EUR, GBP and AED, SWIFT in 50+ currencies and payouts across Africa and Asia. Plans from ${from} a month.
        </p>
        <div className="pp-hero-ctas pp-center">
          <a className="pp-btn pp-btn-blue pp-btn-lg" href="#plans">See plans <Arrow /></a>
          <a className="pp-btn pp-btn-ghost pp-btn-lg" href={page.CONTACT_URL}>Talk to sales</a>
        </div>
        <p className="bp-hero-note">Prices as at December 2026, in USD. Business accounts subject to KYB approval.</p>
      </div>
    </section>
  );
}
