/* ---------- Settings: onboarding steps ----------
   Edits stay in a draft until saved, so merchants never see half a change. */

import { useRef, useState } from "react";
import { TEAMS, plural, removeStep, tidyOrder } from "./data";
import { Btn, DocNames, Field, Head, I, Modal, Segments, Select, Stepper, Switch, daysUnit } from "./ui";

const ROW = 70;   // height of a row plus its gap; matches .ma-order li

function Order({ steps, picked, onPick, onMove }) {
  const [drag, setDrag] = useState(null);           // { from, to, y }
  const start = useRef(0);
  const last = steps.length - 2;                    // Go live stays at the end

  function down(e, i) {
    if (e.button) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = e.clientY + window.scrollY;
    onPick(steps[i].id);
    setDrag({ from: i, to: i, y: 0 });
  }
  function move(e) {
    if (!drag) return;
    const y = Math.max(-drag.from * ROW - 12, Math.min((last - drag.from) * ROW + 12, e.clientY + window.scrollY - start.current));
    setDrag({ ...drag, y, to: Math.max(0, Math.min(last, drag.from + Math.round(y / ROW))) });
  }
  function up() {
    if (!drag) return;
    setDrag(null);
    if (drag.to !== drag.from) onMove(drag.from, drag.to);
  }
  const shift = (i) => {
    if (!drag) return undefined;
    if (i === drag.from) return { transform: "translateY(" + drag.y + "px)" };
    if (i > drag.from && i <= drag.to) return { transform: "translateY(-" + ROW + "px)" };
    if (i < drag.from && i >= drag.to) return { transform: "translateY(" + ROW + "px)" };
    return undefined;
  };

  return (
    <ol className={"ma-order" + (drag ? " is-dragging" : "")}>
      {steps.map((s, i) => {
        const live = s.id === "live";
        return (
          <li key={s.id} className={(s.id === picked ? "is-on" : "") + (drag && drag.from === i ? " is-held" : "") + (live ? " is-fixed" : "")} style={shift(i)}>
            {live ? <span className="ma-grip" title="Go live always comes last">{I.lock}</span> : (
              <button
                type="button" className="ma-grip" title="Drag to reorder" aria-label={"Move " + s.name + ", now " + (i + 1) + " of " + steps.length + ". Use the up and down arrow keys."}
                onPointerDown={(e) => down(e, i)} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)}
                onKeyDown={(e) => { const by = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (by) { e.preventDefault(); if (i + by >= 0 && i + by <= last) onMove(i, i + by); } }}
              >{I.grip}</button>
            )}
            <button type="button" className="ma-order-main" aria-pressed={s.id === picked} onClick={() => onPick(s.id)}>
              <span className="ma-pick-n">{i + 1}</span>
              <span><b>{s.name || "Untitled step"}</b><small>{s.team + ", " + s.days + " " + daysUnit(s.days) + (s.docs.length ? ", " + plural(s.docs.length, "document") : "")}</small></span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export default function Steps({ settings, draft, onDraft, onSave, toast }) {
  const steps = draft || settings.steps;
  const [pickedId, setPicked] = useState(steps[0].id);
  const [note, setNote] = useState("");
  const [removing, setRemoving] = useState(false);
  const s = steps.find((x) => x.id === pickedId) || steps[0];
  const at = steps.indexOf(s);
  const live = s.id === "live";
  const set = (part) => onDraft(steps.map((x) => (x.id === s.id ? { ...x, ...part } : x)));
  const unnamed = steps.find((x) => !x.name.trim());

  function move(from, to) {
    const next = steps.slice();
    next.splice(to, 0, next.splice(from, 1)[0]);
    const tidy = tidyOrder(next);
    onDraft(tidy.steps);
    setNote(tidy.changed.length ? "“Unlocks after” was updated to match the new order for " + tidy.changed.join(" and ") + "." : "");
  }
  function add() {
    const id = "step_" + Date.now().toString(36);
    const above = steps[steps.length - 2];
    const next = steps.slice();
    next.splice(steps.length - 1, 0, { id, name: "New step", sees: "", who: "merchant", team: "Operations", days: 3, after: above ? [above.id] : [], attachment: null, docs: [] });
    // no one can go live before the new step is done
    onDraft(next.map((x) => (x.id === "live" ? { ...x, after: x.after.concat(id) } : x)));
    setPicked(id);
    setNote("");
    setTimeout(() => { const el = document.getElementById("stepName"); if (el) { el.focus(); el.select(); } }, 30);
  }
  function remove() {
    setRemoving(false);
    onDraft(removeStep(steps, s.id));
    setPicked(steps[at ? at - 1 : 1].id);
    setNote("");
    toast(s.name + " removed. Save to apply it.");
  }
  function save() {
    if (unnamed) { setPicked(unnamed.id); toast("Give every step a name first."); return; }
    setNote("");
    onSave(steps.map((x) => ({ ...x, name: x.name.trim(), attachment: x.attachment && !x.attachment.value ? null : x.attachment })));
  }

  return (
    <>
      <Head title="Onboarding steps" sub="The steps every merchant goes through. Drag to change the order.">
        <Btn kind={draft ? "ghost" : ""} icon={I.plus} onClick={add}>Add step</Btn>
        {draft ? <><Btn kind="ghost" onClick={() => { onDraft(null); setNote(""); }}>Discard</Btn><Btn onClick={save}>Save changes</Btn></> : null}
      </Head>
      {note ? <p className="ma-notice" role="status">{note}<button type="button" aria-label="Dismiss" onClick={() => setNote("")}>{I.close}</button></p> : null}

      <div className="ma-setup">
        <Order steps={steps} picked={s.id} onPick={setPicked} onMove={move} />

        <section className="ma-card ma-edit" key={s.id}>
          <header>
            <h2>{"Step " + (at + 1)}</h2>
            {live ? <span className="ma-soft">Always the last step</span> : <Btn kind="danger" small icon={I.trash} onClick={() => setRemoving(true)}>Remove step</Btn>}
          </header>
          <div className="ma-form">
            <Field wide label="Step name" htmlFor="stepName" error={s.name.trim() ? null : "Give this step a name"}><input id="stepName" className="ma-input" type="text" value={s.name} onChange={(e) => set({ name: e.target.value })} /></Field>
            <Field wide label="What the merchant sees" htmlFor="stepSees"><textarea id="stepSees" className="ma-input" rows={2} placeholder="Say what they need to do" value={s.sees} onChange={(e) => set({ sees: e.target.value })} /></Field>
            <Field label="Who works on it"><Segments label="Who works on it" value={s.who} options={[{ value: "merchant", label: "Merchant" }, { value: "qwid", label: "Qwid" }]} onChange={(who) => set({ who })} /></Field>
            <Field label="Team that signs off" htmlFor="stepTeam"><Select id="stepTeam" label="Team that signs off" value={s.team} options={TEAMS.map((t) => ({ value: t, label: t }))} onChange={(team) => set({ team })} /></Field>
            <Field wide label="Target days" htmlFor="stepDays" hint={"Merchants show as at risk from day " + Math.ceil(s.days * 0.75) + ", and delayed after day " + s.days + "."}><Stepper id="stepDays" label="target days" value={s.days} unit={daysUnit} onChange={(days) => set({ days })} /></Field>
            <Field wide label="Unlocks after" hint={at ? (s.after.length ? "Steps that unlock after the same step run side by side." : "Nothing selected, so this step is open from the start.") : "The first step is open from the start."}>
              {at ? (
                <div className="ma-after">
                  {steps.slice(0, at).map((x, i) => {
                    const on = s.after.includes(x.id);
                    return <button type="button" key={x.id} aria-pressed={on} className={on ? "is-on" : ""} onClick={() => set({ after: on ? s.after.filter((a) => a !== x.id) : s.after.concat(x.id) })}>{on ? I.check : null}{(i + 1) + ". " + (x.name || "Untitled step")}</button>;
                  })}
                </div>
              ) : null}
            </Field>
            <Field wide label="Documents to upload" htmlFor="stepDocs"><DocNames id="stepDocs" docs={s.docs} onChange={(docs) => set({ docs })} /></Field>
            <div className="ma-field is-wide">
              <div className="ma-switch-row">
                <span><label htmlFor="stepAttach">Attachment</label><small>A file or signing link the merchant opens at this step.</small></span>
                <Switch id="stepAttach" label="Attachment" on={!!s.attachment} onChange={(on) => set({ attachment: on ? { type: "file", value: "" } : null })} />
              </div>
              {s.attachment ? (
                <div className="ma-attach">
                  <Segments label="Attachment type" value={s.attachment.type} options={[{ value: "file", label: "File" }, { value: "link", label: "Signing link" }]} onChange={(type) => set({ attachment: { type, value: "" } })} />
                  <div className="ma-attach-row">
                    {s.attachment.type === "file" ? (
                      <>
                        <span className="ma-doc-name">{I.file}{s.attachment.value || "No file yet"}</span>
                        <label className="ma-btn ma-btn--ghost ma-btn--sm">{s.attachment.value ? "Replace file" : "Choose file"}<input type="file" className="su-visually-hidden" accept=".pdf,.doc,.docx" onChange={(e) => { if (e.target.files[0]) set({ attachment: { type: "file", value: e.target.files[0].name } }); e.target.value = ""; }} /></label>
                      </>
                    ) : <input className="ma-input" type="url" aria-label="Signing link" placeholder="https://" value={s.attachment.value} onChange={(e) => set({ attachment: { type: "link", value: e.target.value } })} />}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      </div>

      {removing ? (
        <Modal title={"Remove " + s.name + "?"} onClose={() => setRemoving(false)} actions={<><Btn kind="ghost" data-first="" onClick={() => setRemoving(false)}>Keep it</Btn><Btn kind="danger" onClick={remove}>Remove step</Btn></>}>
          <p className="ma-modal-text">Every merchant who is still onboarding will skip this step once you save.</p>
        </Modal>
      ) : null}
    </>
  );
}
