/* Design system data: colour tokens (values taken from the product stylesheets)
   and the 24px stroke icon set used across the app. */

export const COLORS = {
  "brand": [
    {
      "name": "Primary blue",
      "hex": "#0092FF",
      "token": "--blue",
      "use": "Primary buttons, links, active and selected states"
    },
    {
      "name": "Blue — hover",
      "hex": "#0082E6",
      "token": "--blue-dark",
      "use": "Hover / pressed state of primary actions"
    },
    {
      "name": "Blue tint",
      "hex": "#E4F1FF",
      "token": "--blue-tint",
      "use": "Selected backgrounds, badges, soft highlights"
    },
    {
      "name": "Gradient start",
      "hex": "#5BC0FF",
      "use": "Progress rings and segments (start stop)"
    },
    {
      "name": "Gradient end",
      "hex": "#0078E0",
      "use": "Progress rings (end stop), eyebrow text"
    }
  ],
  "text": [
    {
      "name": "Navy",
      "hex": "#0B1F3F",
      "token": "--navy",
      "use": "Headlines, titles, input values"
    },
    {
      "name": "Ink",
      "hex": "#16294B",
      "token": "--ink",
      "use": "Default body text"
    },
    {
      "name": "Muted",
      "hex": "#5D6E8E",
      "token": "--muted",
      "use": "Subheads and supporting copy"
    },
    {
      "name": "Slate",
      "hex": "#45577A",
      "use": "Secondary UI text, ghost buttons"
    },
    {
      "name": "Label",
      "hex": "#8492AC",
      "use": "Field labels, eyebrows, meta"
    },
    {
      "name": "Hint",
      "hex": "#7A88A3",
      "use": "Helper text, icons at rest"
    },
    {
      "name": "Placeholder",
      "hex": "#A3AEC2",
      "use": "Input placeholders only"
    }
  ],
  "surface": [
    {
      "name": "White",
      "hex": "#FFFFFF",
      "use": "Page, cards, inputs"
    },
    {
      "name": "Sidebar",
      "hex": "#EFF2F8",
      "token": "--sidebar-bg",
      "use": "Onboarding sidebar, subtle hovers"
    },
    {
      "name": "Subtle fill",
      "hex": "#F9FAFD",
      "use": "Read-only inputs, example areas"
    },
    {
      "name": "Line",
      "hex": "#E7EBF3",
      "token": "--line",
      "use": "Default borders and dividers"
    },
    {
      "name": "Line strong",
      "hex": "#CBD7E8",
      "use": "Hover borders, dashed add buttons"
    },
    {
      "name": "Idle dot",
      "hex": "#DFE4EE",
      "token": "--dot-idle",
      "use": "Inactive stepper dots"
    },
    {
      "name": "Overlay",
      "hex": "#0B1F3F",
      "note": "at 45% opacity",
      "use": "Modal veil — rgba(11, 31, 63, .45)"
    }
  ],
  "semantic": [
    {
      "name": "Success",
      "hex": "#12A97B",
      "use": "Ticks, met requirements, verified icons"
    },
    {
      "name": "Success text",
      "hex": "#0E7C5C",
      "use": "Verified labels on light green"
    },
    {
      "name": "Success bg",
      "hex": "#DEF7EC",
      "use": "Verified chips and pills"
    },
    {
      "name": "Warning",
      "hex": "#F0A92E",
      "use": "In-progress dots, pending checks"
    },
    {
      "name": "Warning text",
      "hex": "#92400E",
      "use": "In-progress chips"
    },
    {
      "name": "Warning bg",
      "hex": "#FEF3C7",
      "use": "In-progress chips and pills"
    },
    {
      "name": "Danger",
      "hex": "#EF4444",
      "use": "Destructive button background"
    },
    {
      "name": "Danger text",
      "hex": "#C23A3A",
      "use": "Errors, reset / remove text"
    },
    {
      "name": "Danger bg",
      "hex": "#FDF1F1",
      "use": "Destructive hover, error banners"
    }
  ],
  "accent": [
    {
      "name": "Director",
      "hex": "#7C3AED",
      "use": "Director stat icon and role accents"
    },
    {
      "name": "Director bg",
      "hex": "#F1EAFE",
      "use": "Director icon tile"
    },
    {
      "name": "Corporate",
      "hex": "#059669",
      "use": "Corporate stat icon"
    },
    {
      "name": "Corporate bg",
      "hex": "#E3F6EE",
      "use": "Corporate icon tile"
    }
  ]
};

// [name, [[tag, [[attribute, value], ...]], ...]]
export const ICONS = [
  ["arrow-right",[["path",[["d","M5 12h14"]]],["path",[["d","m13 6 6 6-6 6"]]]]],
  ["arrow-left",[["path",[["d","M19 12H5"]]],["path",[["d","m11 18-6-6 6-6"]]]]],
  ["chevron-down",[["path",[["d","m6 9 6 6 6-6"]]]]],
  ["chevron-right",[["path",[["d","m9 18 6-6-6-6"]]]]],
  ["check",[["path",[["d","M20 6 9 17l-5-5"]]]]],
  ["close",[["path",[["d","M18 6 6 18M6 6l12 12"]]]]],
  ["plus",[["path",[["d","M12 5v14"]]],["path",[["d","M5 12h14"]]]]],
  ["search",[["circle",[["cx","11"],["cy","11"],["r","7.5"]]],["path",[["d","m20.5 20.5-4.2-4.2"]]]]],
  ["menu-list",[["line",[["x1","8"],["y1","6"],["x2","21"],["y2","6"]]],["line",[["x1","8"],["y1","12"],["x2","21"],["y2","12"]]],["line",[["x1","8"],["y1","18"],["x2","21"],["y2","18"]]],["line",[["x1","3"],["y1","6"],["x2","3.01"],["y2","6"]]],["line",[["x1","3"],["y1","12"],["x2","3.01"],["y2","12"]]],["line",[["x1","3"],["y1","18"],["x2","3.01"],["y2","18"]]]]],
  ["globe",[["circle",[["cx","12"],["cy","12"],["r","9"]]],["path",[["d","M3 12h18"]]],["path",[["d","M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18"]]]]],
  ["registry",[["path",[["d","M3 21h18"]]],["path",[["d","M6 18v-7"]]],["path",[["d","M10 18v-7"]]],["path",[["d","M14 18v-7"]]],["path",[["d","M18 18v-7"]]],["path",[["d","m12 3 8 5H4z"]]]]],
  ["id-card",[["rect",[["x","3"],["y","5"],["width","18"],["height","14"],["rx","2.5"]]],["circle",[["cx","9"],["cy","11"],["r","2.2"]]],["path",[["d","M5.8 16c.6-1.5 1.8-2.3 3.2-2.3s2.6.8 3.2 2.3"]]],["path",[["d","M15 10h3"]]],["path",[["d","M15 13.5h3"]]]]],
  ["document",[["path",[["d","M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"]]],["path",[["d","M14 3v5h5"]]],["path",[["d","M9 13h6"]]],["path",[["d","M9 17h4"]]]]],
  ["certificate",[["circle",[["cx","12"],["cy","8.8"],["r","5.1"]]],["path",[["d","M8.7 13.2 7.6 21.2l4.4-2.5 4.4 2.5-1.1-8"]]]]],
  ["lock",[["rect",[["x","5"],["y","11"],["width","14"],["height","10"],["rx","2"]]],["path",[["d","M8 11V8a4 4 0 0 1 8 0v3"]]]]],
  ["shield-check",[["path",[["d","M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"]]],["path",[["d","m9 12 2 2 4-4"]]]]],
  ["shield-alert",[["path",[["d","M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"]]],["path",[["d","M12 8v4.5"]]],["path",[["d","M12 16h.01"]]]]],
  ["alert-circle",[["circle",[["cx","12"],["cy","12"],["r","10"]]],["line",[["x1","12"],["y1","8"],["x2","12"],["y2","12"]]],["line",[["x1","12"],["y1","16"],["x2","12.01"],["y2","16"]]]]],
  ["clock",[["circle",[["cx","12"],["cy","12"],["r","9"]]],["path",[["d","M12 7v5l3 2"]]]]],
  ["save",[["path",[["d","M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"]]],["path",[["d","M17 21v-8H7v8"]]],["path",[["d","M7 3v5h8"]]]]],
  ["upload",[["path",[["d","M12 15.6V4.2"]]],["path",[["d","m7.8 8.4 4.2-4.2 4.2 4.2"]]],["path",[["d","M4.6 15.2v3.2a2 2 0 0 0 2 2h10.8a2 2 0 0 0 2-2v-3.2"]]]]],
  ["re-upload",[["path",[["d","M20.4 12a8.4 8.4 0 1 1-2.5-5.9"]]],["path",[["d","M20.4 4.4V10h-5.6"]]]]],
  ["restart",[["path",[["d","M3 12a9 9 0 1 0 3-6.7"]]],["path",[["d","M3 4v5h5"]]]]],
  ["trash",[["path",[["d","M4.2 6.4h15.6"]]],["path",[["d","M9.6 6.4V5a1.6 1.6 0 0 1 1.6-1.6h1.6A1.6 1.6 0 0 1 14.4 5v1.4"]]],["path",[["d","m6.6 6.4.9 12.4a2 2 0 0 0 2 1.8h5a2 2 0 0 0 2-1.8l.9-12.4"]]]]],
  ["copy",[["rect",[["x","9"],["y","9"],["width","12"],["height","12"],["rx","2.5"]]],["path",[["d","M5 15a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2"]]]]],
  ["user",[["circle",[["cx","12"],["cy","8"],["r","4"]]],["path",[["d","M4.5 21a7.5 7.5 0 0 1 15 0"]]]]],
  ["users",[["path",[["d","M15.4 20.4v-1.7a3.4 3.4 0 0 0-3.4-3.4H6.6a3.4 3.4 0 0 0-3.4 3.4v1.7"]]],["circle",[["cx","9.3"],["cy","7.7"],["r","3.5"]]],["path",[["d","M20.8 20.4v-1.7a3.4 3.4 0 0 0-2.6-3.3"]]],["path",[["d","M15.6 4.4a3.5 3.5 0 0 1 0 6.6"]]]]],
  ["pie-chart",[["path",[["d","M21 12A9 9 0 1 1 12 3"]]],["path",[["d","M21 12h-9V3a9 9 0 0 1 9 9z"]]]]],
  ["building",[["rect",[["x","4"],["y","3"],["width","16"],["height","18"],["rx","2"]]],["path",[["d","M9 7h1"]]],["path",[["d","M14 7h1"]]],["path",[["d","M9 11h1"]]],["path",[["d","M14 11h1"]]],["path",[["d","M10 21v-4h4v4"]]]]],
  ["map-pin",[["path",[["d","M19 10.4c0 5.2-7 11-7 11s-7-5.8-7-11a7 7 0 0 1 14 0Z"]]],["circle",[["cx","12"],["cy","10.2"],["r","2.5"]]]]],
  ["bar-chart",[["path",[["d","M3.4 20.3h17.2"]]],["path",[["d","M7.2 17V11.4"]]],["path",[["d","M12 17V6.4"]]],["path",[["d","M16.8 17V9.2"]]]]],
  ["lightning",[["path",[["d","M13 2 3 14h9l-1 8 10-12h-9z"]]]]],
  ["eye",[["path",[["d","M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"]]],["circle",[["cx","12"],["cy","12"],["r","3"]]]]],
  ["send",[["path",[["d","M22 2 11 13"]]],["path",[["d","m22 2-7 20-4-9-9-4 20-7z"]]]]],
  ["phone",[["rect",[["x","6"],["y","2.5"],["width","12"],["height","19"],["rx","2.5"]]],["path",[["d","M11 18.5h2"]]]]],
  ["monitor",[["rect",[["x","2.5"],["y","4"],["width","19"],["height","13"],["rx","2"]]],["path",[["d","M8 21h8"]]],["path",[["d","M12 17v4"]]]]],
  ["layers",[["path",[["d","m12 3 9 5-9 5-9-5 9-5z"]]],["path",[["d","m3 13 9 5 9-5"]]]]],
  ["bell",[["path",[["d","M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"]]],["path",[["d","M10.3 21a1.9 1.9 0 0 0 3.4 0"]]]]],
  ["dashboard",[["rect",[["x","3"],["y","3"],["width","7"],["height","7"],["rx","1.5"]]],["rect",[["x","14"],["y","3"],["width","7"],["height","7"],["rx","1.5"]]],["rect",[["x","3"],["y","14"],["width","7"],["height","7"],["rx","1.5"]]],["rect",[["x","14"],["y","14"],["width","7"],["height","7"],["rx","1.5"]]]]],
  ["wallet",[["rect",[["x","3"],["y","5"],["width","18"],["height","14"],["rx","2.5"]]],["path",[["d","M3 10h18"]]]]],
  ["swap",[["path",[["d","M7 7h13l-3-3"]]],["path",[["d","M17 17H4l3 3"]]]]],
  ["gift",[["rect",[["x","3"],["y","8"],["width","18"],["height","4"],["rx","1"]]],["path",[["d","M12 8v13"]]],["path",[["d","M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"]]],["path",[["d","M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"]]]]]
];
