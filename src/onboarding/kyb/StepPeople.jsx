/* ---------- Step 4: People & Shareholders ---------- */

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import ActionBar from "./ActionBar";
import { checklist, getCountry, holdsShares, roleAsksShareholding } from "./data";
import { ICON_NEXT } from "./icons";

const MET = <polyline points="20 6 9 17 4 12"></polyline>;
const UNMET = <circle cx="12" cy="12" r="10"></circle>;

const ICON_EYE = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>;
const ICON_SEND = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2 11 13" /><path d="m22 2-7 20-4-9-9-4 20-7z" /></svg>;
const ICON_SEND_EMAIL = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4 20-7z" /><path d="M22 2 11 13" /></svg>;
const ICON_COPY = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></svg>;
const ICON_RESEND = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" /><path d="M16 21h5v-5" /></svg>;

const APPROVED_ACTIONS = [
  { action: "view-status", icon: ICON_EYE, label: "View Verification Status" },
  { action: "send-verification", icon: ICON_SEND, label: "Send Verification" },
  { action: "copy-link", icon: ICON_COPY, label: "Copy Verification Link" }
];
const PENDING_ACTIONS = [
  { action: "send-email", icon: ICON_SEND_EMAIL, label: "Send Link to Email" },
  { action: "resend-verification", icon: ICON_RESEND, label: "Resend Verification" },
  { action: "copy-link", icon: ICON_COPY, label: "Copy Verification Link" }
];

function PersonCard({ p, fallbackCode, menuOpen, onToggleMenu, onMenuAction, actions }) {
  const isCorporate = (p.role === "Corporate");
  const isApproved = (p.kyc === "approved");
  const isInProgress = (p.kyc === "in_progress");

  // Status chips (No emojis)
  let statusChip, footerPill;
  if (isApproved) {
    statusChip = <span className="card-chip chip-approved"><span className="chip-dot"></span>Verified</span>;
    footerPill = <span className="status-pill pill-approved">Verified</span>;
  } else if (isInProgress) {
    statusChip = <span className="card-chip chip-progress"><span className="chip-dot"></span>In Progress</span>;
    footerPill = <span className="status-pill pill-progress">In Progress</span>;
  } else {
    statusChip = <span className="card-chip chip-notstarted"><span className="chip-dot"></span>Not Started</span>;
    footerPill = <span className="status-pill pill-notstarted">Not Started</span>;
  }

  const isHolder = !isCorporate && holdsShares(p);
  const canToggleShares = !isCorporate && roleAsksShareholding(p.role);
  const shareChip = isCorporate || isHolder
    ? <span className="card-chip chip-share" id={"chipShare_" + p.id}>{(p.share || 0) + "%"}</span>
    : <span className="card-chip chip-noshare">Not a shareholder</span>;
  const entityChip = isCorporate ? (
    <span className="card-chip chip-entity">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: "12px", height: "12px", display: "inline-block", verticalAlign: "-1px", marginRight: "4px" }}><rect x="4" y="2" width="16" height="20" rx="2" /><line x1="9" y1="22" x2="9" y2="2" /><line x1="8" y1="6" x2="16" y2="6" /><line x1="8" y1="10" x2="16" y2="10" /><line x1="8" y1="14" x2="16" y2="14" /></svg>
      Legal Entity
    </span>
  ) : null;

  const cCode = p.countryCode || fallbackCode;
  const subRoleText = isCorporate
    ? ("Corporate entity · " + getCountry(cCode).name)
    : (p.role + " · " + getCountry(cCode).name);

  const emailField = (
    <div className="card-field">
      <label className="card-field-label">Email for KYC Link</label>
      <input className="input p-email-input" type="email" defaultValue={p.email || ""} placeholder="name@company.com" onChange={(e) => actions.setEmail(p.id, e.target.value.trim())} />
    </div>
  );

  // Row 1: Two wide equal columns (1fr 1fr)
  const row1 = isCorporate ? (
    <div className="card-field-row card-field-row--two-col">
      {emailField}
      <div className="card-field">
        <label className="card-field-label">Reg. Country</label>
        <input className="input p-country-input" type="text" defaultValue={p.country || "Nigeria"} placeholder="Registration Country" onChange={(e) => actions.setField(p.id, "country", e.target.value.trim())} />
      </div>
    </div>
  ) : (
    <div className="card-field-row card-field-row--two-col">
      {emailField}
      {isHolder ? (
        <div className="card-field">
          <label className="card-field-label">
            Share %
            {canToggleShares ? <button type="button" className="card-field-link p-share-remove" onClick={() => actions.removeShares(p)}>Not a shareholder?</button> : null}
          </label>
          <input className="input p-share-input" type="number" min="0" max="100" defaultValue={p.share !== undefined ? p.share : ""} placeholder="0" onChange={(e) => actions.setShare(p.id, Number(e.target.value || 0))} />
        </div>
      ) : (
        <div className="card-field">
          <label className="card-field-label">Shareholding</label>
          <button type="button" className="btn-add-shares p-share-add" onClick={() => actions.addShares(p)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14" /><path d="M5 12h14" /></svg>
            Also a shareholder? Add shares
          </button>
        </div>
      )}
    </div>
  );

  // Row 2: Residential Address (for individuals)
  const row2 = isCorporate ? null : (
    <div className="card-field-row" style={{ marginTop: "14px" }}>
      <div className="card-field" style={{ width: "100%" }}>
        <label className="card-field-label">
          Residential Address <span className="card-field-sublabel">(Google address or via proof of address)</span>
        </label>
        <input className="input p-address-input" type="text" defaultValue={p.address || ""} placeholder="Start typing address..." onChange={(e) => actions.setField(p.id, "address", e.target.value.trim())} />
      </div>
    </div>
  );

  const items = isApproved ? APPROVED_ACTIONS : PENDING_ACTIONS;

  return (
    <div className="person-card-v3" data-person={p.id}>
      <div className="person-header-row">
        <div className="person-info">
          <h3 className="person-name-title">{p.name}</h3>
          <div className="person-sub-role">{subRoleText}</div>
          <div className="person-chips-row">
            {statusChip}
            {shareChip}
            {entityChip}
          </div>
        </div>
        <button type="button" className="card-remove-btn person-remove" title="Remove person" aria-label="Remove person" onClick={() => actions.askRemove(p)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: "16px", height: "16px" }}>
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="person-body-fields">
        {row1}
        {row2}
      </div>
      <div className="card-footer">
        <div className="card-footer-left">{footerPill}</div>
        <div className="card-footer-right">
          {isApproved ? (
            <span className="status-verified-text">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: "13px", height: "13px", display: "inline-block", verticalAlign: "-2px", marginRight: "4px" }}><polyline points="20 6 9 17 4 12" /></svg>
              Identity verified
            </span>
          ) : null}
          <div className="kyc-action-wrap">
            <button
              type="button"
              className={"btn-kyc-action" + (menuOpen ? " is-open" : "")}
              id={"kycBtn_" + p.id}
              aria-expanded={String(menuOpen)}
              onClick={(e) => { e.stopPropagation(); onToggleMenu(p.id); }}
            >
              <span>KYC Actions</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="kyc-chevron-icon">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>
            <div className="kyc-dropdown-menu" id={"kycDrop_" + p.id} hidden={!menuOpen}>
              {items.map((it) => (
                <button
                  type="button"
                  className="kyc-dropdown-item"
                  data-action={it.action}
                  key={it.action}
                  onClick={(e) => { e.stopPropagation(); onMenuAction(p, it.action); }}
                >
                  {it.icon}
                  <span>{it.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StepPeople({ state, hidden, renderGen, shownIds, errors, actions, onBack, onContinue, onLater }) {
  const people = state.people.filter((p) => shownIds.indexOf(p.id) > -1);
  const fallbackCode = state.selectedCountry ? state.selectedCountry.code : "NG";
  const chk = checklist(people);

  // the open "KYC Actions" menu; any re-render of the list closes it
  const [openMenu, setOpenMenu] = useState(null);
  const menuFor = openMenu && openMenu.gen === renderGen ? openMenu.id : null;

  useEffect(() => {
    function onDocClick(e) {
      if (!e.target.closest(".kyc-action-wrap")) setOpenMenu(null);
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  function toggleMenu(id) {
    setOpenMenu(menuFor === id ? null : { id, gen: renderGen });
  }
  function onMenuAction(p, act) {
    setOpenMenu(null);
    actions.kycAction(p, act);
  }

  const cardActions = {
    ...actions,
    // Shareholding on/off for directors & representatives
    addShares(p) {
      flushSync(() => actions.addShares(p));
      const inp = document.querySelector('[data-person="' + p.id + '"] .p-share-input');
      if (inp) { inp.focus(); inp.select(); }
    }
  };

  function group(title, list) {
    if (list.length === 0) return null;
    return (
      <div className="category-group-sec" key={title}>
        <div className="category-header-line">
          <span className="category-title">{title + " (" + list.length + ")"}</span>
          <span className="category-line"></span>
        </div>
        <div className="category-cards-stack">
          {list.map((p) => (
            <PersonCard
              key={p.id + "-" + renderGen}
              p={p}
              fallbackCode={fallbackCode}
              menuOpen={menuFor === p.id}
              onToggleMenu={toggleMenu}
              onMenuAction={onMenuAction}
              actions={cardActions}
            />
          ))}
        </div>
      </div>
    );
  }

  // Group people into categories as shown in screenshots
  const dirs = people.filter((p) => p.role === "Director");
  const shares = people.filter((p) => p.role === "Shareholder" || p.role === "Representative");
  const corps = people.filter((p) => p.role === "Corporate");

  const total = chk.totalNatural;
  const shareTileCls = "own-stat own-stat--share" + (total >= 70 && total <= 100 ? " is-ok" : "") + (total > 100 ? " is-over" : "");

  return (
    <section className="content view" data-view="4" data-step-title="People & Shareholders" hidden={hidden}>
      <h1 className="headline">People and Shareholders</h1>
      <p className="subhead">List everyone who directs the company or holds significant shares.</p>

      {/* Minimal Requirements Checklist Strip */}
      <div className="req-checklist-strip">
        <div className="req-checklist-head">Onboarding Requirements Checklist</div>
        <ul className="req-checklist-items">
          <li className="req-checklist-item" id="reqItemRep" style={{ color: chk.hasRep ? "#12A97B" : "#8492AC" }}>
            <svg className={"req-icon-svg " + (chk.hasRep ? "is-met" : "is-unmet")} id="reqIconRep" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              {chk.hasRep ? MET : UNMET}
            </svg>
            {" "}
            <span id="reqTextRep">At least one Director or Representative must be added</span>
          </li>
          <li className="req-checklist-item" id="reqItemShare" style={{ color: chk.shareValid ? "#12A97B" : "#8492AC" }}>
            <svg className={"req-icon-svg " + (chk.shareValid ? "is-met" : "is-unmet")} id="reqIconShare" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              {chk.shareValid ? MET : UNMET}
            </svg>
            {" "}
            <span id="reqTextShare">{chk.desc}</span>
          </li>
        </ul>
      </div>

      {/* Native QWID own-stats: 3 Boxes (Directors, Shareholders, Corporate Shareholders) */}
      <div className="own-stats">
        <div className="own-stat own-stat--dir">
          <span className="own-stat-top">
            <span className="own-stat-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="4" />
                <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
              </svg>
            </span>
            {" "}
            <span className="own-stat-label">Directors</span>
          </span>
          {" "}
          <span className="own-stat-value" id="dirStatValue">{chk.dirCount}<span className="own-stat-unit">{chk.dirCount === 1 ? "director" : "directors"}</span></span>
          {" "}
          <span className="own-stat-note" id="dirStatNote">{chk.dirCount > 0 ? "Board & managing officers" : "Add at least one director"}</span>
        </div>
        <div className={shareTileCls}>
          <span className="own-stat-top">
            <span className="own-stat-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12A9 9 0 1 1 12 3" />
                <path d="M21 12h-9V3a9 9 0 0 1 9 9z" />
              </svg>
            </span>
            {" "}
            <span className="own-stat-label">Shareholders</span>
          </span>
          {" "}
          <span className="own-stat-value" id="ownTotalVal">{total}<span className="own-stat-unit">% held</span></span>
          {" "}
          <span className="own-stat-meter" aria-hidden="true">
            <span className="own-stat-meter-fill" id="ownTotalMeter" style={{ width: Math.min(100, total) + "%" }}></span>
            {" "}
            <span className="own-stat-meter-mark" title="70% threshold"></span>
          </span>
          {" "}
          <span className="own-stat-note" id="ownTotalNote">
            {total > 100
              ? "Over-allocated by " + (total - 100) + "%"
              : total === 100
                ? "Fully accounted for"
                : (100 - total) + "% held by others"}
          </span>
        </div>
        <div className="own-stat own-stat--corp">
          <span className="own-stat-top">
            <span className="own-stat-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="3" width="16" height="18" rx="2" />
                <path d="M9 7h1" />
                <path d="M14 7h1" />
                <path d="M9 11h1" />
                <path d="M14 11h1" />
                <path d="M10 21v-4h4v4" />
              </svg>
            </span>
            {" "}
            <span className="own-stat-label">Corporate</span>
          </span>
          {" "}
          <span className="own-stat-value" id="corpStatValue">{chk.corpCount}<span className="own-stat-unit">{chk.corpCount === 1 ? "entity" : "entities"}</span></span>
          {" "}
          <span className="own-stat-note" id="corpStatNote">{chk.corpCount > 0 ? "Holding & parent entities" : "None declared"}</span>
        </div>
      </div>

      {/* People & Shareholders Cards Container (Clean unified card list) */}
      <div className="people" id="peopleHost">
        {people.length === 0 ? (
          <div style={{ padding: "30px", textAlign: "center", color: "#8492AC", fontSize: "13.5px", background: "#fff", borderRadius: "12px", border: "1.5px dashed #CBD7E8" }}>
            No beneficiaries added yet. Click "Add Beneficiary" below to add one.
          </div>
        ) : (
          <>
            {group("DIRECTORS", dirs)}
            {group("SHAREHOLDERS", shares)}
            {group("CORPORATE SHAREHOLDERS", corps)}
          </>
        )}
      </div>
      {" "}
      {/* Bottom Add Beneficiary Button: full-width dashed container with centered text and icon */}
      <button type="button" className="btn-add-beneficiary" id="btnOpenAddBeneficiary" onClick={() => actions.openAddBeneficiary("Director")}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        {" "}
        <span>Add Beneficiary</span>
      </button>
      {" "}
      {/* Requirements Error Notice Banner (Appears if Continue clicked with unmet rules) */}
      <div className="step4-error-notice" id="step4ErrorNotice" hidden={!errors}>
        <div className="step4-error-head">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {" "}
          <span>Requirements not satisfied</span>
        </div>
        <ul className="step4-error-list" id="step4ErrorList">
          {(errors || []).map((msg, i) => (
            <li className="step4-error-item" key={i}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="error-bullet-icon"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
              <span>{msg}</span>
            </li>
          ))}
        </ul>
        <div className="step4-error-actions">
          <button type="button" className="btn-error-action" id="btnAutoFixShares" onClick={actions.autoBalance}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            {" "}
            Auto-balance shares to meet rule
          </button>
          {" "}
          <button type="button" className="btn-error-action" id="btnQuickAddShareholder" onClick={() => actions.openAddBeneficiary("Shareholder")}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14m-7-7h14" />
            </svg>
            {" "}
            Add Shareholder
          </button>
        </div>
      </div>

      <ActionBar onBack={onBack} onLater={onLater}>
        <button type="button" className="btn-continue" id="step4ContinueBtn" onClick={onContinue}>
          Continue
          {" "}
          {ICON_NEXT}
        </button>
      </ActionBar>
    </section>
  );
}
