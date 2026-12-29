import { useState } from "react";

/* The full fee schedule, under the compare table: one collapsible table
   per section of the sheet. A fee every plan pays the same is shown
   once, across all four plan columns. */
const MUTED = new Set(["Not included", "Not available"]);

function Value({ v }) {
  return <span className={MUTED.has(v) ? "bp-fee-muted" : undefined}>{v}</span>;
}

export default function FeeSchedule({ page }) {
  const { FEES, FEES_INTRO, FEES_FOOTNOTE, PLANS } = page;
  const [open, setOpen] = useState(() => new Set([0]));
  const allOpen = open.size === FEES.length;
  const toggle = (i) => setOpen((s) => {
    const n = new Set(s);
    n.has(i) ? n.delete(i) : n.add(i);
    return n;
  });

  return (
    <section className="bp-fees" id="fees">
      <div className="pp-wrap">
        <div className="pp-head">
          <p className="pp-eyebrow">Fee schedule</p>
          <h2>Every fee, in full</h2>
          <p>{FEES_INTRO}</p>
        </div>

        <div className="bp-fee-tools">
          <button type="button" className="pp-btn pp-btn-outline pp-btn-xs"
            onClick={() => setOpen(allOpen ? new Set() : new Set(FEES.map((_, i) => i)))}>
            {allOpen ? "Collapse all" : "Expand all"}
          </button>
        </div>

        <div className="bp-fee-list">
          {FEES.map((g, i) => {
            const isOpen = open.has(i);
            const id = "bp-fee-" + i;
            return (
              <div key={g.group} className={"bp-fee-group" + (isOpen ? " is-open" : "")}>
                <button type="button" className="bp-fee-toggle" aria-expanded={isOpen} aria-controls={id} onClick={() => toggle(i)}>
                  <span className="bp-fee-title">{g.group}</span>
                  <span className="bp-fee-count">{g.rows.length} {g.rows.length === 1 ? "fee" : "fees"}</span>
                  <span className="pp-plus" aria-hidden="true" />
                </button>
                <div className="bp-fee-body" id={id}>
                  <div>
                    <table className="bp-fee-table">
                      <thead>
                        <tr>
                          <th scope="col">Fee</th>
                          {PLANS.map((p) => <th scope="col" key={p.id}>{p.name}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {g.rows.map(([item, v, note]) => (
                          <tr key={item}>
                            <th scope="row">
                              <span className="bp-fee-item">{item}</span>
                              {note && <span className="bp-fee-note">{note}</span>}
                            </th>
                            {Array.isArray(v)
                              ? v.map((x, j) => <td key={j} data-plan={PLANS[j].name}><Value v={x} /></td>)
                              : <td colSpan={PLANS.length} className="bp-fee-all"><Value v={v} /><em>All plans</em></td>}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <p className="pp-footnote">{FEES_FOOTNOTE}</p>
      </div>
    </section>
  );
}
