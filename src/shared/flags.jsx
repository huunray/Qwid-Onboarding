/* ============================================================
   Vector flags (60×40). The onboarding, account setup and
   dashboard each draw their own set, kept exactly as designed.
   A flag can appear several times on one page, so every copy
   gets its own clipPath id.
   ============================================================ */

import { useId } from "react";

function useUid() {
  return useId().replace(/[^a-zA-Z0-9]/g, "");
}

const UK = (
  <>
    <rect width="60" height="40" fill="#012169" />
    <path d="M0 0 L60 40 M60 0 L0 40" stroke="#fff" strokeWidth="8" />
    <path d="M0 0 L60 40 M60 0 L0 40" stroke="#C8102E" strokeWidth="4" />
    <path d="M30 0 v40 M0 20 h60" stroke="#fff" strokeWidth="12" />
    <path d="M30 0 v40 M0 20 h60" stroke="#C8102E" strokeWidth="7" />
  </>
);

const US = (
  <>
    <rect width="60" height="40" fill="#B22234" />
    <rect y="3.08" width="60" height="3.08" fill="#fff" />
    <rect y="9.24" width="60" height="3.08" fill="#fff" />
    <rect y="15.4" width="60" height="3.08" fill="#fff" />
    <rect y="21.56" width="60" height="3.08" fill="#fff" />
    <rect y="27.72" width="60" height="3.08" fill="#fff" />
    <rect y="33.88" width="60" height="3.08" fill="#fff" />
    <rect width="25" height="21.54" fill="#3C3B6E" />
    <circle cx="5" cy="4" r="1" fill="#fff" />
    <circle cx="12" cy="4" r="1" fill="#fff" />
    <circle cx="19" cy="4" r="1" fill="#fff" />
    <circle cx="8.5" cy="10" r="1" fill="#fff" />
    <circle cx="15.5" cy="10" r="1" fill="#fff" />
    <circle cx="5" cy="16" r="1" fill="#fff" />
    <circle cx="12" cy="16" r="1" fill="#fff" />
    <circle cx="19" cy="16" r="1" fill="#fff" />
  </>
);

/* ---------- Onboarding (business country of operation) ---------- */
const KYB_FLAGS = {
  GB: UK,
  US: US,
  NG: (
    <>
      <rect width="20" height="40" fill="#008751" />
      <rect x="20" width="20" height="40" fill="#FFFFFF" />
      <rect x="40" width="20" height="40" fill="#008751" />
    </>
  ),
  GH: (
    <>
      <rect width="60" height="13.33" fill="#D40028" />
      <rect y="13.33" width="60" height="13.34" fill="#FFDA00" />
      <rect y="26.67" width="60" height="13.33" fill="#006B3F" />
      <polygon points="30,15 32.5,21.5 39,21.5 34,25.5 36,32 30,28 24,32 26,25.5 21,21.5 27.5,21.5" fill="#000" />
    </>
  ),
  KE: (
    <>
      <rect width="60" height="12" fill="#000000" />
      <rect y="12" width="60" height="2" fill="#FFFFFF" />
      <rect y="14" width="60" height="12" fill="#922529" />
      <rect y="26" width="60" height="2" fill="#FFFFFF" />
      <rect y="28" width="60" height="12" fill="#006600" />
      <ellipse cx="30" cy="20" rx="5" ry="9" fill="#922529" stroke="#fff" strokeWidth="1" />
      <circle cx="30" cy="20" r="2.5" fill="#000" />
    </>
  ),
  ZA: (
    <>
      <rect width="60" height="20" fill="#DE3831" />
      <rect y="20" width="60" height="20" fill="#002395" />
      <polygon points="0,0 26,20 0,40" fill="#000" />
      <polygon points="0,0 30,20 0,40" fill="none" stroke="#FFB612" strokeWidth="4" />
      <path d="M0,0 L26,20 L60,20 M26,20 L0,40" fill="none" stroke="#fff" strokeWidth="8" />
      <path d="M0,0 L26,20 L60,20 M26,20 L0,40" fill="none" stroke="#007A4D" strokeWidth="5" />
    </>
  ),
  FR: (
    <>
      <rect width="20" height="40" fill="#002654" />
      <rect x="20" width="20" height="40" fill="#FFFFFF" />
      <rect x="40" width="20" height="40" fill="#ED2939" />
    </>
  ),
  DE: (
    <>
      <rect width="60" height="13.33" fill="#000000" />
      <rect y="13.33" width="60" height="13.34" fill="#DD0000" />
      <rect y="26.67" width="60" height="13.33" fill="#FFCE00" />
    </>
  ),
  SG: (
    <>
      <rect width="60" height="20" fill="#ED2939" />
      <rect y="20" width="60" height="20" fill="#FFFFFF" />
      <circle cx="15" cy="10" r="5" fill="#fff" />
      <circle cx="16.5" cy="10" r="4.5" fill="#ED2939" />
    </>
  ),
  AE: (
    <>
      <rect width="60" height="13.33" fill="#00732F" />
      <rect y="13.33" width="60" height="13.34" fill="#FFFFFF" />
      <rect y="26.67" width="60" height="13.33" fill="#000000" />
      <rect width="16" height="40" fill="#FF0000" />
    </>
  )
};

export function KybFlag({ code }) {
  const uid = useUid();
  const body = KYB_FLAGS[code];
  if (!body) return null;
  const id = "f-" + code.toLowerCase() + "-" + uid;
  return (
    <svg className="flag-svg" viewBox="0 0 60 40">
      <clipPath id={id}><rect width="60" height="40" rx="4" /></clipPath>
      <g clipPath={"url(#" + id + ")"}>{body}</g>
    </svg>
  );
}

/* ---------- Account setup (country of incorporation, dialling codes) ---------- */
const STAR = "30,14.5 31.3,18.2 35.2,18.3 32.1,20.7 33.2,24.5 30,22.3 26.8,24.5 27.9,20.7 24.8,18.3 28.7,18.2";
function vbars(a, b, c) {
  return (
    <>
      <rect width="20" height="40" fill={a} />
      <rect x="20" width="20" height="40" fill={b} />
      <rect x="40" width="20" height="40" fill={c} />
    </>
  );
}
function hbars(a, b, c) {
  return (
    <>
      <rect width="60" height="13.34" fill={a} />
      <rect y="13.33" width="60" height="13.34" fill={b} />
      <rect y="26.66" width="60" height="13.34" fill={c} />
    </>
  );
}
const QA_EDGE = (() => {
  const pts = ["0,0", "15,0"];
  for (let i = 1; i <= 18; i++) pts.push((i % 2 ? 22 : 15) + "," + (i * 40 / 18).toFixed(2));
  pts.push("0,40");
  return pts.join(" ");
})();

const SETUP_FLAGS = {
  GB: UK,
  US: US,
  NG: vbars("#008751", "#FFFFFF", "#008751"),
  GH: <>{hbars("#D40028", "#FFDA00", "#006B3F")}<polygon points={STAR} fill="#000" /></>,
  KE: (
    <>
      <rect width="60" height="12" fill="#000" />
      <rect y="12" width="60" height="2" fill="#fff" />
      <rect y="14" width="60" height="12" fill="#922529" />
      <rect y="26" width="60" height="2" fill="#fff" />
      <rect y="28" width="60" height="12" fill="#006600" />
      <ellipse cx="30" cy="20" rx="5" ry="9" fill="#922529" stroke="#fff" strokeWidth="1" />
      <circle cx="30" cy="20" r="2.5" fill="#000" />
    </>
  ),
  ZA: KYB_FLAGS.ZA,
  AE: <>{hbars("#00732F", "#FFFFFF", "#000000")}<rect width="16" height="40" fill="#FF0000" /></>,
  SG: (
    <>
      <rect width="60" height="20" fill="#ED2939" />
      <rect y="20" width="60" height="20" fill="#fff" />
      <circle cx="15" cy="10" r="5" fill="#fff" />
      <circle cx="16.5" cy="10" r="4.5" fill="#ED2939" />
    </>
  ),
  FR: vbars("#002654", "#FFFFFF", "#ED2939"),
  DE: hbars("#000000", "#DD0000", "#FFCE00"),
  CA: (
    <>
      <rect width="60" height="40" fill="#fff" />
      <rect width="15" height="40" fill="#D80621" />
      <rect x="45" width="15" height="40" fill="#D80621" />
      <path d="M30 8l2.2 4.2 2.6-1.2-.9 6.2 3.6-3.4 1 2.2 3.2-.8-1.5 4.6 1.8 1-5.8 4.4.9 2.8-5.6-1V33h-3v-4.8l-5.6 1 .9-2.8-5.8-4.4 1.8-1-1.5-4.6 3.2.8 1-2.2 3.6 3.4-.9-6.2 2.6 1.2z" fill="#D80621" />
    </>
  ),
  IE: vbars("#169B62", "#FFFFFF", "#FF883E"),
  NL: hbars("#AE1C28", "#FFFFFF", "#21468B"),
  ES: (
    <>
      <rect width="60" height="40" fill="#AA151B" />
      <rect y="10" width="60" height="20" fill="#F1BF00" />
    </>
  ),
  IT: vbars("#009246", "#FFFFFF", "#CE2B37"),
  IN: (
    <>
      {hbars("#FF9933", "#FFFFFF", "#138808")}
      <circle cx="30" cy="20" r="4.6" fill="none" stroke="#000080" strokeWidth="1.4" />
      <circle cx="30" cy="20" r="1" fill="#000080" />
    </>
  ),
  EG: <>{hbars("#CE1126", "#FFFFFF", "#000000")}<circle cx="30" cy="20" r="3" fill="#C09300" /></>,
  RW: (
    <>
      <rect width="60" height="20" fill="#00A1DE" />
      <rect y="20" width="60" height="10" fill="#FAD201" />
      <rect y="30" width="60" height="10" fill="#20603D" />
      <circle cx="48" cy="9" r="4" fill="#FAD201" />
    </>
  ),
  UG: (
    <>
      <rect width="60" height="6.67" fill="#000" />
      <rect y="6.67" width="60" height="6.67" fill="#FCDC04" />
      <rect y="13.33" width="60" height="6.67" fill="#D90000" />
      <rect y="20" width="60" height="6.67" fill="#000" />
      <rect y="26.67" width="60" height="6.67" fill="#FCDC04" />
      <rect y="33.33" width="60" height="6.67" fill="#D90000" />
      <circle cx="30" cy="20" r="7" fill="#fff" />
      <circle cx="30" cy="20" r="3" fill="#9CA69C" />
    </>
  ),
  TZ: (
    <>
      <rect width="60" height="40" fill="#1EB53A" />
      <polygon points="60,0 60,40 0,40" fill="#00A3DD" />
      <path d="M0 40 L60 0" stroke="#FCD116" strokeWidth="14" />
      <path d="M0 40 L60 0" stroke="#000" strokeWidth="9" />
    </>
  ),
  CI: vbars("#F77F00", "#FFFFFF", "#009E60"),
  SN: <>{vbars("#00853F", "#FDEF42", "#E31B23")}<polygon points={STAR} fill="#00853F" /></>,
  MA: (
    <>
      <rect width="60" height="40" fill="#C1272D" />
      <polygon points={STAR} fill="none" stroke="#006233" strokeWidth="1.3" />
    </>
  ),
  SA: (
    <>
      <rect width="60" height="40" fill="#006C35" />
      <rect x="15" y="12" width="30" height="7" rx="2.5" fill="#fff" />
      <rect x="17" y="25" width="26" height="2" rx="1" fill="#fff" />
    </>
  ),
  QA: (
    <>
      <rect width="60" height="40" fill="#8A1538" />
      <polygon points={QA_EDGE} fill="#fff" />
    </>
  ),
  HK: (
    <>
      <rect width="60" height="40" fill="#DE2910" />
      <circle cx="30" cy="20" r="7.5" fill="#fff" />
      <circle cx="30" cy="20" r="2.4" fill="#DE2910" />
    </>
  ),
  AU: (
    <>
      <rect width="60" height="40" fill="#012169" />
      <svg width="30" height="20" viewBox="0 0 60 40">{UK}</svg>
      <polygon points="15,26 16.2,29.4 19.8,29.5 16.9,31.7 18,35.1 15,33 12,35.1 13.1,31.7 10.2,29.5 13.8,29.4" fill="#fff" />
      <circle cx="45" cy="8" r="1.6" fill="#fff" />
      <circle cx="51" cy="18" r="1.6" fill="#fff" />
      <circle cx="39" cy="20" r="1.6" fill="#fff" />
      <circle cx="45" cy="33" r="1.6" fill="#fff" />
    </>
  ),
  BR: (
    <>
      <rect width="60" height="40" fill="#009C3B" />
      <polygon points="30,5 55,20 30,35 5,20" fill="#FFDF00" />
      <circle cx="30" cy="20" r="8" fill="#002776" />
    </>
  )
};

export function SetupFlag({ code }) {
  const uid = useUid();
  const body = SETUP_FLAGS[code];
  if (!body) return null;
  const id = "acs-flag-" + uid;
  return (
    <svg className="flag-svg" viewBox="0 0 60 40" aria-hidden="true">
      <clipPath id={id}><rect width="60" height="40" rx="4" /></clipPath>
      <g clipPath={"url(#" + id + ")"}>{body}</g>
    </svg>
  );
}

/* ---------- Dashboard (currency accounts, converter) ---------- */
const EU_STARS = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  return <circle key={i} cx={(20 + Math.cos(a) * 10).toFixed(2)} cy={(20 + Math.sin(a) * 10).toFixed(2)} r="1.6" fill="#FFCC00" />;
});

export function DashboardFlag({ code }) {
  if (code === "EU") {
    return <svg viewBox="0 0 40 40"><rect width="40" height="40" fill="#003399" />{EU_STARS}</svg>;
  }
  if (code === "NG") {
    return (
      <svg viewBox="0 0 60 40" preserveAspectRatio="xMidYMid slice">
        <rect width="20" height="40" fill="#008751" />
        <rect x="20" width="20" height="40" fill="#fff" />
        <rect x="40" width="20" height="40" fill="#008751" />
      </svg>
    );
  }
  const body = code === "US" ? US : code === "GB" ? UK : null;
  if (!body) return null;
  return <svg viewBox="0 0 60 40" preserveAspectRatio="xMidYMid slice">{body}</svg>;
}
