/* ---------- Nudge: a message to a merchant ---------- */

import { useState } from "react";
import { TEAMS, fmtDate, plural, reminder } from "./data";
import { Btn, Field, Modal, Select } from "./ui";

export default function Nudge({ settings, v, onClose, onUpdate, toast }) {
  const step = v.open.find((s) => s.waiting === "merchant") || v.main;
  const first = v.m.contact.split(" ")[0];
  const left = step ? step.missing : 0;
  const ideas = [
    left ? { label: "Missing documents", text: "Hi " + first + ", we still need " + plural(left, "document") + " for " + step.name + ". You can upload " + (left === 1 ? "it" : "them") + " from your onboarding page." } : null,
    step ? { label: "Step reminder", text: "Hi " + first + ", " + step.name + " is waiting for you. Once it’s done we can move you to the next step." } : null,
    { label: "Offer help", text: "Hi " + first + ", is anything holding you up? Reply here and we’ll set up a quick call to help." }
  ].filter(Boolean);
  const [text, setText] = useState(ideas[0].text);
  const [from, setFrom] = useState(step ? step.team : "Operations");
  const next = settings.reminders.on ? reminder(settings, { ...v, m: { ...v.m, nudged: Date.now(), remindAt: null } }) : null;

  function send() {
    onUpdate(v.m.id, { nudged: Date.now(), remindAt: null }, "Nudge from " + from + ": " + text.trim());
    toast("Nudge sent to " + v.m.contact + ".");
    onClose();
  }
  return (
    <Modal
      title={"Nudge " + v.m.name} sub={"This shows at the top of " + first + "’s onboarding page."} onClose={onClose}
      actions={<><Btn kind="ghost" onClick={onClose}>Cancel</Btn><Btn disabled={!text.trim()} onClick={send}>Send nudge</Btn></>}
    >
      <div className="ma-ideas" role="group" aria-label="Start from">
        {ideas.map((i) => <button type="button" key={i.label} className={text === i.text ? "is-on" : ""} onClick={() => setText(i.text)}>{i.label}</button>)}
      </div>
      <Field label="Message" htmlFor="nudgeText"><textarea id="nudgeText" className="ma-input" rows={4} value={text} onChange={(e) => setText(e.target.value)} /></Field>
      <Field label="From" htmlFor="nudgeFrom" hint={next ? "The next automatic reminder will be on " + fmtDate(next.date) + "." : null}>
        <Select id="nudgeFrom" label="From" value={from} options={TEAMS.map((t) => ({ value: t, label: t }))} onChange={setFrom} />
      </Field>
    </Modal>
  );
}
