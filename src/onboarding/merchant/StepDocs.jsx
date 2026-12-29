/* ---------- Steps 5 and 6: documents to upload, reviewed one by one ---------- */

import { commercialDocs, estimates, getPlan, kybDocs, kybGroups, sentAt, shortDay, stepOf } from "./data";
import { DocRow, DropZone, I, Meter, WaitTrack } from "./parts";

function Progress({ label, value, total }) {
  return (
    <div className="mc-progress">
      <p><span>{label}</span><b>{value + " of " + total}</b></p>
      <Meter value={value} total={total} label={label} />
    </div>
  );
}

function Waiting({ state, n }) {
  const { reviewer, days } = stepOf(n);
  return <WaitTrack who={reviewer + " is reviewing your documents"} days={days} from={sentAt(state, n)} by={estimates(state).end[n]} />;
}

function rowProps(p, d, submitted) {
  const file = p.files[d.id];
  return {
    id: "doc_" + d.id,
    doc: d,
    file,
    busy: p.busy[d.id],
    status: file && file.approved ? { tone: "approved", label: "Approved" }
      : submitted ? { tone: "review", label: "In review" }
      : { tone: "uploaded", label: "Uploaded" },
    canReplace: !!file && !file.approved,
    onOpenSource: () => p.onOpenSource(d.id),
    onFiles: (files) => p.onFiles(files, d.id),
    onReject: p.onReject,
    onView: () => p.onView(d, file)
  };
}

export function StepCommercials(p) {
  const docs = commercialDocs(p.state);
  const plan = getPlan(p.state.plan.id);
  const approved = docs.filter((d) => p.files[d.id] && p.files[d.id].approved).length;
  const left = docs.filter((d) => !p.files[d.id]).length;
  return (
    <>
      {p.status === "review" ? <Waiting state={p.state} n={5} /> : null}
      <dl className="mc-facts">
        <div><dt>Plan</dt><dd>{plan.name}</dd></div>
        <div><dt>Platform fee</dt><dd>{plan.annual ? "$" + plan.annual.toLocaleString("en-US") + " a month" : plan.fee}</dd></div>
        <div><dt>Setup fee</dt><dd>{plan.fee}</dd></div>
        <div><dt>Minimum term</dt><dd>{plan.term.replace(/^Minimum /, "")}</dd></div>
        <div><dt>Expected first bill</dt><dd>{shortDay(estimates(p.state).firstBill)}</dd></div>
      </dl>
      <Progress label="Documents approved" value={approved} total={docs.length} />
      <ul className="doc-list mc-docs">
        {docs.map((d) => <DocRow key={d.id} {...rowProps(p, d, true)} />)}
      </ul>
      {left > 1 ? <DropZone compact multiple title="Upload several at once" sub="Drop your files here, or browse" onFiles={(f) => p.onFiles(f)} onReject={p.onReject} /> : null}
    </>
  );
}

/* All four sections stay on screen; the chosen one shows its documents below */
export function StepKyb(p) {
  const { state, files, status } = p;
  const groups = kybGroups(state);
  const docs = kybDocs(state);
  const submitted = state.kybSubmitted;
  const count = (list) => list.filter((d) => files[d.id] && (!submitted || files[d.id].approved)).length;
  const at = Math.max(0, groups.findIndex((g) => g.id === p.group));
  const group = groups[at];
  const total = count(docs);
  const missing = docs.filter((d) => !files[d.id]).length;

  return (
    <>
      {status === "review" ? <Waiting state={state} n={6} /> : null}
      <Progress label={submitted ? "Documents approved" : "Documents uploaded"} value={total} total={docs.length} />
      <div className="mc-tabs" role="tablist" aria-label="Document sections">
        {groups.map((g, i) => {
          const n = count(g.docs);
          const full = n === g.docs.length;
          return (
            <button
              type="button" role="tab" key={g.id} id={"tab_" + g.id} aria-selected={i === at} aria-controls="kybPanel"
              className={"mc-tab" + (i === at ? " is-on" : "") + (full ? " is-full" : "")} onClick={() => p.onGroup(g.id)}
            >
              <span className="mc-tab-name">{g.title}</span>
              <span className="mc-tab-n">{n + " of " + g.docs.length}<span className="su-visually-hidden">{submitted ? " approved" : " uploaded"}</span></span>
              <Meter value={n} total={g.docs.length} label={g.title} />
            </button>
          );
        })}
      </div>
      <section className="mc-panel" id="kybPanel" role="tabpanel" aria-labelledby={"tab_" + group.id}>
        <header>
          <h2>{group.title}</h2>
          <span>{"Section " + (at + 1) + " of " + groups.length}</span>
        </header>
        <ul className="mc-docs mc-docs--list">
          {group.docs.map((d) => <DocRow key={d.id} {...rowProps(p, d, submitted)} />)}
        </ul>
        <footer>
          {at > 0 ? <button type="button" className="mc-link" onClick={() => p.onGroup(groups[at - 1].id)}>{I.back}{groups[at - 1].title}</button> : <span />}
          {at < groups.length - 1 ? <button type="button" className="mc-link" onClick={() => p.onGroup(groups[at + 1].id)}>{"Next: " + groups[at + 1].title}{I.next}</button> : null}
        </footer>
      </section>
      {missing > 1 ? (
        <DropZone compact multiple title="Have several files ready?" sub="Drop them here, or browse. We’ll match them to the right documents." onFiles={(f) => p.onFiles(f)} onReject={p.onReject} />
      ) : null}
    </>
  );
}
