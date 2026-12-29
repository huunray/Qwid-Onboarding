/* ---------- Settings: reminders ---------- */

import { useState } from "react";
import { addDays, fmtDate, inDaysLabel, plural, reminder } from "./data";
import { Avatar, Btn, Empty, Field, Head, I, Modal, Stepper, Switch, daysUnit } from "./ui";

function SettingsModal({ value, onClose, onSave }) {
  const [on, setOn] = useState(value.on);
  const [every, setEvery] = useState(value.every);
  return (
    <Modal title="Automatic reminders" onClose={onClose} actions={<><Btn kind="ghost" onClick={onClose}>Cancel</Btn><Btn onClick={() => { onSave({ on, every }); onClose(); }}>Save</Btn></>}>
      <div className="ma-switch-row ma-switch-row--box">
        <span><label htmlFor="remindOn">Remind automatically</label><small>{on ? "On" : "Off"}</small></span>
        <Switch id="remindOn" label="Remind automatically" on={on} onChange={setOn} />
      </div>
      {on ? (
        <>
          <p className="ma-modal-text">{"Merchants get a reminder every " + (every === 1 ? "day" : every + " days") + " while a step is waiting on them. The count starts when the step opens, or from your last nudge."}</p>
          <Field label="Remind every" htmlFor="remindEvery"><Stepper id="remindEvery" label="days between reminders" max={60} value={every} unit={daysUnit} onChange={setEvery} /></Field>
        </>
      ) : <p className="ma-modal-text">No reminders will be sent. You can still nudge a merchant yourself.</p>}
    </Modal>
  );
}

export default function Reminders({ settings, views, onUpdate, onSave }) {
  const [editing, setEditing] = useState(false);
  const { on, every } = settings.reminders;
  const due = views.map((v) => ({ v, r: reminder(settings, v) })).filter((x) => x.r);
  // soonest first when the page opens; rows then stay put while their days are being changed
  const [order] = useState(() => due.slice().sort((a, b) => a.r.date - b.r.date).map((x) => x.v.m.id));
  const rows = due.slice().sort((a, b) => order.indexOf(a.v.m.id) - order.indexOf(b.v.m.id));

  return (
    <>
      <Head title="Reminders" sub="Sent to merchants when a step is waiting on them." />
      <section className="ma-table-card">
        <div className="ma-remind-top">
          <p><i className={on ? "is-on" : ""} /><b>{on ? "Automatic reminders are on" : "Automatic reminders are off"}</b><span>{on ? "Every " + (every === 1 ? "day" : every + " days") : "Nothing will be sent"}</span></p>
          <Btn kind="ghost" icon={I.edit} onClick={() => setEditing(true)}>Edit</Btn>
        </div>
        {rows.length ? (
          <div className="ma-table-wrap">
            <table className={"ma-table ma-table--still" + (on ? "" : " is-paused")}>
              <thead><tr><th>Merchant</th><th>Waiting for</th><th>Open for</th><th>Send in</th><th>Next reminder</th></tr></thead>
              <tbody>
                {rows.map(({ v, r }) => (
                  <tr key={v.m.id}>
                    <td><span className="ma-who"><Avatar name={v.m.name} /><span><a href={"#/merchants/" + v.m.id}>{v.m.name}</a><small>{v.m.contact}</small></span></span></td>
                    <td data-l="Waiting for">{r.step.name}</td>
                    <td data-l="Open for">{plural(r.step.elapsed, "day")}</td>
                    <td data-l="Send in">{!on ? <span className="ma-soft">Paused</span> : <Stepper small label={"days until " + v.m.name + "’s reminder"} min={0} max={90} value={r.inDays} unit={daysUnit} onChange={(n) => onUpdate(v.m.id, { remindAt: addDays(Date.now(), n) })} />}</td>
                    <td className="ma-when" data-l="Next reminder">{on ? <>{fmtDate(r.date)}<small>{inDaysLabel(r.inDays)}</small></> : <span className="ma-soft">None</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty icon={I.bell} title="No reminders coming up">Merchants show here when a step is waiting on them.</Empty>}
      </section>
      {editing ? <SettingsModal value={settings.reminders} onClose={() => setEditing(false)} onSave={onSave} /> : null}
    </>
  );
}
