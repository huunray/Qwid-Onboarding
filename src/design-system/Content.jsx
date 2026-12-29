/* ============================================================
   QWID Design System — page content
   Foundations and components, each rendered with the live product
   stylesheets. Every example gets a "Show code" panel (DsExample).
   ============================================================ */

import { DsExample, IconGallery, Swatches } from "./parts";
import { ICONS } from "./data";

export default function DesignSystemContent({ colorCount, componentCount, onIconCopied }) {
  return (
    <main className="ds-main" id="top">
      <div className="ds-inner">
        <header className="ds-hero">
          <span className="ds-hero-eyebrow">QWID by Blinqpay · v1.0</span>
          {" "}
          <h1>Design System</h1>
          <p>
            The foundations and components behind QWID’s business onboarding and dashboard. Every example on this page is rendered with the live product stylesheets, so what you see here is exactly what ships.
          </p>
          <div className="ds-hero-stats">
            <span className="ds-hero-stat"><strong id="dsColorCount">{colorCount}</strong> colour tokens</span>
            {" "}
            <span className="ds-hero-stat"><strong>9</strong> type styles</span>
            {" "}
            <span className="ds-hero-stat"><strong id="dsIconCount">{ICONS.length}</strong> icons</span>
            {" "}
            <span className="ds-hero-stat"><strong id="dsComponentCount">{componentCount}</strong> components</span>
          </div>
        </header>
        {/* ═══════════════════════ FOUNDATIONS ═══════════════════════ */}
        <section className="ds-section" id="colors">
          <span className="ds-sec-eyebrow">Foundations</span>
          {" "}
          <h2>Colors</h2>
          <p className="ds-lead">
            A calm navy-on-white palette with one confident blue for action. Click any swatch to copy its hex value. Where a CSS variable exists, use it rather than the raw hex.
          </p>
          <h3 className="ds-sub">Brand</h3>
          <div className="ds-swatches" data-swatches="brand"><Swatches group="brand" /></div>
          <div className="ds-block" style={{ marginTop: "14px" }}>
            <button type="button" className="ds-gradient" data-copy="linear-gradient(135deg, #5BC0FF, #0078E0)" data-copy-label="Progress gradient" style={{ width: "100%", border: "0" }}>
              <span>Progress gradient · #5BC0FF → #0078E0</span>
              <span>Click to copy CSS</span>
            </button>
          </div>
          <h3 className="ds-sub">Text</h3>
          <div className="ds-swatches" data-swatches="text"><Swatches group="text" /></div>
          <h3 className="ds-sub">Surfaces &amp; lines</h3>
          <div className="ds-swatches" data-swatches="surface"><Swatches group="surface" /></div>
          <h3 className="ds-sub">Semantic</h3>
          <div className="ds-swatches" data-swatches="semantic"><Swatches group="semantic" /></div>
          <h3 className="ds-sub">Role accents</h3>
          <div className="ds-swatches" data-swatches="accent"><Swatches group="accent" /></div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>
                  <strong>One primary per screen.</strong>
                  {" "}
                  Blue is for the next step or the main action. Everything else stays navy, slate or outlined.
                </li>
                <li>Pair every semantic colour with an icon or label. Never rely on green / amber / red alone.</li>
                <li>Tints (<em>blue tint, success bg, warning bg</em>) are backgrounds only. Put the matching darker text colour on top.</li>
                <li>Placeholder grey is too light for real content. Use it for placeholders and nothing else.</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>
                  Tokens live in
                  {" "}
                  <code>:root</code>
                  {" "}
                  in
                  {" "}
                  <code>styles.css</code>
                  :
                  {" "}
                  <code>--blue</code>
                  ,
                  {" "}
                  <code>--blue-dark</code>
                  ,
                  {" "}
                  <code>--blue-tint</code>
                  ,
                  {" "}
                  <code>--navy</code>
                  ,
                  {" "}
                  <code>--ink</code>
                  ,
                  {" "}
                  <code>--muted</code>
                  ,
                  {" "}
                  <code>--line</code>
                  ,
                  {" "}
                  <code>--sidebar-bg</code>
                  .
                </li>
                <li>
                  Colours without a token are used as literal hex in the stylesheets. Promote one to a variable before reusing it in a new component.
                </li>
                <li>Focus rings are blue at low alpha: <code>box-shadow: 0 0 0 3px rgba(0, 146, 255, .14)</code>.</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="typography">
          <span className="ds-sec-eyebrow">Foundations</span>
          {" "}
          <h2>Typography</h2>
          <p className="ds-lead">
            One family,
            {" "}
            <strong>Creato Display</strong>
            , loaded locally from
            {" "}
            <code>fonts/Creato Display</code>
            . Hierarchy comes from weight and size, never from a second typeface. Click a style’s copy button to grab its CSS.
          </p>
          <h3 className="ds-sub">Weights in use</h3>
          <div className="ds-weights">
            <div className="ds-weight">
              <div className="ds-weight-aa" style={{ fontWeight: "400" }}>Aa</div>
              <div className="ds-weight-name">Regular</div>
              <div className="ds-weight-num">400 · body, subheads</div>
            </div>
            <div className="ds-weight">
              <div className="ds-weight-aa" style={{ fontWeight: "500" }}>Aa</div>
              <div className="ds-weight-name">Medium</div>
              <div className="ds-weight-num">500 · input values</div>
            </div>
            <div className="ds-weight">
              <div className="ds-weight-aa" style={{ fontWeight: "700" }}>Aa</div>
              <div className="ds-weight-name">Bold</div>
              <div className="ds-weight-num">700 · buttons, labels</div>
            </div>
            <div className="ds-weight">
              <div className="ds-weight-aa" style={{ fontWeight: "800" }}>Aa</div>
              <div className="ds-weight-name">Extra Bold</div>
              <div className="ds-weight-num">800 · headings</div>
            </div>
          </div>
          <h3 className="ds-sub">Type scale</h3>
          <div className="ds-type">
            <div className="ds-type-row">
              <div className="ds-type-sample" style={{ fontSize: "30px", fontWeight: "800", letterSpacing: "-.5px" }}>
                Where does your business operate?
              </div>
              <div className="ds-type-meta">
                <div><b>Headline</b><span>30 / 1.2 · 800 · −0.5 · mobile 24</span></div>
                <button type="button" className="ds-copy" data-copy={"font-size: 30px;\nfont-weight: 800;\nletter-spacing: -0.5px;\ncolor: var(--navy);"} data-copy-label="Headline CSS">
                  Copy
                </button>
              </div>
            </div>
            <div className="ds-type-row">
              <div className="ds-type-sample" style={{ fontSize: "22px", fontWeight: "800", letterSpacing: "-.4px" }}>Application submitted</div>
              <div className="ds-type-meta">
                <div><b>Dialog title</b><span>22 · 800 · −0.4</span></div>
                <button type="button" className="ds-copy" data-copy={"font-size: 22px;\nfont-weight: 800;\nletter-spacing: -0.4px;\ncolor: var(--navy);"} data-copy-label="Dialog title CSS">
                  Copy
                </button>
              </div>
            </div>
            <div className="ds-type-row">
              <div className="ds-type-sample" style={{ fontSize: "18px", fontWeight: "800", letterSpacing: "-.3px" }}>People &amp; Shareholders</div>
              <div className="ds-type-meta">
                <div><b>Title</b><span>18 / 1.2 · 800 · −0.3</span></div>
                <button type="button" className="ds-copy" data-copy={"font-size: 18px;\nline-height: 1.2;\nfont-weight: 800;\nletter-spacing: -0.3px;\ncolor: var(--navy);"} data-copy-label="Title CSS">
                  Copy
                </button>
              </div>
            </div>
            <div className="ds-type-row">
              <div className="ds-type-sample" style={{ fontSize: "16px", lineHeight: "23px", color: "var(--muted)" }}>
                Your selection configures verified business registry connections and identity rails.
              </div>
              <div className="ds-type-meta">
                <div><b>Subhead</b><span>16 / 23 · 400 · muted · mobile 14.5 / 21</span></div>
                <button type="button" className="ds-copy" data-copy={"font-size: 16px;\nline-height: 23px;\nfont-weight: 400;\ncolor: var(--muted);"} data-copy-label="Subhead CSS">
                  Copy
                </button>
              </div>
            </div>
            <div className="ds-type-row">
              <div className="ds-type-sample" style={{ fontSize: "15px", fontWeight: "500" }}>Northbridge Payments Ltd</div>
              <div className="ds-type-meta">
                <div><b>Body / input</b><span>15 · 500 · navy</span></div>
                <button type="button" className="ds-copy" data-copy={"font-size: 15px;\nfont-weight: 500;\ncolor: var(--navy);"} data-copy-label="Body CSS">
                  Copy
                </button>
              </div>
            </div>
            <div className="ds-type-row">
              <div className="ds-type-sample" style={{ fontSize: "13.5px", lineHeight: "20px", color: "var(--muted)" }}>
                We’ve received your KYB pack. Screening has started and we’ll email you when it’s done.
              </div>
              <div className="ds-type-meta">
                <div><b>Body small</b><span>13.5 / 20 · 400 · muted</span></div>
                <button type="button" className="ds-copy" data-copy={"font-size: 13.5px;\nline-height: 20px;\nfont-weight: 400;\ncolor: var(--muted);"} data-copy-label="Body small CSS">
                  Copy
                </button>
              </div>
            </div>
            <div className="ds-type-row">
              <div className="ds-type-sample" style={{ fontSize: "12.5px", color: "#7A88A3" }}>
                You may update this if operating from another premise.
              </div>
              <div className="ds-type-meta">
                <div><b>Helper / caption</b><span>12.5 · 400 · #7A88A3</span></div>
                <button type="button" className="ds-copy" data-copy={"font-size: 12.5px;\nfont-weight: 400;\ncolor: #7A88A3;"} data-copy-label="Helper CSS">
                  Copy
                </button>
              </div>
            </div>
            <div className="ds-type-row">
              <div className="ds-type-sample" style={{ fontSize: "10.5px", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase", color: "#8492AC" }}>
                Country of operation
              </div>
              <div className="ds-type-meta">
                <div><b>Label / eyebrow</b><span>10.5 · 700 · +1 · uppercase</span></div>
                <button type="button" className="ds-copy" data-copy={"font-size: 10.5px;\nfont-weight: 700;\nletter-spacing: 1px;\ntext-transform: uppercase;\ncolor: #8492AC;"} data-copy-label="Label CSS">
                  Copy
                </button>
              </div>
            </div>
            <div className="ds-type-row">
              <div className="ds-type-sample" style={{ fontFamily: "ui-monospace,'SF Mono','Cascadia Mono',Consolas,monospace", fontSize: "17px", fontWeight: "700", letterSpacing: "1px" }}>
                KYB_794021
              </div>
              <div className="ds-type-meta">
                <div><b>Reference (mono)</b><span>17 · 700 · +1 · system mono</span></div>
                <button type="button" className="ds-copy" data-copy={"font-family: ui-monospace, \"SF Mono\", \"Cascadia Mono\", Consolas, monospace;\nfont-size: 17px;\nfont-weight: 700;\nletter-spacing: 1px;"} data-copy-label="Mono CSS">
                  Copy
                </button>
              </div>
            </div>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>Headlines are <strong>sentence case</strong> and phrased as a question or instruction (“Confirm business profile”).</li>
                <li>Tighten letter-spacing as size grows; labels go the other way (uppercase, +1).</li>
                <li>Keep subheads to one or two lines. If it needs more, it belongs in a helper or a card.</li>
                <li>Use the mono style only for identifiers people copy or read back (references, registration numbers).</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>The stack is <code>var(--font)</code>: Creato Display, then system UI fallbacks.</li>
                <li>
                  Ready-made classes:
                  {" "}
                  <code>.headline</code>
                  ,
                  {" "}
                  <code>.subhead</code>
                  ,
                  {" "}
                  <code>.modal-title</code>
                  ,
                  {" "}
                  <code>.modal-text</code>
                  ,
                  {" "}
                  <code>.field-label</code>
                  ,
                  {" "}
                  <code>.helper</code>
                  .
                </li>
                <li>Font files exist for 100–900. Stick to 400 / 500 / 700 / 800; 600 is rendered by the browser, not the font.</li>
                <li>Inputs use 16px on phones (≤520px) so iOS doesn’t zoom on focus.</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="spacing">
          <span className="ds-sec-eyebrow">Foundations</span>
          {" "}
          <h2>Spacing &amp; grid</h2>
          <p className="ds-lead">
            Spacing follows a loose 4px rhythm. Desktop pairs a fixed sidebar with a single centred content column; mobile is one column with a 16px gutter.
          </p>
          <h3 className="ds-sub">Layout</h3>
          <div className="ds-layout">
            <div>
              <div className="ds-layout-fig">
                <div className="ds-layout-side"><span>Sidebar · 424px</span><span>Stepper + art</span></div>
                <div className="ds-layout-body">
                  <div className="ds-layout-col">Content column · 620px (<code style={{ fontSize: "10px" }}>--col</code>) · 2 cols, 16px gap</div>
                  <div className="ds-layout-bar">Docked action bar</div>
                </div>
              </div>
              <p className="ds-lead" style={{ fontSize: "13px" }}>
                Desktop: fixed 424px sidebar (320px under 1120px), 56px page padding, 620px content column.
              </p>
            </div>
            <div>
              <div className="ds-phone-fig">
                <i className="p-bar">App bar · 60</i>
                {" "}
                <i className="p-prog">Progress header</i>
                {" "}
                <i className="p-body">16px gutters</i>
                {" "}
                <i className="p-act">Bottom actions</i>
              </div>
              <p className="ds-lead" style={{ fontSize: "13px", textAlign: "center" }}>Mobile (≤520px): 390 × 844 reference frame.</p>
            </div>
          </div>
          <h3 className="ds-sub">Spacing scale</h3>
          <table className="ds-table">
            <thead><tr><th>Token</th><th>Value</th><th style={{ width: "40%" }}>Scale</th><th>Typical use</th></tr></thead>
            <tbody>
              <tr>
                <td>space-1</td>
                <td>4px</td>
                <td><span className="ds-space-bar" style={{ width: "4px" }}></span></td>
                <td>Icon-to-text nudge, tight chip gaps</td>
              </tr>
              <tr>
                <td>space-2</td>
                <td>8px</td>
                <td><span className="ds-space-bar" style={{ width: "8px" }}></span></td>
                <td>Pill and chip gaps, button icon gap</td>
              </tr>
              <tr>
                <td>space-3</td>
                <td>12px</td>
                <td><span className="ds-space-bar" style={{ width: "12px" }}></span></td>
                <td>Card inner gaps, stat tile gaps</td>
              </tr>
              <tr>
                <td>space-4</td>
                <td>16px</td>
                <td><span className="ds-space-bar" style={{ width: "16px" }}></span></td>
                <td>Field column gap, mobile gutter</td>
              </tr>
              <tr><td>space-5</td><td>18px</td><td><span className="ds-space-bar" style={{ width: "18px" }}></span></td><td>Field row gap</td></tr>
              <tr>
                <td>space-6</td>
                <td>24px</td>
                <td><span className="ds-space-bar" style={{ width: "24px" }}></span></td>
                <td>Block spacing, dialog padding</td>
              </tr>
              <tr><td>space-7</td><td>30px</td><td><span className="ds-space-bar" style={{ width: "30px" }}></span></td><td>Subhead → form</td></tr>
              <tr><td>space-8</td><td>56px</td><td><span className="ds-space-bar" style={{ width: "56px" }}></span></td><td>Desktop page padding</td></tr>
            </tbody>
          </table>
          <h3 className="ds-sub">Breakpoints</h3>
          <table className="ds-table">
            <thead><tr><th>Width</th><th>What changes</th></tr></thead>
            <tbody>
              <tr><td>&gt; 1120px</td><td>Full layout: 424px sidebar, centred logo, content column centred in the white pane</td></tr>
              <tr><td>≤ 1120px</td><td>Sidebar narrows to 320px; logo and sign-in stack above the content</td></tr>
              <tr><td>≤ 860px</td><td>Sidebar moves to the top, stepper scrolls horizontally, illustration hidden</td></tr>
              <tr><td>≤ 640px</td><td>Two-column grids stack; routing and stat tiles go single column</td></tr>
              <tr><td>≤ 520px</td><td>Mobile layout: app bar, circular progress header, bottom action bar, bottom-sheet dialogs</td></tr>
            </tbody>
          </table>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>Design desktop at <strong>1440 × 900</strong> and mobile at <strong>390 × 844</strong>.</li>
                <li>Group related fields in pairs on desktop; the second column collapses on mobile, so never rely on side-by-side meaning.</li>
                <li>Leave ~96px at the bottom of long steps so the docked bar never covers the last field.</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>
                  Two-up form layout:
                  {" "}
                  <code>.field-grid</code>
                  {" "}
                  (grid,
                  {" "}
                  <code>gap: 18px 16px</code>
                  ). Span a field with
                  {" "}
                  <code>grid-column: 1 / -1</code>
                  .
                </li>
                <li>Spacing names above are for communication; the CSS uses literal values.</li>
                <li>
                  Mobile rules live in
                  {" "}
                  <code>kyb-flow-mobile.css</code>
                  {" "}
                  and
                  {" "}
                  <code>dashboard-mobile.css</code>
                  {" "}
                  under
                  {" "}
                  <code>@media (max-width: 520px)</code>
                  .
                </li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="radius">
          <span className="ds-sec-eyebrow">Foundations</span>
          {" "}
          <h2>Corner radius</h2>
          <p className="ds-lead">
            Radius grows with the size of the surface: small controls are gently rounded, cards and dialogs softer, status elements fully round.
          </p>
          <table className="ds-table" style={{ marginTop: "20px" }}>
            <thead><tr><th>Radius</th><th>Preview</th><th>Used on</th></tr></thead>
            <tbody>
              <tr>
                <td>5px</td>
                <td><span className="ds-radius-demo" style={{ display: "block", borderRadius: "5px" }}></span></td>
                <td>Document chips, country badges</td>
              </tr>
              <tr>
                <td>8px</td>
                <td><span className="ds-radius-demo" style={{ display: "block", borderRadius: "8px" }}></span></td>
                <td>Small buttons (KYC actions, danger), dialog close, wizard tab</td>
              </tr>
              <tr>
                <td>9px</td>
                <td><span className="ds-radius-demo" style={{ display: "block", borderRadius: "9px" }}></span></td>
                <td>Primary &amp; secondary buttons, upload, icon buttons</td>
              </tr>
              <tr>
                <td>10px</td>
                <td><span className="ds-radius-demo" style={{ display: "block", borderRadius: "10px" }}></span></td>
                <td>Inputs, selects, menu trigger</td>
              </tr>
              <tr>
                <td>12px</td>
                <td><span className="ds-radius-demo" style={{ display: "block", borderRadius: "12px" }}></span></td>
                <td>Document rows, dashed add button, mobile buttons</td>
              </tr>
              <tr>
                <td>14px</td>
                <td><span className="ds-radius-demo" style={{ display: "block", borderRadius: "14px" }}></span></td>
                <td>Cards, stat tiles, popover menus</td>
              </tr>
              <tr>
                <td>20px</td>
                <td><span className="ds-radius-demo" style={{ display: "block", borderRadius: "20px" }}></span></td>
                <td>Dialogs, mobile progress header</td>
              </tr>
              <tr>
                <td>999px</td>
                <td><span className="ds-radius-demo" style={{ display: "block", borderRadius: "999px" }}></span></td>
                <td>Option pills, status chips, eyebrow tags</td>
              </tr>
            </tbody>
          </table>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>Nested elements use a smaller radius than their container (card 14 → input 10 → chip 5).</li>
                <li>Fully round shapes signal <em>status or choice</em>; don’t use them for primary buttons.</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul><li>Bottom sheets on mobile use <code>24px 24px 0 0</code>.</li><li>Buttons grow to 12px on mobile to match their 50px height.</li></ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="shadows">
          <span className="ds-sec-eyebrow">Foundations</span>
          {" "}
          <h2>Shadows</h2>
          <p className="ds-lead">
            Shadows are soft and navy-tinted, with blue glows reserved for primary actions. Click a card to copy its
            {" "}
            <code>box-shadow</code>
            .
          </p>
          <div className="ds-shadow-grid" style={{ marginTop: "20px" }}>
            <button type="button" className="ds-shadow-card" style={{ boxShadow: "0 6px 18px rgba(0,146,255,.28)" }} data-copy="box-shadow: 0 6px 18px rgba(0, 146, 255, .28);" data-copy-label="Primary button shadow">
              <div><b>Primary button</b><br /><span>Blue glow under the main action</span></div>
              <code>0 6px 18px rgba(0,146,255,.28)</code>
            </button>
            {" "}
            <button type="button" className="ds-shadow-card" style={{ boxShadow: "0 1px 2px rgba(16,40,80,.04),0 8px 20px -12px rgba(16,40,80,.16)", border: "1px solid var(--line)" }} data-copy="box-shadow: 0 1px 2px rgba(16, 40, 80, .04), 0 8px 20px -12px rgba(16, 40, 80, .16);" data-copy-label="Raised card shadow">
              <div><b>Raised card</b><br /><span>Registry banner, feature cards</span></div>
              <code>0 1px 2px rgba(16,40,80,.04), 0 8px 20px -12px rgba(16,40,80,.16)</code>
            </button>
            {" "}
            <button type="button" className="ds-shadow-card" style={{ boxShadow: "0 8px 20px -14px rgba(16,40,80,.3)", border: "1px solid #D5DFEC" }} data-copy="box-shadow: 0 8px 20px -14px rgba(16, 40, 80, .3);" data-copy-label="Card hover shadow">
              <div><b>Card hover</b><br /><span>Stat tiles and rows on hover</span></div>
              <code>0 8px 20px -14px rgba(16,40,80,.3)</code>
            </button>
            {" "}
            <button type="button" className="ds-shadow-card" style={{ boxShadow: "0 12px 32px rgba(11,31,63,.14)", border: "1.5px solid var(--line)" }} data-copy="box-shadow: 0 12px 32px rgba(11, 31, 63, .14);" data-copy-label="Popover shadow">
              <div><b>Popover</b><br /><span>Menus and dropdowns</span></div>
              <code>0 12px 32px rgba(11,31,63,.14)</code>
            </button>
            {" "}
            <button type="button" className="ds-shadow-card" style={{ boxShadow: "0 24px 70px rgba(11,31,63,.26)" }} data-copy="box-shadow: 0 24px 70px rgba(11, 31, 63, .26);" data-copy-label="Dialog shadow">
              <div><b>Dialog</b><br /><span>Modals over the veil</span></div>
              <code>0 24px 70px rgba(11,31,63,.26)</code>
            </button>
            {" "}
            <button type="button" className="ds-shadow-card" style={{ boxShadow: "0 -8px 26px rgba(16,40,80,.08)", border: "1px solid var(--line)" }} data-copy="box-shadow: 0 -8px 26px rgba(16, 40, 80, .08);" data-copy-label="Docked bar shadow">
              <div><b>Docked bar</b><br /><span>Casts upward over content</span></div>
              <code>0 -8px 26px rgba(16,40,80,.08)</code>
            </button>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>Most surfaces are separated by a 1–1.5px <strong>line</strong>, not a shadow. Shadows mean “floating” or “interactive”.</li>
                <li>Only the primary action gets a coloured shadow.</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>Focus is a shadow ring, not an outline: <code>0 0 0 3px rgba(0,146,255,.14)</code> on inputs, <code>.22</code> on buttons.</li>
                <li>Negative spread (e.g. <code>-14px</code>) keeps hover shadows tucked under the element.</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="icons">
          <span className="ds-sec-eyebrow">Foundations</span>
          {" "}
          <h2>Icons</h2>
          <p className="ds-lead">
            Outline icons on a 24 × 24 grid, round caps and joins,
            {" "}
            <code>stroke="currentColor"</code>
            {" "}
            so they inherit text colour. Click any icon to copy its SVG.
          </p>
          <div className="ds-icons" id="dsIcons" style={{ marginTop: "20px" }}><IconGallery onCopied={onIconCopied} /></div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>Render at 16px in buttons and chips, 18–20px in tiles, 24px standalone.</li>
                <li>Stroke 1.8–2 for UI icons; go to 2.4–2.6 for tiny checks so they stay crisp.</li>
                <li>Icons support a label. Icon-only buttons need a tooltip and an accessible name.</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>Icons are inline SVG, no sprite or icon font. Size them with CSS width/height on the <code>svg</code>.</li>
                <li>Decorative icons get <code>aria-hidden="true"</code>; icon-only buttons get <code>aria-label</code>.</li>
                <li>The set lives in <code>design-system.js</code> (<code>ICONS</code>) if you need the full list.</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="motion">
          <span className="ds-sec-eyebrow">Foundations</span>
          {" "}
          <h2>Motion</h2>
          <p className="ds-lead">
            Motion confirms an action or shows progress. It is quick, never decorative for its own sake, and always respects reduced-motion settings.
          </p>
          <table className="ds-table" style={{ marginTop: "20px" }}>
            <thead><tr><th>Pattern</th><th>Duration</th><th>Easing</th><th>Where</th></tr></thead>
            <tbody>
              <tr><td>Hover / colour</td><td>150–180ms</td><td><code>ease</code></td><td>Buttons, inputs, rows</td></tr>
              <tr><td>Dialog in</td><td>240–280ms</td><td><code>cubic-bezier(.34, 1.4, .64, 1)</code></td><td>Modal card (slight overshoot)</td></tr>
              <tr><td>Bottom sheet</td><td>340ms</td><td><code>cubic-bezier(.2, .85, .25, 1)</code></td><td>Mobile dialogs slide up</td></tr>
              <tr><td>Progress</td><td>500–700ms</td><td><code>cubic-bezier(.3, .8, .3, 1)</code></td><td>Rings, meters, share bars</td></tr>
              <tr><td>Success</td><td>~1.5s once</td><td>custom keyframes</td><td>Check draw, confetti on submit</td></tr>
            </tbody>
          </table>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul><li>Celebrate once, at submission. Everywhere else, motion should be barely noticed.</li></ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>
                  Loops (scanner, pulse, confetti) are switched off under
                  {" "}
                  <code>@media (prefers-reduced-motion: reduce)</code>
                  . Add new animations to that block.
                </li>
              </ul>
            </div>
          </div>
        </section>
        {/* ═══════════════════════ COMPONENTS ═══════════════════════ */}
        <section className="ds-section" id="buttons" data-kind="component">
          <span className="ds-sec-eyebrow">Components</span>
          {" "}
          <h2>Buttons</h2>
          <p className="ds-lead">Buttons move people forward. Each screen has one primary button; everything else steps down in weight.</p>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Primary</h3><p>The next step or main action. Default, hover, disabled.</p></div>
              <div className="ds-classes"><code>.btn-continue</code></div>
            </div>
            <DsExample className="ds-example" index={0}>
              <button type="button" className="btn-continue">
                Continue
                {" "}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14" />
                  <path d="m13 6 6 6-6 6" />
                </svg>
              </button>
              {" "}
              <button type="button" className="btn-continue ds-hover">
                Continue
                {" "}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14" />
                  <path d="m13 6 6 6-6 6" />
                </svg>
              </button>
              {" "}
              <button type="button" className="btn-continue" disabled>
                Continue
                {" "}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14" />
                  <path d="m13 6 6 6-6 6" />
                </svg>
              </button>
            </DsExample>
          </div>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Secondary &amp; tertiary</h3><p>Outlined secondary, text-only back, quiet “Finish later”.</p></div>
              <div className="ds-classes"><code>.btn-secondary</code><code>.btn-back</code><code>.btn-later</code></div>
            </div>
            <DsExample className="ds-example" index={1}>
              <button type="button" className="btn-secondary">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 12a9 9 0 1 0 3-6.7" />
                  <path d="M3 4v5h5" />
                </svg>
                {" "}
                Start again
              </button>
              {" "}
              <button type="button" className="btn-back">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5" />
                  <path d="m11 18-6-6 6-6" />
                </svg>
                {" "}
                Back
              </button>
              {" "}
              <button type="button" className="btn-later">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                {" "}
                <span>Finish later</span>
              </button>
            </DsExample>
          </div>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Utility &amp; destructive</h3><p>Compact actions inside cards and rows.</p></div>
              <div className="ds-classes"><code>.btn-upload</code><code>.btn-kyc-action</code><code>.btn-danger-confirm</code><code>.icon-btn</code></div>
            </div>
            <DsExample className="ds-example" index={2}>
              <button type="button" className="btn-upload">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 15.6V4.2" />
                  <path d="m7.8 8.4 4.2-4.2 4.2 4.2" />
                  <path d="M4.6 15.2v3.2a2 2 0 0 0 2 2h10.8a2 2 0 0 0 2-2v-3.2" />
                </svg>
                Upload
              </button>
              {" "}
              <button type="button" className="btn-kyc-action">
                <span>KYC Actions</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="kyc-chevron-icon">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              {" "}
              <button type="button" className="btn-danger-confirm">Remove Person</button>
              {" "}
              <button type="button" className="icon-btn" title="Re-upload" aria-label="Re-upload">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.4 12a8.4 8.4 0 1 1-2.5-5.9" />
                  <path d="M20.4 4.4V10h-5.6" />
                </svg>
              </button>
              {" "}
              <button type="button" className="icon-btn icon-btn--danger" title="Remove" aria-label="Remove">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4.2 6.4h15.6" />
                  <path d="M9.6 6.4V5a1.6 1.6 0 0 1 1.6-1.6h1.6A1.6 1.6 0 0 1 14.4 5v1.4" />
                  <path d="m6.6 6.4.9 12.4a2 2 0 0 0 2 1.8h5a2 2 0 0 0 2-1.8l.9-12.4" />
                </svg>
              </button>
            </DsExample>
          </div>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Add &amp; link buttons</h3><p>Dashed “add” container and the inline “not listed?” link.</p></div>
              <div className="ds-classes"><code>.btn-add-beneficiary</code><code>.manual-link-btn</code></div>
            </div>
            <DsExample className="ds-example ds-example--stack" index={3}>
              <button type="button" className="btn-add-beneficiary">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                {" "}
                <span>Add Beneficiary</span>
              </button>
              {" "}
              <div className="manual-link-wrap">
                <span className="manual-link-line"></span>
                {" "}
                <button type="button" className="manual-link-btn">
                  Company not listed?
                  {" "}
                  <span className="manual-link-cta">
                    Enter details manually
                    {" "}
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14" />
                      <path d="m13 6 6 6-6 6" />
                    </svg>
                  </span>
                </button>
                {" "}
                <span className="manual-link-line"></span>
              </div>
            </DsExample>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>
                  Labels are verbs:
                  {" "}
                  <em>Continue, Upload, Submit Application</em>
                  . Forward buttons carry a trailing arrow; back buttons a leading one.
                </li>
                <li>Disabled primary buttons stay visible so people know what’s next; explain why nearby when it isn’t obvious.</li>
                <li>Destructive actions always sit behind a confirmation dialog.</li>
                <li>Heights: 46px desktop, 50px on mobile; minimum touch target 44px.</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>Always set <code>type="button"</code> unless it truly submits a form.</li>
                <li>Use the <code>disabled</code> attribute (styled via <code>.btn-continue:disabled</code>), not a class.</li>
                <li><code>.btn-later</code> is injected next to every Continue by <code>injectFinishLater()</code> in <code>kyb-flow.js</code>.</li>
                <li>Icon-only buttons need <code>aria-label</code> and <code>title</code>.</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="inputs" data-kind="component">
          <span className="ds-sec-eyebrow">Components</span>
          {" "}
          <h2>Input fields</h2>
          <p className="ds-lead">Label above, field below, optional helper underneath. Fields are calm at rest and clearly blue when focused.</p>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Text input</h3><p>Default, hover, focus.</p></div>
              <div className="ds-classes"><code>.field</code><code>.field-label</code><code>.input</code></div>
            </div>
            <DsExample className="ds-example ds-example--wide" index={4}>
              <div className="field-grid">
                <p className="field">
                  <label className="field-label" htmlFor="dsIn1">Business legal name</label>
                  {" "}
                  <input className="input" id="dsIn1" type="text" placeholder="Northbridge Payments Ltd" />
                </p>
                <p className="field">
                  <label className="field-label" htmlFor="dsIn2">Company registration number</label>
                  {" "}
                  <input className="input ds-focus" id="dsIn2" type="text" defaultValue="08291048" />
                </p>
              </div>
            </DsExample>
          </div>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Select, read-only &amp; helper</h3><p>Native select with chevron, verified read-only value, helper text.</p></div>
              <div className="ds-classes"><code>.select-wrap</code><code>.select-chevron</code><code>.helper</code></div>
            </div>
            <DsExample className="ds-example ds-example--wide" index={5}>
              <div className="field-grid">
                <p className="field">
                  <label className="field-label" htmlFor="dsSel">Industry sector</label>
                  {" "}
                  <span className="select-wrap">
                    <select className="input" id="dsSel" defaultValue="Financial Technology & Payments">
                      <option>Financial Technology &amp; Payments</option>
                      <option>Software &amp; IT Services</option>
                    </select>
                    {" "}
                    <svg className="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </span>
                </p>
                <p className="field">
                  <label className="field-label" htmlFor="dsRo">Registered legal name</label>
                  {" "}
                  <input className="input" id="dsRo" type="text" defaultValue="Northbridge Payments Ltd" readOnly style={{ background: "#F9FAFD" }} />
                </p>
                <p className="field" style={{ gridColumn: "1 / -1" }}>
                  <label className="field-label" htmlFor="dsAddr">Registered office address</label>
                  {" "}
                  <input className="input" id="dsAddr" type="text" defaultValue="14 Bishopsgate, London, EC2N 4AG, United Kingdom" />
                  {" "}
                  <span className="helper">You may update this if operating from another premise — acceptable without penalty.</span>
                </p>
              </div>
            </DsExample>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>Labels are short, uppercase and always visible. Placeholders show an example, never the label.</li>
                <li>Registry-verified values are read-only on a subtle fill so people see they came from official records.</li>
                <li>Use the helper line to explain consequences (“acceptable without penalty”), not to repeat the label.</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>Always pair <code>label[for]</code> with the input <code>id</code>.</li>
                <li>
                  Selects keep the native element for accessibility;
                  {" "}
                  <code>.select-wrap</code>
                  {" "}
                  hides the OS arrow and draws
                  {" "}
                  <code>.select-chevron</code>
                  .
                </li>
                <li>Height is 46px, border 1.6px <code>var(--line)</code>, radius 10px; focus adds a blue ring.</li>
                <li>Use <code>type="email"</code>, <code>type="url"</code>, <code>type="number"</code> so phones show the right keyboard.</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="country" data-kind="component">
          <span className="ds-sec-eyebrow">Components</span>
          {" "}
          <h2>Country selector</h2>
          <p className="ds-lead">
            A searchable combobox that shows the flag, the provider badge, and the routing it configures once a country is chosen.
          </p>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Trigger &amp; options</h3><p>Closed trigger with a chosen country, and two list options (selected + default).</p></div>
              <div className="ds-classes"><code>.combo</code><code>.country-combo-btn</code><code>.country-opt</code></div>
            </div>
            <DsExample className="ds-example ds-example--wide ds-example--stack" index={6}>
              <div className="combo country-combo">
                <button type="button" className="combo-btn country-combo-btn" aria-haspopup="listbox" aria-expanded="false">
                  <span className="country-combo-lead">
                    <svg className="flag-svg" viewBox="0 0 60 40">
                      <clipPath><rect width="60" height="40" rx="4" /></clipPath>
                      <g clipPath="url(#f-gb-22)">
                        <rect width="60" height="40" fill="#012169" />
                        <path d="M0 0 L60 40 M60 0 L0 40" stroke="#fff" strokeWidth="8" />
                        <path d="M0 0 L60 40 M60 0 L0 40" stroke="#C8102E" strokeWidth="4" />
                        <path d="M30 0 v40 M0 20 h60" stroke="#fff" strokeWidth="12" />
                        <path d="M30 0 v40 M0 20 h60" stroke="#C8102E" strokeWidth="7" />
                      </g>
                    </svg>
                  </span>
                  {" "}
                  <span className="combo-value">
                    <span className="country-combo-name">United Kingdom</span>
                    {" "}
                    <span className="badge country-combo-badge">SUMSUB</span>
                  </span>
                  {" "}
                  <svg className="combo-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
              </div>
              <ul className="combo-list country-list" role="listbox" style={{ maxHeight: "none" }}>
                <li className="combo-opt country-opt is-selected is-active" role="option" data-code="GB" aria-selected="true">
                  <span className="country-opt-flag">
                    <svg className="flag-svg" viewBox="0 0 60 40">
                      <clipPath id="f-gb-11"><rect width="60" height="40" rx="4" /></clipPath>
                      <g clipPath="url(#f-gb-11)">
                        <rect width="60" height="40" fill="#012169" />
                        <path d="M0 0 L60 40 M60 0 L0 40" stroke="#fff" strokeWidth="8" />
                        <path d="M0 0 L60 40 M60 0 L0 40" stroke="#C8102E" strokeWidth="4" />
                        <path d="M30 0 v40 M0 20 h60" stroke="#fff" strokeWidth="12" />
                        <path d="M30 0 v40 M0 20 h60" stroke="#C8102E" strokeWidth="7" />
                      </g>
                    </svg>
                  </span>
                  {" "}
                  <span className="country-opt-body">
                    <span className="country-opt-name">United Kingdom <span className="country-opt-code">GB</span></span>
                    {" "}
                    <span className="country-opt-sub">Registry via Sumsub · ID checks via Sumsub</span>
                  </span>
                  {" "}
                  <span className="badge country-opt-badge">SUMSUB</span>
                  {" "}
                  <svg className="country-opt-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </li>
                <li className="combo-opt country-opt" role="option" data-code="US" aria-selected="false">
                  <span className="country-opt-flag">
                    <svg className="flag-svg" viewBox="0 0 60 40">
                      <clipPath id="f-us-12"><rect width="60" height="40" rx="4" /></clipPath>
                      <g clipPath="url(#f-us-12)">
                        <rect width="60" height="40" fill="#B22234" />
                        <rect y="3.08" width="60" height="3.08" fill="#fff" />
                        <rect y="9.24" width="60" height="3.08" fill="#fff" />
                        <rect y="15.4" width="60" height="3.08" fill="#fff" />
                        <rect y="21.56" width="60" height="3.08" fill="#fff" />
                        <rect y="27.72" width="60" height="3.08" fill="#fff" />
                        <rect y="33.88" width="60" height="3.08" fill="#fff" />
                        <rect width="25" height="21.54" fill="#3C3B6E" />
                        <circle cx="5" cy="4" r="1" fill="#fff" />
                        <circle cx="12" cy="4" r="1" fill="#fff" />
                        <circle cx="19" cy="4" r="1" fill="#fff" />
                        <circle cx="8.5" cy="10" r="1" fill="#fff" />
                        <circle cx="15.5" cy="10" r="1" fill="#fff" />
                        <circle cx="5" cy="16" r="1" fill="#fff" />
                        <circle cx="12" cy="16" r="1" fill="#fff" />
                        <circle cx="19" cy="16" r="1" fill="#fff" />
                      </g>
                    </svg>
                  </span>
                  {" "}
                  <span className="country-opt-body">
                    <span className="country-opt-name">United States <span className="country-opt-code">US</span></span>
                    {" "}
                    <span className="country-opt-sub">No registration number · Search by EIN or name</span>
                  </span>
                  {" "}
                  <span className="badge country-opt-badge">SUMSUB</span>
                  {" "}
                  <svg className="country-opt-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </li>
              </ul>
            </DsExample>
          </div>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Routing preview</h3><p>Shown under the selector once a country is picked.</p></div>
              <div className="ds-classes"><code>.country-routing</code></div>
            </div>
            <DsExample className="ds-example ds-example--wide" index={7}>
              <div className="country-routing" id="countryRouting">
                <div className="country-routing-item">
                  <span className="country-routing-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 21h18" />
                      <path d="M6 18v-7" />
                      <path d="M10 18v-7" />
                      <path d="M14 18v-7" />
                      <path d="M18 18v-7" />
                      <path d="m12 3 8 5H4z" />
                    </svg>
                  </span>
                  {" "}
                  <span className="country-routing-text">
                    <span className="country-routing-k">Business registry</span>
                    {" "}
                    <span className="country-routing-v" id="routeRegistry">Sumsub</span>
                  </span>
                </div>
                <div className="country-routing-item">
                  <span className="country-routing-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="5" width="18" height="14" rx="2.5" />
                      <circle cx="9" cy="11" r="2.2" />
                      <path d="M5.8 16c.6-1.5 1.8-2.3 3.2-2.3s2.6.8 3.2 2.3" />
                      <path d="M15 10h3" />
                      <path d="M15 13.5h3" />
                    </svg>
                  </span>
                  {" "}
                  <span className="country-routing-text">
                    <span className="country-routing-k">Identity checks</span>
                    {" "}
                    <span className="country-routing-v" id="routeIdentity">Sumsub</span>
                  </span>
                </div>
                <div className="country-routing-item">
                  <span className="country-routing-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                      <path d="M14 3v5h5" />
                      <path d="M9 13h6" />
                      <path d="M9 17h4" />
                    </svg>
                  </span>
                  {" "}
                  <span className="country-routing-text">
                    <span className="country-routing-k">Registration no.</span>
                    {" "}
                    <span className="country-routing-v" id="routeRegNo">Required</span>
                  </span>
                </div>
              </div>
            </DsExample>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>The subtitle under each country explains <em>what changes</em> (registry and ID provider), so the choice feels informed.</li>
                <li>Continue stays disabled until a country is picked.</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>
                  Options are rendered by
                  {" "}
                  <code>renderCountries()</code>
                  {" "}
                  from the
                  {" "}
                  <code>COUNTRIES</code>
                  {" "}
                  array in
                  {" "}
                  <code>kyb-flow.js</code>
                  . Add a country there, not in HTML.
                </li>
                <li>Keyboard: ↑/↓ move, Enter selects, Esc closes; the list uses <code>role="listbox"</code> / <code>role="option"</code>.</li>
                <li>Flags come from <code>flagSvg(code)</code>, which gives every copy a unique clipPath id.</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="options" data-kind="component">
          <span className="ds-sec-eyebrow">Components</span>
          {" "}
          <h2>Option pills</h2>
          <p className="ds-lead">Radio choices styled as pills, used for short compliance answers. The whole pill is the tap target.</p>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Pill group</h3><p>Try clicking. It’s a real radio group.</p></div>
              <div className="ds-classes"><code>.pill-group</code><code>.pill</code></div>
            </div>
            <DsExample className="ds-example ds-example--stack" index={8}>
              <div className="field form-section">
                <span className="field-label">4. Expected monthly transaction volume</span>
                {" "}
                <div className="pill-group">
                  <label className="pill"><input type="radio" name="dsVolume" defaultValue="Under $10K" /><span>Under $10K</span></label>
                  {" "}
                  <label className="pill"><input type="radio" name="dsVolume" defaultValue="$10K-$100K" defaultChecked /><span>$10K – $100K</span></label>
                  {" "}
                  <label className="pill"><input type="radio" name="dsVolume" defaultValue="$100K-$500K" /><span>$100K – $500K</span></label>
                  {" "}
                  <label className="pill"><input type="radio" name="dsVolume" defaultValue="Over $500K" /><span>Over $500K</span></label>
                </div>
              </div>
            </DsExample>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>Up to ~5 short options. Longer lists or long labels belong in a select.</li>
                <li>Yes/No answers spell out the meaning: “No — Clean regulatory history”.</li>
                <li>On mobile pills become full-width rows (two across for short answers).</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>The input is visually hidden but focusable; the selected style uses <code>.pill:has(input:checked)</code>.</li>
                <li>Give each group a unique <code>name</code>. Keyboard arrow keys work natively.</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="badges" data-kind="component">
          <span className="ds-sec-eyebrow">Components</span>
          {" "}
          <h2>Badges &amp; chips</h2>
          <p className="ds-lead">Small, non-interactive labels for status and metadata.</p>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>KYC status</h3><p>Chips in the card header; pills in the card footer.</p></div>
              <div className="ds-classes"><code>.card-chip</code><code>.status-pill</code></div>
            </div>
            <DsExample className="ds-example" index={9}>
              <span className="card-chip chip-approved"><span className="chip-dot"></span>Verified</span>
              {" "}
              <span className="card-chip chip-progress"><span className="chip-dot"></span>In Progress</span>
              {" "}
              <span className="card-chip chip-notstarted"><span className="chip-dot"></span>Not Started</span>
              {" "}
              <span className="card-chip chip-share">40%</span>
              {" "}
              <span className="status-pill pill-approved">Verified</span>
              {" "}
              <span className="status-pill pill-progress">In Progress</span>
              {" "}
              <span className="status-pill pill-notstarted">Not Started</span>
            </DsExample>
          </div>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Metadata &amp; provider</h3><p>File type, required/optional, provider badge, live indicator.</p></div>
              <div className="ds-classes"><code>.chip</code><code>.badge</code><code>.active-rail-badge</code></div>
            </div>
            <DsExample className="ds-example" index={10}>
              <span className="chip chip--type">PDF, JPG</span>
              {" "}
              <span className="chip chip--required">Required</span>
              {" "}
              <span className="chip chip--optional">Optional</span>
              {" "}
              <span className="badge">SUMSUB</span>
              {" "}
              <span className="active-rail-badge"><span className="pulse-ring"></span>Live</span>
            </DsExample>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>Status uses a fixed trio: <strong>green</strong> verified, <strong>amber</strong> in progress, <strong>grey</strong> not started.</li>
                <li>Keep chip text to one or two words.</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>
                  KYC state maps:
                  {" "}
                  <code>approved → chip-approved</code>
                  ,
                  {" "}
                  <code>in_progress → chip-progress</code>
                  ,
                  {" "}
                  <code>not_started → chip-notstarted</code>
                  .
                </li>
                <li>Chips aren’t focusable; if it needs a click, use a button.</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="cards" data-kind="component">
          <span className="ds-sec-eyebrow">Components</span>
          {" "}
          <h2>Cards</h2>
          <p className="ds-lead">Bordered white surfaces that group information. They lift on hover only when they’re interactive.</p>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Registry banner</h3><p>Shows which official registry is connected.</p></div>
              <div className="ds-classes"><code>.active-rail-strip</code></div>
            </div>
            <DsExample className="ds-example ds-example--wide" index={11}>
              <div className="active-rail-strip">
                <div className="active-rail-info">
                  <span className="active-rail-icon-wrap">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="rail-bank-icon">
                      <path d="M3 21h18" />
                      <path d="M6 18v-7" />
                      <path d="M10 18v-7" />
                      <path d="M14 18v-7" />
                      <path d="M18 18v-7" />
                      <path d="m12 3 8 5H4z" />
                    </svg>
                    {" "}
                    <span className="active-rail-flag" id="lookupRailFlag">
                      <svg className="flag-svg" viewBox="0 0 60 40">
                        <clipPath id="f-gb-13"><rect width="60" height="40" rx="4" /></clipPath>
                        <g clipPath="url(#f-gb-13)">
                          <rect width="60" height="40" fill="#012169" />
                          <path d="M0 0 L60 40 M60 0 L0 40" stroke="#fff" strokeWidth="8" />
                          <path d="M0 0 L60 40 M60 0 L0 40" stroke="#C8102E" strokeWidth="4" />
                          <path d="M30 0 v40 M0 20 h60" stroke="#fff" strokeWidth="12" />
                          <path d="M30 0 v40 M0 20 h60" stroke="#C8102E" strokeWidth="7" />
                        </g>
                      </svg>
                    </span>
                  </span>
                  {" "}
                  <div className="active-rail-text">
                    <span className="active-rail-sub"><span id="lookupProviderName">Sumsub Official Registrar</span></span>
                    {" "}
                    <span className="active-rail-title">
                      <span id="lookupRailCountry">United Kingdom</span>
                      {" "}
                      <span className="active-rail-sep"></span>
                      {" "}
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="5" y="11" width="14" height="10" rx="2" />
                        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                      </svg>
                      {" "}
                      Encrypted connection
                    </span>
                  </div>
                </div>
                {" "}
                <span className="active-rail-badge"><span className="pulse-ring"></span> Live</span>
              </div>
            </DsExample>
          </div>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Search result</h3><p>Selectable registry match with score and key facts.</p></div>
              <div className="ds-classes"><code>.card.result-card</code></div>
            </div>
            <DsExample className="ds-example ds-example--wide" index={12}>
              <label className="card result-card">
                <input type="radio" name="dsMatch" defaultValue="0" defaultChecked />
                {" "}
                <span className="card-icon result-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="4" y="3" width="16" height="18" rx="2" />
                    <path d="M9 7h1" />
                    <path d="M14 7h1" />
                    <path d="M9 11h1" />
                    <path d="M14 11h1" />
                    <path d="M10 21v-4h4v4" />
                  </svg>
                </span>
                {" "}
                <span className="card-body">
                  <span className="card-head">
                    <span className="card-title">Northbridge Payments Ltd</span>
                    {" "}
                    <span className="result-best">Best match</span>
                  </span>
                  {" "}
                  <span className="result-status">
                    <span className="result-active"><span className="result-active-dot"></span> Active</span>
                    {" "}
                    <span className="result-type">Private Limited Company</span>
                    {" "}
                    <span className="result-score"><span className="result-score-bar"><span style={{ width: "98%" }}></span></span> 98% match</span>
                  </span>
                  {" "}
                  <span className="result-meta">
                    <span className="result-meta-item">
                      <span className="result-meta-k">Reg. no.</span>
                      {" "}
                      <span className="result-meta-v result-meta-v--mono">08291048</span>
                    </span>
                    {" "}
                    <span className="result-meta-item">
                      <span className="result-meta-k">Sector</span>
                      {" "}
                      <span className="result-meta-v">Financial Technology &amp; Payment Rails</span>
                    </span>
                    {" "}
                    <span className="result-meta-item result-meta-item--wide">
                      <span className="result-meta-k">Registered address</span>
                      {" "}
                      <span className="result-meta-v">14 Bishopsgate, London, EC2N 4AG</span>
                    </span>
                  </span>
                </span>
                {" "}
                <span className="radio-circle" aria-hidden="true"></span>
              </label>
            </DsExample>
          </div>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Stat tiles</h3><p>Directors, shareholding meter, corporate entities.</p></div>
              <div className="ds-classes"><code>.own-stats</code><code>.own-stat</code></div>
            </div>
            <DsExample className="ds-example ds-example--wide" index={13}>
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
                  <span className="own-stat-value" id="dirStatValue">1 <span className="own-stat-unit">director</span></span>
                  {" "}
                  <span className="own-stat-note" id="dirStatNote">Board &amp; managing officers</span>
                </div>
                <div className="own-stat own-stat--share is-ok">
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
                  <span className="own-stat-value" id="ownTotalVal">75 <span className="own-stat-unit">% held</span></span>
                  {" "}
                  <span className="own-stat-meter" aria-hidden="true">
                    <span className="own-stat-meter-fill" id="ownTotalMeter" style={{ width: "75%" }}></span>
                    {" "}
                    <span className="own-stat-meter-mark" title="70% threshold"></span>
                  </span>
                  {" "}
                  <span className="own-stat-note" id="ownTotalNote">25% held by others</span>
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
                  <span className="own-stat-value" id="corpStatValue">1 <span className="own-stat-unit">entity</span></span>
                  {" "}
                  <span className="own-stat-note" id="corpStatNote">Holding &amp; parent entities</span>
                </div>
              </div>
            </DsExample>
          </div>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Application summary</h3><p>Review card at the final step.</p></div>
              <div className="ds-classes"><code>.rev-hero</code></div>
            </div>
            <DsExample className="ds-example ds-example--wide" index={14}>
              <div className="rev-hero" style={{ marginTop: "10px" }}>
                <div className="rev-hero-main">
                  <span className="rev-hero-eyebrow">Application summary</span>
                  {" "}
                  <span className="rev-hero-name" id="revHeroName">Northbridge Payments Ltd</span>
                  {" "}
                  <span className="rev-hero-meta">
                    <span className="rev-hero-chip" id="revHeroCountry">United Kingdom (GB)</span>
                    {" "}
                    <span className="rev-hero-dot"></span>
                    {" "}
                    <span id="revHeroRegNo">08291048</span>
                    {" "}
                    <span className="rev-hero-dot"></span>
                    {" "}
                    <span id="revHeroRails">Sumsub Rails</span>
                  </span>
                </div>
                <div className="rev-stats">
                  <span className="rev-stat">
                    <span className="rev-stat-v" id="revStatPeople">3</span>
                    {" "}
                    <span className="rev-stat-l">Individuals</span>
                  </span>
                  {" "}
                  <span className="rev-stat"><span className="rev-stat-v" id="revStatDocs">3/3</span> <span className="rev-stat-l">Documents</span></span>
                </div>
              </div>
            </DsExample>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>Cards use a 1.5px line and 14px radius. Add a shadow only when the card floats (popover) or is clickable (hover).</li>
                <li>Lead with the most important fact (the company name, the number), then supporting meta in label style.</li>
                <li>Selected cards get a blue border plus a filled radio, never colour alone.</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>
                  Result cards are
                  {" "}
                  <code>&lt;label&gt;</code>
                  {" "}
                  elements wrapping a radio, so the whole card selects. Built in
                  {" "}
                  <code>runRegistrySearch()</code>
                  .
                </li>
                <li>Stat tile values are set by <code>updateChecklist()</code>; the meter width is the total shareholding %.</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="person" data-kind="component">
          <span className="ds-sec-eyebrow">Components</span>
          {" "}
          <h2>Person card</h2>
          <p className="ds-lead">One card per director, shareholder or corporate entity: identity, editable contact details, KYC status and actions.</p>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Director with shareholding</h3><p>Verified state.</p></div>
              <div className="ds-classes"><code>.person-card-v3</code><code>.card-footer</code></div>
            </div>
            <DsExample className="ds-example" index={15}>
              <div className="people-demo">
                <div className="person-card-v3" data-person="p1">
                  <div className="person-header-row">
                    <div className="person-info">
                      <h3 className="person-name-title">Adebayo Okafor</h3>
                      <div className="person-sub-role">Director · United Kingdom</div>
                      <div className="person-chips-row">
                        <span className="card-chip chip-approved"><span className="chip-dot"></span> Verified</span>
                        {" "}
                        <span className="card-chip chip-share">40%</span>
                      </div>
                    </div>
                    {" "}
                    <button type="button" className="card-remove-btn person-remove" title="Remove person" aria-label="Remove person">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: "16px", height: "16px" }}>
                        <path d="M18 6 6 18M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <div className="person-body-fields">
                    <div className="card-field-row card-field-row--two-col">
                      <div className="card-field">
                        <label className="card-field-label">Email for KYC Link</label>
                        {" "}
                        <input className="input p-email-input" type="email" defaultValue="adebayo@meridian.ng" placeholder="name@company.com" />
                      </div>
                      <div className="card-field">
                        <label className="card-field-label">
                          Share %
                          {" "}
                          <button type="button" className="card-field-link p-share-remove">Not a shareholder?</button>
                        </label>
                        {" "}
                        <input className="input p-share-input" type="number" min="0" max="100" defaultValue="40" placeholder="0" />
                      </div>
                    </div>
                    <div className="card-field-row" style={{ marginTop: "14px" }}>
                      <div className="card-field" style={{ width: "100%" }}>
                        <label className="card-field-label">
                          Residential Address
                          {" "}
                          <span className="card-field-sublabel">(Google address or via proof of address)</span>
                        </label>
                        {" "}
                        <input className="input p-address-input" type="text" defaultValue="22 Victoria Island, Lagos, Nigeria" placeholder="Start typing address..." />
                      </div>
                    </div>
                  </div>
                  <div className="card-footer">
                    <div className="card-footer-left"><span className="status-pill pill-approved">Verified</span></div>
                    <div className="card-footer-right">
                      <span className="status-verified-text">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: "13px", height: "13px", display: "inline-block", verticalAlign: "-2px", marginRight: "4px" }}>
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        {" "}
                        Identity verified
                      </span>
                      {" "}
                      <div className="kyc-action-wrap">
                        <button type="button" className="btn-kyc-action" aria-expanded="false">
                          <span>KYC Actions</span>
                          {" "}
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="kyc-chevron-icon">
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </button>
                        {" "}
                        <div className="kyc-dropdown-menu" hidden>
                          <button type="button" className="kyc-dropdown-item" data-action="view-status">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                            {" "}
                            <span>View Verification Status</span>
                          </button>
                          {" "}
                          <button type="button" className="kyc-dropdown-item" data-action="send-verification">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M22 2 11 13" />
                              <path d="m22 2-7 20-4-9-9-4 20-7z" />
                            </svg>
                            {" "}
                            <span>Send Verification</span>
                          </button>
                          {" "}
                          <button type="button" className="kyc-dropdown-item" data-action="copy-link">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                            </svg>
                            {" "}
                            <span>Copy Verification Link</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </DsExample>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>Name first, then <em>role · country</em>, then status chips. Actions live in the footer.</li>
                <li>Removing a person always opens the confirmation dialog with a reason.</li>
                <li>“Not a shareholder?” lets directors drop their share field instead of entering 0.</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>Generated by <code>createPersonNode(p)</code> in <code>kyb-flow.js</code>. Edit that function, not static HTML.</li>
                <li>Inputs write straight back to <code>state.people</code> and re-run the ownership checks.</li>
                <li>The KYC menu (<code>.kyc-dropdown-menu</code>) toggles with <code>aria-expanded</code> on its button.</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="documents" data-kind="component">
          <span className="ds-sec-eyebrow">Components</span>
          {" "}
          <h2>Document upload</h2>
          <p className="ds-lead">A row per required document with three states: waiting for upload, uploading, done.</p>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>States</h3><p>Default, uploading, done.</p></div>
              <div className="ds-classes"><code>.doc</code><code>[data-state]</code></div>
            </div>
            <DsExample className="ds-example" index={16}>
              <div className="doc-list">
                <div className="doc" data-state="default">
                  <span className="doc-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M19 10.4c0 5.2-7 11-7 11s-7-5.8-7-11a7 7 0 0 1 14 0Z" />
                      <circle cx="12" cy="10.2" r="2.5" />
                    </svg>
                    {" "}
                    <span className="doc-tick" aria-hidden="true">
                      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4.5 10.3 8.2 14 15.5 6.3" />
                      </svg>
                    </span>
                  </span>
                  {" "}
                  <span className="doc-body">
                    <span className="doc-name">Proof of business address</span>
                    {" "}
                    <span className="doc-meta">
                      <span className="chip chip--type">PDF, JPG</span>
                      <span className="chip chip--required">Required</span>
                    </span>
                  </span>
                  {" "}
                  <span className="doc-actions">
                    <button type="button" className="btn-upload">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 15.6V4.2" />
                        <path d="m7.8 8.4 4.2-4.2 4.2 4.2" />
                        <path d="M4.6 15.2v3.2a2 2 0 0 0 2 2h10.8a2 2 0 0 0 2-2v-3.2" />
                      </svg>
                      Upload
                    </button>
                  </span>
                </div>
                <div className="doc" data-state="uploading">
                  <span className="doc-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3.4 20.3h17.2" />
                      <path d="M7.2 17V11.4" />
                      <path d="M12 17V6.4" />
                      <path d="M16.8 17V9.2" />
                    </svg>
                  </span>
                  {" "}
                  <span className="doc-body">
                    <span className="doc-name">Latest financials or bank statements</span>
                    {" "}
                    <span className="doc-file">
                      <span className="doc-file-name">FY2025_statements.pdf</span>
                      <span className="chip chip--optional">Optional</span>
                    </span>
                  </span>
                  {" "}
                  <span className="doc-actions">
                    <span className="doc-uploading"><span className="spinner" aria-hidden="true"></span>Uploading…</span>
                  </span>
                  {" "}
                  <span className="doc-progress"><span className="doc-bar" style={{ width: "65%" }}></span></span>
                </div>
                <div className="doc" data-state="done">
                  <span className="doc-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="8.8" r="5.1" />
                      <path d="M8.7 13.2 7.6 21.2l4.4-2.5 4.4 2.5-1.1-8" />
                    </svg>
                    {" "}
                    <span className="doc-tick" aria-hidden="true">
                      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4.5 10.3 8.2 14 15.5 6.3" />
                      </svg>
                    </span>
                  </span>
                  {" "}
                  <span className="doc-body">
                    <span className="doc-name">Certificate of incorporation</span>
                    {" "}
                    <span className="doc-file">
                      <span className="doc-file-name">COI_Verification_2026.pdf</span>
                      <span className="chip chip--type">PDF</span>
                      <span className="chip chip--required">Required</span>
                    </span>
                  </span>
                  {" "}
                  <span className="doc-actions">
                    <span className="doc-done">
                      <button type="button" className="icon-btn" title="Re-upload" aria-label="Re-upload">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20.4 12a8.4 8.4 0 1 1-2.5-5.9" />
                          <path d="M20.4 4.4V10h-5.6" />
                        </svg>
                      </button>
                      {" "}
                      <button type="button" className="icon-btn icon-btn--danger" title="Remove" aria-label="Remove">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4.2 6.4h15.6" />
                          <path d="M9.6 6.4V5a1.6 1.6 0 0 1 1.6-1.6h1.6A1.6 1.6 0 0 1 14.4 5v1.4" />
                          <path d="m6.6 6.4.9 12.4a2 2 0 0 0 2 1.8h5a2 2 0 0 0 2-1.8l.9-12.4" />
                        </svg>
                      </button>
                    </span>
                  </span>
                </div>
              </div>
            </DsExample>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>Every row shows accepted formats and whether it’s required, in every state.</li>
                <li>A done row turns green with a tick badge on the icon and swaps Upload for re-upload / remove.</li>
                <li>Offer the guided camera session first; one-by-one upload is the fallback.</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>State is driven by <code>data-state="default | uploading | done"</code> on <code>.doc</code>; CSS shows the matching actions.</li>
                <li>Each row has a hidden <code>input[type=file]</code> (<code>#file_&lt;id&gt;</code>) with an <code>accept</code> list.</li>
                <li>Required documents (<code>coi</code>, <code>moa</code>, <code>poa</code>) gate the Continue button.</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="checklist" data-kind="component">
          <span className="ds-sec-eyebrow">Components</span>
          {" "}
          <h2>Requirements checklist</h2>
          <p className="ds-lead">Live rules that tick themselves off as the person fills in the step.</p>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Checklist strip</h3><p>Both rules met.</p></div>
              <div className="ds-classes"><code>.req-checklist-strip</code><code>.req-icon-svg.is-met</code></div>
            </div>
            <DsExample className="ds-example ds-example--wide" index={17}>
              <div className="req-checklist-strip">
                <div className="req-checklist-head">Onboarding Requirements Checklist</div>
                <ul className="req-checklist-items">
                  <li className="req-checklist-item" id="reqItemRep" style={{ color: "rgb(18, 169, 123)" }}>
                    <svg className="req-icon-svg is-met" id="reqIconRep" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {" "}
                    <span id="reqTextRep">At least one Director or Representative must be added</span>
                  </li>
                  <li className="req-checklist-item" id="reqItemShare" style={{ color: "rgb(18, 169, 123)" }}>
                    <svg className="req-icon-svg is-met" id="reqIconShare" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {" "}
                    <span id="reqTextShare">Multiple shareholders: Combined total is 75% (Rule: must be ≥ 70%)</span>
                  </li>
                </ul>
              </div>
            </DsExample>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul><li>State the rule in plain words and update the text with the live number (“Combined total is 75%”).</li></ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>
                  <code>updateChecklist()</code>
                  {" "}
                  swaps the icon between
                  {" "}
                  <code>.is-unmet</code>
                  {" "}
                  (amber ring) and
                  {" "}
                  <code>.is-met</code>
                  {" "}
                  (green tick) and rewrites the text.
                </li>
              </ul>
            </div>
          </div>
        </section>
        {/* ═══════════════════════ NAVIGATION ═══════════════════════ */}
        <section className="ds-section" id="stepper" data-kind="component">
          <span className="ds-sec-eyebrow">Navigation</span>
          {" "}
          <h2>Sidebar stepper</h2>
          <p className="ds-lead">The desktop spine of the onboarding: six steps with done, active and upcoming states.</p>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Stepper</h3><p>Steps 1–3 done, step 4 active.</p></div>
              <div className="ds-classes"><code>.stepper</code><code>.step.is-done</code><code>.step.is-active</code></div>
            </div>
            <DsExample className="ds-example ds-example--sidebar" index={18}>
              <ol className="stepper">
                <li className="step is-done" data-step-nav="1">
                  <span className="step-dot">1</span>
                  {" "}
                  <span className="step-text"><span className="step-title">Country</span> <span className="step-sub">Operation &amp; routing</span></span>
                </li>
                <li className="step is-done" data-step-nav="2">
                  <span className="step-dot">2</span>
                  {" "}
                  <span className="step-text">
                    <span className="step-title">Business Lookup</span>
                    {" "}
                    <span className="step-sub">Registry or manual</span>
                  </span>
                </li>
                <li className="step is-done" data-step-nav="3">
                  <span className="step-dot">3</span>
                  {" "}
                  <span className="step-text">
                    <span className="step-title">Business Profile</span>
                    {" "}
                    <span className="step-sub">Review &amp; confirm</span>
                  </span>
                </li>
                <li className="step is-active" data-step-nav="4">
                  <span className="step-dot">4</span>
                  {" "}
                  <span className="step-text">
                    <span className="step-title">People &amp; Shareholders</span>
                    {" "}
                    <span className="step-sub">Directors &amp; UBOs</span>
                  </span>
                </li>
                <li className="step" data-step-nav="5">
                  <span className="step-dot">5</span>
                  {" "}
                  <span className="step-text"><span className="step-title">Documents</span> <span className="step-sub">Corporate records</span></span>
                </li>
                <li className="step" data-step-nav="6">
                  <span className="step-dot">6</span>
                  {" "}
                  <span className="step-text">
                    <span className="step-title">Compliance</span>
                    {" "}
                    <span className="step-sub">PEP, sanctions &amp; submit</span>
                  </span>
                </li>
              </ol>
            </DsExample>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>Each step has a title and a short subtitle that says what happens there.</li>
                <li>The active dot pulses gently; completed steps can be clicked to go back.</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>
                  <code>showStep(n)</code>
                  {" "}
                  sets
                  {" "}
                  <code>.is-active</code>
                  {" "}
                  /
                  {" "}
                  <code>.is-done</code>
                  ; steps up to
                  {" "}
                  <code>state.furthest</code>
                  {" "}
                  are clickable.
                </li>
                <li>Hidden on phones, where the mobile progress header takes over.</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="progress" data-kind="component">
          <span className="ds-sec-eyebrow">Navigation</span>
          {" "}
          <h2>Mobile progress</h2>
          <p className="ds-lead">
            Replaces the stepper on phones: a gradient ring with the step count, the step name, what’s next, and six tappable segments.
          </p>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Progress header</h3><p>Step 4 of 6.</p></div>
              <div className="ds-classes"><code>.m-progress</code><code>.m-ring</code><code>.m-seg</code></div>
            </div>
            <DsExample className="ds-example ds-example--center" index={19}>
              <section className="m-progress" aria-label="Onboarding progress">
                <div className="m-progress-main">
                  <span className="m-ring" aria-hidden="true">
                    <svg viewBox="0 0 64 64">
                      <defs>
                        <linearGradient id="mRingGrad" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#5BC0FF" />
                          <stop offset="100%" stopColor="#0078E0" />
                        </linearGradient>
                      </defs>
                      <circle className="m-ring-track" cx="32" cy="32" r="27" />
                      <circle className="m-ring-fill" cx="32" cy="32" r="27" style={{ strokeDasharray: "169.65", strokeDashoffset: "56.55" }} />
                    </svg>
                    {" "}
                    <span className="m-ring-v"><span>4</span><small>/6</small></span>
                  </span>
                  {" "}
                  <span className="m-progress-text">
                    <span className="m-progress-eyebrow">Step 4 of 6</span>
                    {" "}
                    <span className="m-progress-title">People &amp; Shareholders</span>
                    {" "}
                    <span className="m-progress-next">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14" />
                        <path d="m13 6 6 6-6 6" />
                      </svg>
                      {" "}
                      <span>Up next: <strong>Documents</strong></span>
                    </span>
                  </span>
                </div>
                <div className="m-segs">
                  <button type="button" className="m-seg is-done" aria-label="Step 1: Country"></button>
                  {" "}
                  <button type="button" className="m-seg is-done" aria-label="Step 2: Business Lookup"></button>
                  {" "}
                  <button type="button" className="m-seg is-done" aria-label="Step 3: Business Profile"></button>
                  {" "}
                  <button type="button" className="m-seg is-current" aria-label="Step 4: People & Shareholders" disabled></button>
                  {" "}
                  <button type="button" className="m-seg" aria-label="Step 5: Documents" disabled></button>
                  {" "}
                  <button type="button" className="m-seg" aria-label="Step 6: Compliance" disabled></button>
                </div>
              </section>
            </DsExample>
          </div>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>App bar action</h3><p>“Finish later” sits top-right in the mobile app bar.</p></div>
              <div className="ds-classes"><code>.m-later</code></div>
            </div>
            <DsExample className="ds-example" index={20}>
              <button type="button" className="m-later">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                {" "}
                Finish later
              </button>
            </DsExample>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>The ring fills by step (<em>n / 6</em>); segments show the same journey and let people jump back.</li>
                <li>No illustrations on mobile. The progress header carries the visual weight.</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>
                  <code>updateMobileProgress(n)</code>
                  {" "}
                  sets
                  {" "}
                  <code>stroke-dashoffset = 169.65 × (1 − n/6)</code>
                  {" "}
                  (circumference of r=27) and the segment classes.
                </li>
                <li>The gradient is referenced as <code>url(#mRingGrad)</code>; keep that <code>&lt;linearGradient&gt;</code> id in the markup.</li>
                <li>Shown only at ≤520px; styles live at the top of <code>kyb-flow-mobile.css</code>.</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="actionbar" data-kind="component">
          <span className="ds-sec-eyebrow">Navigation</span>
          {" "}
          <h2>Action bar</h2>
          <p className="ds-lead">Docked to the bottom of every step so the next action is always within reach.</p>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Docked actions</h3><p>Back on the left; Finish later + Continue on the right.</p></div>
              <div className="ds-classes"><code>.actions--docked</code><code>.actions-inner</code></div>
            </div>
            <DsExample className="ds-example ds-example--wide" index={21}>
              <nav className="actions actions--docked">
                <div className="actions-inner">
                  <button type="button" className="btn-back">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M19 12H5" />
                      <path d="m11 18-6-6 6-6" />
                    </svg>
                    {" "}
                    Back
                  </button>
                  {" "}
                  <span className="actions-right">
                    <button type="button" className="btn-later">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7v5l3 2" />
                      </svg>
                      {" "}
                      <span>Finish later</span>
                    </button>
                    {" "}
                    <button type="button" className="btn-continue">
                      Continue
                      {" "}
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14" />
                        <path d="m13 6 6 6-6 6" />
                      </svg>
                    </button>
                  </span>
                </div>
              </nav>
            </DsExample>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>Primary on the right, back on the left, always in the same place.</li>
                <li>On mobile Back becomes an outlined button, Continue fills the rest, and Finish later moves to the app bar.</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>In the app the bar is <code>position: fixed</code>; each step’s <code>.content</code> has bottom padding to clear it.</li>
                <li>Buttons use <code>data-nav="back|next"</code>; the handler in <code>init()</code> routes them.</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="tabs" data-kind="component">
          <span className="ds-sec-eyebrow">Navigation</span>
          {" "}
          <h2>Wizard tabs</h2>
          <p className="ds-lead">A compact step indicator inside multi-step dialogs such as Add Beneficiary.</p>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Tabs</h3><p>Step 1 complete, step 2 active.</p></div>
              <div className="ds-classes"><code>.wizard-tabs-nav</code><code>.wizard-tab</code></div>
            </div>
            <DsExample className="ds-example" index={22}>
              <div className="wizard-tabs-nav">
                <button type="button" className="wizard-tab is-completed" data-wtab="1">
                  <span className="wtab-num">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ width: "10px", height: "10px" }}>
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                  <span className="wtab-title">Details</span>
                </button>
                {" "}
                <span className="wtab-sep"></span>
                {" "}
                <button type="button" className="wizard-tab is-active" data-wtab="2">
                  <span className="wtab-num">2</span>
                  <span className="wtab-title">Document</span>
                </button>
                {" "}
                <span className="wtab-sep"></span>
                {" "}
                <button type="button" className="wizard-tab" data-wtab="3">
                  <span className="wtab-num">3</span>
                  <span className="wtab-title">Verification</span>
                </button>
                {" "}
                <span className="wtab-sep"></span>
                {" "}
                <button type="button" className="wizard-tab" data-wtab="4">
                  <span className="wtab-num">4</span>
                  <span className="wtab-title">Ownership</span>
                </button>
              </div>
            </DsExample>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul><li>Keep tab titles to one word. On mobile only the current tab shows its title; the others show numbers.</li></ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>
                  <code>updateWizardUI(step)</code>
                  {" "}
                  sets
                  {" "}
                  <code>.is-active</code>
                  {" "}
                  /
                  {" "}
                  <code>.is-completed</code>
                  {" "}
                  and swaps finished numbers for a tick.
                </li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="menus" data-kind="component">
          <span className="ds-sec-eyebrow">Navigation</span>
          {" "}
          <h2>Menus</h2>
          <p className="ds-lead">Popover menus for secondary tools: the scenario menu in the sidebar and the KYC actions on each person.</p>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Scenario menu</h3><p>Trigger and open popover.</p></div>
              <div className="ds-classes"><code>.btn-scenario-trigger</code><code>.scenario-popover</code></div>
            </div>
            <DsExample className="ds-example" style={{ alignItems: "flex-start" }} index={23}>
              <button type="button" className="btn-scenario-trigger" title="Switch Scenarios" aria-label="Switch scenario">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="8" y1="6" x2="21" y2="6" />
                  <line x1="8" y1="12" x2="21" y2="12" />
                  <line x1="8" y1="18" x2="21" y2="18" />
                  <line x1="3" y1="6" x2="3.01" y2="6" />
                  <line x1="3" y1="12" x2="3.01" y2="12" />
                  <line x1="3" y1="18" x2="3.01" y2="18" />
                </svg>
              </button>
              {" "}
              <div className="scenario-popover">
                <div className="scenario-popover-title">Test Scenarios</div>
                {" "}
                <button type="button" className="scenario-popover-item is-selected">Happy Path — Full Auto</button>
                {" "}
                <button type="button" className="scenario-popover-item">Corporate Structure</button>
                {" "}
                <div className="scenario-popover-sep"></div>
                {" "}
                <button type="button" className="scenario-popover-item scenario-popover-item--reset">Reset onboarding (start fresh)</button>
              </div>
            </DsExample>
          </div>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>KYC actions menu</h3><p>Opens from the person card footer.</p></div>
              <div className="ds-classes"><code>.kyc-dropdown-menu</code><code>.kyc-dropdown-item</code></div>
            </div>
            <DsExample className="ds-example" index={24}>
              <div className="kyc-dropdown-menu">
                <button type="button" className="kyc-dropdown-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  <span>View Verification Status</span>
                </button>
                {" "}
                <button type="button" className="kyc-dropdown-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 2 11 13" />
                    <path d="m22 2-7 20-4-9-9-4 20-7z" />
                  </svg>
                  <span>Send Verification</span>
                </button>
                {" "}
                <button type="button" className="kyc-dropdown-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                  </svg>
                  <span>Copy Verification Link</span>
                </button>
              </div>
            </DsExample>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>Selected item uses the blue tint; destructive items are red text, separated by a divider.</li>
                <li>Menus are for secondary actions only. Never hide the main action in one.</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>Toggle with the <code>hidden</code> attribute; close on outside click and Esc.</li>
                <li>In the app the popover is <code>position: absolute</code> under its trigger (shown inline here).</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="dashnav" data-kind="component">
          <span className="ds-sec-eyebrow">Navigation</span>
          {" "}
          <h2>Dashboard navigation</h2>
          <p className="ds-lead">The dashboard sidebar. On phones the same links become a five-item bottom tab bar.</p>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Sidebar nav</h3><p>Active item plus locked items (until verification).</p></div>
              <div className="ds-classes"><code>.db-nav</code><code>.db-nav-item</code></div>
            </div>
            <DsExample className="ds-example" index={25}>
              <nav className="db-nav" aria-label="Main">
                <a className="db-nav-item is-active" href="dashboard.html" aria-current="page">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7" rx="1.5" />
                    <rect x="14" y="3" width="7" height="7" rx="1.5" />
                    <rect x="3" y="14" width="7" height="7" rx="1.5" />
                    <rect x="14" y="14" width="7" height="7" rx="1.5" />
                  </svg>
                  {" "}
                  Dashboard
                </a>
                {" "}
                <a className="db-nav-item" href="#" data-locked="">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="5" width="18" height="14" rx="2.5" />
                    <path d="M3 10h18" />
                  </svg>
                  {" "}
                  Accounts
                </a>
                {" "}
                <a className="db-nav-item" href="#" data-locked="">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                    <path d="M14 3v5h5" />
                    <path d="M9 13h6" />
                    <path d="M9 17h4" />
                  </svg>
                  {" "}
                  Transactions
                </a>
              </nav>
              {" "}
              <a className="db-btn-primary" href="index.html">
                <span>Continue</span>
                {" "}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14" />
                  <path d="m13 6 6 6-6 6" />
                </svg>
              </a>
            </DsExample>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>Locked features stay visible (building anticipation) and explain themselves with a toast when tapped.</li>
                <li>Mobile tab bar shows five items; Trade and Refer &amp; Earn stay on desktop.</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>Mark locked links with <code>data-locked</code>; <code>dashboard.js</code> intercepts the click.</li>
                <li>The tab bar is pure CSS: <code>dashboard-mobile.css</code> restyles <code>.db-side</code> at ≤520px.</li>
              </ul>
            </div>
          </div>
        </section>
        {/* ═══════════════════════ FEEDBACK & OVERLAYS ═══════════════════════ */}
        <section className="ds-section" id="dialogs" data-kind="component">
          <span className="ds-sec-eyebrow">Feedback &amp; overlays</span>
          {" "}
          <h2>Dialogs &amp; sheets</h2>
          <p className="ds-lead">Centred dialogs on desktop that automatically become bottom sheets on phones. Same markup either way.</p>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Confirmation dialog</h3><p>Destructive confirmation with reason.</p></div>
              <div className="ds-classes"><code>.modal</code><code>.modal-card</code><code>.modal-title</code></div>
            </div>
            <DsExample className="ds-example ds-example--center ds-example--dark" index={26}>
              <div className="modal-card" style={{ maxWidth: "440px", textAlign: "center" }}>
                <div className="delete-warning-icon-wrap">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="delete-warning-icon">
                    <path d="M3 6h18m-2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    <line x1="10" y1="11" x2="10" y2="17" />
                    <line x1="14" y1="11" x2="14" y2="17" />
                  </svg>
                </div>
                <h2 className="modal-title" style={{ marginTop: "14px", fontSize: "19px" }}>Remove Beneficiary?</h2>
                <p className="modal-text">
                  Are you sure you want to remove
                  {" "}
                  <strong>Adebayo Okafor</strong>
                  ? This will recalculate ownership compliance requirements.
                </p>
                <div style={{ display: "flex", gap: "10px", marginTop: "22px" }}>
                  <button type="button" className="btn-back" style={{ flex: "1", justifyContent: "center" }}>Cancel</button>
                  {" "}
                  <button type="button" className="btn-danger-confirm" style={{ flex: "1", justifyContent: "center" }}>Remove Person</button>
                </div>
              </div>
            </DsExample>
          </div>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Reference block</h3><p>Copyable application reference used in the success dialog.</p></div>
              <div className="ds-classes"><code>.success-ref</code><code>.success-ref-copy</code></div>
            </div>
            <DsExample className="ds-example ds-example--narrow" index={27}>
              <div className="success-ref">
                <span className="success-ref-text">
                  <span className="success-ref-label">Application reference</span>
                  {" "}
                  <span className="success-ref-value">KYB_794021</span>
                </span>
                {" "}
                <button type="button" className="success-ref-copy" aria-label="Copy application reference">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="12" height="12" rx="2.5" />
                    <path d="M5 15a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2" />
                  </svg>
                  {" "}
                  <span>Copy</span>
                </button>
              </div>
            </DsExample>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul>
                <li>Title says what happens (“Remove Beneficiary?”); the button repeats the verb (“Remove Person”).</li>
                <li>Cancel is always on the left and never styled as primary.</li>
                <li>On phones dialogs slide up as sheets with a grab handle, and stack their buttons when labels are long.</li>
              </ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>
                  Wrap in
                  {" "}
                  <code>&lt;div class="modal" hidden&gt;&lt;div class="modal-veil"&gt;&lt;/div&gt;…&lt;/div&gt;</code>
                  {" "}
                  and open with
                  {" "}
                  <code>openModal(el)</code>
                  {" "}
                  /
                  {" "}
                  <code>closeModal(el)</code>
                  .
                </li>
                <li>Give the card <code>role="dialog"</code>, <code>aria-modal="true"</code> and <code>aria-labelledby</code> pointing at the title.</li>
                <li>The bottom-sheet behaviour is automatic via <code>kyb-flow-mobile.css</code>; no extra markup.</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="ds-section" id="toasts" data-kind="component">
          <span className="ds-sec-eyebrow">Feedback &amp; overlays</span>
          {" "}
          <h2>Toasts</h2>
          <p className="ds-lead">Short, self-dismissing confirmations. Try copying any colour or icon above to see one live.</p>
          <div className="ds-block">
            <div className="ds-block-head">
              <div><h3>Toast</h3><p>A navy pill that drops in from the top centre, with a live dot and a line that runs down while it shows.</p></div>
              <div className="ds-classes"><code>.qwid-toast</code></div>
            </div>
            <DsExample className="ds-example" index={28}><div className="qwid-toast">Scenario loaded: Happy Path — Full Auto</div></DsExample>
          </div>
          <div className="ds-notes">
            <div className="ds-note ds-note--design">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                Designer notes
              </h4>
              <ul><li>One line, past tense, no action buttons. If people must respond, use a dialog.</li></ul>
            </div>
            <div className="ds-note ds-note--dev">
              <h4>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 7-5 5 5 5" />
                    <path d="m16 7 5 5-5 5" />
                  </svg>
                </span>
                Developer notes
              </h4>
              <ul>
                <li>Call <code>showToast("…")</code> in <code>kyb-flow.js</code>; it appends to <code>#toastContainer</code> and fades out after 3s.</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
