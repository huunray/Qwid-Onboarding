/* ============================================================
   QWID — Sample PDFs for the merchant prototype
   Writes small, real PDF files in the browser (NDA, commercial
   agreement, invoice, and stand-ins for uploaded documents), so
   "Open" shows an actual document in a new tab.
   ============================================================ */

import { COMPANY, CONTACT, fmtDate, getPlan } from "./data";

const W = 595, H = 842, M = 64;
const FONTS = { r: "Helvetica", b: "Helvetica-Bold", i: "Times-Italic" };
const CSS = { r: "Helvetica, Arial", b: "bold {s}px Helvetica, Arial", i: "italic {s}px 'Times New Roman'" };

let ctx = null;
function widthOf(text, size, font) {
  if (!ctx) ctx = document.createElement("canvas").getContext("2d");
  ctx.font = font === "r" ? size + "px " + CSS.r : CSS[font].replace("{s}", size);
  return ctx.measureText(text).width;
}
function wrap(text, size, font, max) {
  const lines = [];
  let line = "";
  text.split(" ").forEach((w) => {
    const next = line ? line + " " + w : w;
    if (line && widthOf(next, size, font) > max) { lines.push(line); line = w; } else line = next;
  });
  if (line) lines.push(line);
  return lines;
}
// PDF strings: WinAnsi characters only, with ( ) \ escaped
const safe = (t) => t
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/[^\x20-\x7E]/g, "")
  .replace(/([\\()])/g, "\\$1");

function build(title, draw) {
  const pages = [[]];
  let y = 0;
  const ops = () => pages[pages.length - 1];
  const put = (t, x, yy, size, font = "r", color = "0.09 0.16 0.29") =>
    ops().push(`BT /${font} ${size} Tf ${color} rg ${x.toFixed(1)} ${(H - yy).toFixed(1)} Td (${safe(t)}) Tj ET`);
  const line = (x1, yy, x2, color = "0.86 0.89 0.94") =>
    ops().push(`${color} RG 0.8 w ${x1} ${H - yy} m ${x2} ${H - yy} l S`);
  const header = () => {
    put("qwid", M, 62, 20, "b", "0 0.57 1");
    line(M, 78, W - M);
    y = 116;
  };
  const room = (need) => { if (y + need > H - 76) { pages.push([]); header(); } };
  const doc = {
    heading(t) { room(40); put(t, M, y, 19, "b"); y += 28; },
    sub(t) { room(30); y += 8; put(t, M, y, 11.5, "b"); y += 17; },
    text(t) { wrap(t, 10.5, "r", W - M * 2).forEach((l) => { room(16); put(l, M, y, 10.5, "r", "0.25 0.32 0.45"); y += 15.5; }); y += 5; },
    row(k, v) { room(26); put(k, M, y, 10.5, "r", "0.36 0.43 0.56"); put(v, W - M - widthOf(v, 10.5, "b"), y, 10.5, "b"); y += 10; line(M, y, W - M); y += 17; },
    sign(parties) {
      room(120); y += 34;
      parties.forEach((p, i) => {
        const x = M + i * 245;
        if (p.signed) put(p.name, x, y, 23, "i", "0.05 0.25 0.72");
        line(x, y + 10, x + 215, "0.6 0.67 0.78");
        put(p.name, x, y + 26, 10.5, "b");
        put("For " + p.party, x, y + 41, 9.5, "r", "0.36 0.43 0.56");
        put(p.signed ? "Signed " + fmtDate(Date.now()) : "Date:", x, y + 56, 9.5, "r", "0.36 0.43 0.56");
      });
      y += 70;
    }
  };
  header();
  draw(doc);

  const objs = [];
  const add = (s) => objs.push(s);
  const fontIds = { r: 3, b: 4, i: 5 };
  add("<< /Type /Catalog /Pages 2 0 R >>");
  add(`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => 7 + i * 2 + " 0 R").join(" ")}] >>`);
  ["r", "b", "i"].forEach((f) => add(`<< /Type /Font /Subtype /Type1 /BaseFont /${FONTS[f]} /Encoding /WinAnsiEncoding >>`));
  add(`<< /Title (${safe(title)}) /Producer (Qwid prototype) >>`);
  pages.forEach((p, i) => {
    const foot = `Sample document for demonstration only. Page ${i + 1} of ${pages.length}`;
    const body = p.join("\n") + `\nBT /r 8.5 Tf 0.55 0.61 0.71 rg ${M} 40 Td (${foot}) Tj ET`;
    add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Contents ${8 + i * 2} 0 R /Resources << /Font << ${Object.keys(fontIds).map((f) => `/${f} ${fontIds[f]} 0 R`).join(" ")} >> >> >>`);
    add(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`);
  });
  let out = "%PDF-1.4\n";
  const at = objs.map((o, i) => { const p = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + at.map((p) => String(p).padStart(10, "0") + " 00000 n \n").join("");
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([out], { type: "application/pdf" });
}

// the merchant named on the documents; the admin passes the one being reviewed
const ME = { name: COMPANY, contact: CONTACT };

const parties = (signed, who) => [
  { party: who.name, name: who.contact, signed },
  { party: "Qwid", name: "Qwid Operations", signed: true }
];

export function ndaPdf(signed, who = ME) {
  return build("Mutual NDA" + (signed ? " (signed)" : ""), (d) => {
    d.heading("Mutual non-disclosure agreement");
    d.text("This agreement is between Qwid and " + who.name + " (each a party, and together the parties). It covers information shared while the parties discuss and set up a Qwid merchant account.");
    d.sub("1. Confidential information");
    d.text("Confidential information means any business, technical, financial or customer information that one party shares with the other, in any form, and that is marked confidential or would reasonably be understood to be confidential.");
    d.sub("2. How it may be used");
    d.text("Each party will use the other party's confidential information only to assess, set up and run the merchant account. It will share that information only with staff and advisers who need it and who are bound by similar duties.");
    d.sub("3. What is not covered");
    d.text("These duties do not apply to information that is public, was already known, was developed independently, or must be disclosed by law or by a regulator.");
    d.sub("4. Term");
    d.text("This agreement starts on the date of the last signature. The duties of confidentiality last for three years after the parties stop sharing information.");
    d.sub("5. Return of information");
    d.text("When asked, each party will return or delete the other party's confidential information, except for copies it must keep by law.");
    d.sign(parties(signed, who));
  });
}

export function agreementPdf(planId, signed, who = ME) {
  const plan = getPlan(planId);
  return build("Commercial agreement" + (signed ? " (signed)" : ""), (d) => {
    d.heading("Commercial agreement");
    d.text("This agreement sets out the commercial terms for the Qwid merchant account of " + who.name + ".");
    d.sub("Agreed terms");
    d.row("Merchant", who.name);
    d.row("Plan", plan.name);
    d.row("Platform fee", plan.annual ? "$" + plan.annual.toLocaleString("en-US") + " a month, billed annually" : "Custom");
    d.row("Setup fee", plan.fee);
    d.row("Monthly processing volume", plan.volume);
    d.sub("Billing");
    d.text("The first bill is issued two months after this agreement is signed. The go-live date is recorded for billing once production keys are issued.");
    d.sub("Before integration");
    d.text("API integration starts once this agreement is signed and any setup fee has been received.");
    d.sign(parties(signed, who));
  });
}

export function feePdf(planId, paid, who = ME) {
  const plan = getPlan(planId);
  const amount = plan.fee === "Custom" ? "As agreed" : plan.fee;
  return build(paid ? "Setup fee receipt" : "Setup fee invoice", (d) => {
    d.heading(paid ? "Payment receipt" : "Setup fee invoice");
    d.row(paid ? "Paid by" : "Billed to", who.name);
    d.row("Description", "One-off setup fee, " + plan.name + " plan");
    d.row("Reference", who.name.replace(/[^A-Za-z ]/g, "").split(/\s+/).map((w) => w[0]).join("").toUpperCase() + "-SETUP-001");
    d.row("Date", fmtDate(Date.now()));
    d.row(paid ? "Amount paid" : "Amount due", amount);
    d.sub(paid ? "Status" : "How to pay");
    d.text(paid ? "Payment received in full." : "Payment details will be added here. Use the reference above so the payment can be matched to your account.");
  });
}

export function placeholderPdf(name, who = ME) {
  return build(name, (d) => {
    d.heading(name);
    d.row("Company", who.name);
    d.row("Prepared by", who.contact);
    d.row("Date", fmtDate(Date.now()));
    d.row("Account", "Qwid merchant account");
    d.sub("About this document");
    d.text("This page stands in for the merchant's own " + name.toLowerCase().replace(/^(aml|kyc)/, (m) => m.toUpperCase()) + ". In the live product, the file the merchant uploaded is shown here.");
    d.sub("Declaration");
    d.text("I confirm that this document is a true and complete copy, and that " + who.name + " will tell Qwid if anything in it changes.");
    d.sign([{ party: who.name, name: who.contact, signed: true }]);
  });
}

export function download(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

// a calendar invitation for the booked demo
export function demoInvite(day, time) {
  const start = new Date(day + "T" + time);
  const stamp = (d) => d.toISOString().replace(/[-:]|\.\d+/g, "");
  return new Blob([[
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Qwid//Merchant onboarding//EN", "BEGIN:VEVENT",
    "UID:" + stamp(start) + "-demo@qwid", "DTSTAMP:" + stamp(new Date()),
    "DTSTART:" + stamp(start), "DTEND:" + stamp(new Date(start.getTime() + 30 * 60000)),
    "SUMMARY:Qwid demo", "END:VEVENT", "END:VCALENDAR"
  ].join("\r\n")], { type: "text/calendar" });
}
