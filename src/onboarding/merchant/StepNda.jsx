/* ---------- Step 3: Sign NDA ---------- */

import { useMemo } from "react";
import { fmtDate } from "./data";
import { Chip, DropZone, I, fileMeta } from "./parts";
import { FileView } from "./Viewer";

export default function StepNda({ state, status, busy, getBlob, onOpen, onSave, onFiles, onReject, onView }) {
  const file = state.nda;
  const blob = useMemo(() => (file ? getBlob() : null), [file]);

  if (file && busy == null) {
    return (
      <div className="mc-signed">
        <button type="button" className="mc-page" onClick={onView} aria-label="View the signed NDA">
          <FileView blob={blob} width={250} firstOnly />
          <span className="mc-page-hint">{I.eye}View</span>
        </button>
        <div className="mc-signed-body">
          <Chip tone="approved">Signed</Chip>
          <h2>Mutual NDA</h2>
          <p>{fileMeta(file)}</p>
          <p>{"Uploaded " + fmtDate(file.at)}</p>
          <button type="button" className="btn-secondary" onClick={onView}>{I.eye}View signed NDA</button>
          {status === "review" ? (
            <DropZone compact title="Replace the signed copy" sub="PDF, JPG or PNG" onFiles={onFiles} onReject={onReject} />
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <ol className="mc-two">
      <li>
        <h2 className="mc-h2">Read and sign the NDA</h2>
        <div className="doc mc-doc mc-doc--lead">
          <span className="doc-icon">{I.file}</span>
          <span className="doc-body">
            <span className="doc-name">Mutual NDA</span>
            <span className="mc-doc-hint">PDF, shared by Qwid</span>
          </span>
          <span className="doc-actions">
            <button type="button" className="icon-btn" title="Download to sign" aria-label="Download the NDA to sign" onClick={onSave}>{I.download}</button>
            <button type="button" className="btn-upload" onClick={onOpen}>{I.eye}View NDA</button>
          </span>
        </div>
      </li>
      <li>
        <h2 className="mc-h2">Upload the signed copy</h2>
        <DropZone id="ndaDrop" busy={busy} title="Drop your signed NDA here, or browse" sub="PDF, JPG or PNG" onFiles={onFiles} onReject={onReject} />
      </li>
    </ol>
  );
}
