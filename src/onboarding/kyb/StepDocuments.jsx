/* ---------- Step 5: Document Collection ---------- */

import ActionBar from "./ActionBar";
import { ICON_NEXT } from "./icons";

const DOCS = [
  {
    id: "coi",
    name: "Certificate of incorporation",
    types: "PDF, JPG",
    required: true,
    accept: ".pdf,.jpg,.jpeg,.png",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8.8" r="5.1" />
        <path d="M8.7 13.2 7.6 21.2l4.4-2.5 4.4 2.5-1.1-8" />
      </svg>
    )
  },
  {
    id: "moa",
    name: "Memorandum & articles of association",
    types: "PDF",
    required: true,
    accept: ".pdf",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15.4 20.4v-1.7a3.4 3.4 0 0 0-3.4-3.4H6.6a3.4 3.4 0 0 0-3.4 3.4v1.7" />
        <circle cx="9.3" cy="7.7" r="3.5" />
        <path d="M20.8 20.4v-1.7a3.4 3.4 0 0 0-2.6-3.3" />
        <path d="M15.6 4.4a3.5 3.5 0 0 1 0 6.6" />
      </svg>
    )
  },
  {
    id: "poa",
    name: "Proof of business address",
    types: "PDF, JPG",
    required: true,
    accept: ".pdf,.jpg,.jpeg,.png",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 10.4c0 5.2-7 11-7 11s-7-5.8-7-11a7 7 0 0 1 14 0Z" />
        <circle cx="12" cy="10.2" r="2.5" />
      </svg>
    )
  },
  {
    id: "fin",
    name: "Latest financials or bank statements",
    types: "PDF",
    required: false,
    accept: ".pdf",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.4 20.3h17.2" />
        <path d="M7.2 17V11.4" />
        <path d="M12 17V6.4" />
        <path d="M16.8 17V9.2" />
      </svg>
    )
  },
  {
    id: "res",
    name: "Board resolution / authorisation",
    types: "PDF",
    required: false,
    accept: ".pdf",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    )
  }
];

const TICK = (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 10.3 8.2 14 15.5 6.3" />
  </svg>
);
const UPLOAD = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 15.6V4.2" />
    <path d="m7.8 8.4 4.2-4.2 4.2 4.2" />
    <path d="M4.6 15.2v3.2a2 2 0 0 0 2 2h10.8a2 2 0 0 0 2-2v-3.2" />
  </svg>
);
const REUPLOAD = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.4 12a8.4 8.4 0 1 1-2.5-5.9" />
    <path d="M20.4 4.4V10h-5.6" />
  </svg>
);
const TRASH = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.2 6.4h15.6" />
    <path d="M9.6 6.4V5a1.6 1.6 0 0 1 1.6-1.6h1.6A1.6 1.6 0 0 1 14.4 5v1.4" />
    <path d="m6.6 6.4.9 12.4a2 2 0 0 0 2 1.8h5a2 2 0 0 0 2-1.8l.9-12.4" />
  </svg>
);

function Chips({ d }) {
  return (
    <>
      <span className="chip chip--type">{d.types}</span>
      {" "}
      {d.required ? <span className="chip chip--required">Required</span> : <span className="chip chip--optional">Optional</span>}
    </>
  );
}

export default function StepDocuments({ docs, uploading, bars, named, hidden, onUpload, onRemove, onLaunchSdk, onBack, onContinue, onLater }) {
  const doneCount = ["coi", "moa", "poa"].filter((k) => docs[k]).length;

  return (
    <section className="content view" data-view="5" data-step-title="Documents" hidden={hidden}>
      <h1 className="headline">Upload corporate documents</h1>
      <p className="subhead">Provide required verification documents for compliance review.</p>

      {/* Automated SDK Verification Banner Card */}
      <div className="sdk-banner-card">
        <div className="sdk-visual" aria-hidden="true">
          <span className="sdk-visual-doc">
            <span className="sdk-visual-line sdk-visual-line--a"></span>
            {" "}
            <span className="sdk-visual-line sdk-visual-line--b"></span>
            {" "}
            <span className="sdk-visual-line sdk-visual-line--c"></span>
          </span>
          {" "}
          <span className="sdk-visual-corner sdk-visual-corner--tl"></span>
          {" "}
          <span className="sdk-visual-corner sdk-visual-corner--tr"></span>
          {" "}
          <span className="sdk-visual-corner sdk-visual-corner--bl"></span>
          {" "}
          <span className="sdk-visual-corner sdk-visual-corner--br"></span>
          {" "}
          <span className="sdk-visual-scan"></span>
        </div>
        <div className="sdk-banner-body">
          <span className="sdk-badge-pill">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13 2 3 14h9l-1 8 10-12h-9z" />
            </svg>
            {" "}
            Recommended
          </span>
          {" "}
          <span className="sdk-banner-title">Upload everything in one guided session</span>
          {" "}
          <span className="sdk-banner-desc">
            Scan your documents with your camera. We check them in real time, so you don’t have to upload each file.
          </span>
          {" "}
          <span className="sdk-banner-feats">
            <span className="sdk-feat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>Auto capture</span>
            {" "}
            <span className="sdk-feat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>Instant checks</span>
            {" "}
            <span className="sdk-feat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>About 2 min</span>
          </span>
        </div>
        {" "}
        <button type="button" className="btn-sdk-launch" id="btnLaunchSDK" onClick={onLaunchSdk}>
          Start guided upload
          {" "}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14" />
            <path d="m13 6 6 6-6 6" />
          </svg>
        </button>
      </div>

      <div className="sdk-or" aria-hidden="true"><span>or upload files one by one</span></div>

      <div className="form form--compliance">
        <div className="field form-section">
          <span className="field-label">Required documents — <span id="docsCompletedText">{doneCount + " of 3 uploaded"}</span></span>
          {" "}
          <div className="doc-list" id="docList">
            {DOCS.map((d) => {
              const k = d.id;
              const dataState = uploading[k] ? "uploading" : docs[k] ? "done" : "default";
              return (
                <div className="doc" data-doc-id={k} data-state={dataState} key={k}>
                  <span className="doc-icon">
                    {d.icon}
                    {" "}
                    <span className="doc-tick" aria-hidden="true">{TICK}</span>
                  </span>
                  {" "}
                  <span className="doc-body">
                    <span className="doc-name">{d.name}</span>
                    {" "}
                    <span className="doc-meta"><Chips d={d} /></span>
                    {" "}
                    <span className="doc-file">
                      <span className="doc-file-name" id={"name_" + k}>{named[k] ? k.toUpperCase() + "_Verification_2026.pdf" : ""}</span>
                      {" "}
                      <span className="chip chip--type">PDF</span>
                      {" "}
                      {d.required ? <span className="chip chip--required">Required</span> : <span className="chip chip--optional">Optional</span>}
                    </span>
                  </span>
                  {" "}
                  <span className="doc-actions">
                    <button type="button" className="btn-upload" data-upload-id={k} onClick={() => onUpload(k)}>{UPLOAD}Upload</button>
                    {" "}
                    <span className="doc-uploading"><span className="spinner" aria-hidden="true"></span>Uploading…</span>
                    {" "}
                    <span className="doc-done">
                      <button type="button" className="icon-btn" data-act="reupload" data-target={k} title="Re-upload" onClick={() => onUpload(k)}>{REUPLOAD}</button>
                      {" "}
                      <button type="button" className="icon-btn icon-btn--danger" data-act="remove" data-target={k} title="Remove" onClick={() => onRemove(k)}>{TRASH}</button>
                    </span>
                  </span>
                  {" "}
                  <span className="doc-progress"><span className="doc-bar" style={bars[k] ? { width: bars[k] } : undefined}></span></span>
                  {" "}
                  <input type="file" id={"file_" + k} hidden accept={d.accept} />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <ActionBar onBack={onBack} onLater={onLater}>
        <button type="button" className="btn-continue" id="step5ContinueBtn" data-nav="next" disabled={doneCount < 3} onClick={onContinue}>
          Continue
          {" "}
          {ICON_NEXT}
        </button>
      </ActionBar>
    </section>
  );
}
