/* ============================================================
   QWID — Document viewer
   Shows a PDF or image inside the app. <FileView> draws the
   pages; <Viewer> is the full-screen reader around it.
   ============================================================ */

import { useEffect, useRef, useState } from "react";
import { I } from "./parts";
import { download } from "./samplePdf";

const ZOOMS = [0.6, 0.8, 1, 1.25, 1.5, 2];

function Page({ pdf, number, width }) {
  const canvas = useRef(null);
  const [ratio, setRatio] = useState(1.414);
  useEffect(() => {
    let task = null, gone = false;
    pdf.getPage(number).then((page) => {
      if (gone) return;
      const base = page.getViewport({ scale: 1 });
      const dpr = Math.min(3, Math.max(1.5, window.devicePixelRatio || 1));
      const viewport = page.getViewport({ scale: (width / base.width) * dpr });
      const c = canvas.current;
      setRatio(base.height / base.width);
      c.width = Math.round(viewport.width);
      c.height = Math.round(viewport.height);
      task = page.render({ canvasContext: c.getContext("2d"), viewport });
      task.promise.catch(() => {});
    });
    return () => { gone = true; if (task) task.cancel(); };
  }, [pdf, number, width]);
  return <canvas ref={canvas} className="mc-sheet" style={{ width, height: width * ratio }} aria-label={"Page " + number} role="img" />;
}

// blob: the file; firstOnly: just the first page (used for previews)
export function FileView({ blob, width, firstOnly }) {
  const [view, setView] = useState({});   // { pdf } | { url } | { failed }
  useEffect(() => {
    let gone = false, pdf = null, url = null;
    setView({});
    if (/^image\//.test(blob.type)) {
      url = URL.createObjectURL(blob);
      setView({ url });
    } else {
      Promise.all([import("./pdfjs"), blob.arrayBuffer()])
        .then(([m, data]) => m.openPdf(data))
        .then((p) => { pdf = p; if (gone) p.destroy(); else setView({ pdf: p }); })
        .catch(() => { if (!gone) setView({ failed: true }); });
    }
    return () => { gone = true; if (pdf) pdf.destroy(); if (url) URL.revokeObjectURL(url); };
  }, [blob]);

  if (view.failed) return <div className="mc-sheet mc-sheet--msg" style={{ width, height: width * 1.3 }}>{I.file}<span>{firstOnly ? "No preview" : "This file can’t be shown here. Download it to open it."}</span></div>;
  if (view.url) return <img className="mc-sheet" src={view.url} alt="" style={{ width }} onError={() => setView({ failed: true })} />;
  if (!view.pdf) return <div className="mc-sheet mc-sheet--msg" style={{ width, height: width * 1.414 }}><span className="spinner" /></div>;
  const count = firstOnly ? 1 : view.pdf.numPages;
  return Array.from({ length: count }, (_, i) => <Page key={i} pdf={view.pdf} number={i + 1} width={width} />);
}

// doc: { title, blob, file, tone, status }
export default function Viewer({ doc, onClose }) {
  const box = useRef(null);
  const body = useRef(null);
  const [zoom, setZoom] = useState(2);
  const [room, setRoom] = useState(0);

  useEffect(() => {
    const before = document.activeElement;
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    box.current.querySelector("[data-close]").focus();
    const measure = () => setRoom(body.current.clientWidth);
    measure();
    window.addEventListener("resize", measure);
    return () => {
      document.documentElement.style.overflow = overflow;
      window.removeEventListener("resize", measure);
      if (before && before.isConnected) before.focus({ preventScroll: true });
    };
  }, []);

  function onKeyDown(e) {
    if (e.key === "Escape") { e.stopPropagation(); onClose(); return; }
    if (e.key !== "Tab") return;
    // keep the keyboard inside the viewer
    const all = Array.from(box.current.querySelectorAll("button:not(:disabled), [tabindex='0']"));
    const i = all.indexOf(document.activeElement);
    if (e.shiftKey ? i <= 0 : i === all.length - 1) { e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0].focus(); }
  }

  const fit = Math.min(900, room - (room < 600 ? 24 : 80));
  return (
    <div className="mc-viewer" role="dialog" aria-modal="true" aria-label={doc.title} ref={box} onKeyDown={onKeyDown}>
      <header className="mc-viewer-bar">
        <button type="button" className="mc-viewer-close" data-close="" onClick={onClose}>{I.back}<span>Close</span></button>
        <div className="mc-viewer-name">
          <strong>{doc.title}</strong>
          {doc.status ? <span className={"mc-chip mc-chip--" + doc.tone}>{doc.status}</span> : null}
        </div>
        <div className="mc-viewer-tools">
          <span className="mc-zoom">
            <button type="button" aria-label="Zoom out" disabled={zoom === 0} onClick={() => setZoom(zoom - 1)}>{I.minus}</button>
            <span aria-live="polite">{Math.round(ZOOMS[zoom] * 100) + "%"}</span>
            <button type="button" aria-label="Zoom in" disabled={zoom === ZOOMS.length - 1} onClick={() => setZoom(zoom + 1)}>{I.plus}</button>
          </span>
          <button type="button" className="btn-upload" onClick={() => download(doc.blob, doc.file)}>{I.download}<span>Download</span></button>
        </div>
      </header>
      <div className="mc-viewer-body" ref={body} tabIndex={0} aria-label="Document pages">
        {room ? <div className="mc-viewer-pages"><FileView blob={doc.blob} width={Math.round(fit * ZOOMS[zoom])} /></div> : null}
      </div>
    </div>
  );
}
