// The certificate's styles, moved unchanged from html.ts so that a page which cannot load html.ts
// (the release certificate in src/release/, which must load in a Cloudflare Worker) can use the same
// look. Pure strings: no imports. html.ts renders byte-identical output with them.

export const PLAIN_FIRST_PAGE_CSS = `
.plain-first-page { border: 1px solid var(--line-strong); border-radius: 8px; background: var(--surface); padding: 26px; margin-bottom: 36px; }
.plain-first-page .eyebrow { margin-bottom: 10px; }
.plain-title { font-size: 34px; margin-bottom: 14px; }
.plain-title code { font-size: .8em; }
.plain-verdict { font-size: 18px; color: var(--text); margin-bottom: 20px; }
.plain-prospective { border: 1px solid var(--warn); border-radius: 8px; padding: 10px 14px; margin-bottom: 14px; color: var(--text); }
.plain-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.plain-list { border: 1px solid var(--line); border-radius: 8px; background: var(--surface-2); padding: 16px 18px; min-width: 0; }
.plain-list h3 { font-size: 18px; margin-bottom: 8px; }
.plain-mark { display: inline-block; min-width: 1.2em; font-family: var(--mono); }
.plain-holds .plain-mark { color: var(--teal); }
.plain-wrong .plain-mark { color: var(--danger); }
.plain-unknown .plain-mark { color: var(--warn); }
.plain-next .plain-mark { color: var(--periwinkle); }
.plain-count { color: var(--faint); font-family: var(--mono); font-size: 14px; font-weight: 400; }
.plain-lead { margin: 0 0 8px; color: var(--muted); font-size: 13px; }
.plain-list ul { padding-left: 18px; }
.plain-list li { margin: 8px 0; font-size: 14px; overflow-wrap: anywhere; }
.plain-list li strong { color: var(--text); }
.plain-level { font-family: var(--mono); font-size: 11px; text-transform: uppercase; letter-spacing: .08em; border: 1px solid var(--line-strong); border-radius: 999px; padding: 1px 7px; margin-right: 4px; }
.plain-level[data-level="critical"] { color: var(--danger); }
.plain-level[data-level="warning"] { color: var(--warn); }
.plain-empty { margin: 0; color: var(--muted); font-size: 14px; }
.plain-not-covered { margin: 18px 0 0; color: var(--text); }
.plain-follows { margin: 10px 0 0; color: var(--faint); font-size: 13px; }
@media (max-width: 840px) {
  .plain-first-page { padding: 18px; }
  .plain-grid { grid-template-columns: 1fr; }
  .plain-title { font-size: 28px; }
}
`;

export const CERTIFICATE_CSS = `
:root {
  color-scheme: dark;
  --steel: #16212a;
  --surface: #1d2b35;
  --surface-2: #273946;
  --line: rgba(238, 244, 247, .13);
  --line-strong: rgba(238, 244, 247, .22);
  --text: #eef4f7;
  --muted: #b7c5cc;
  --faint: #8799a4;
  --teal: #2fc8a6;
  --teal-weak: rgba(47, 200, 166, .14);
  --periwinkle: #93a6da;
  --periwinkle-weak: rgba(147, 166, 218, .16);
  --warn: #e7bf72;
  --warn-weak: rgba(231, 191, 114, .16);
  --danger: #f09a8f;
  --danger-weak: rgba(240, 154, 143, .14);
  --quiet: rgba(238, 244, 247, .08);
  --serif: "Instrument Serif", Georgia, "Times New Roman", serif;
  --sans: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  background: var(--steel);
  color: var(--text);
  font-family: var(--sans);
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
}
.certificate { max-width: 1120px; margin: 0 auto; padding: 44px 32px 64px; }
.hero { border-bottom: 1px solid var(--line); padding-bottom: 38px; }
.brand { display: flex; align-items: center; gap: 12px; margin-bottom: 44px; }
.brand-mark {
  display: inline-flex; align-items: center; justify-content: center;
  width: 34px; height: 34px; border-radius: 8px;
  background: var(--teal); color: #06231d; font-family: var(--serif); font-size: 24px;
}
.brand-name { font-family: var(--serif); font-size: 24px; }
.hero-grid { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 36px; align-items: end; }
.eyebrow {
  margin: 0 0 14px; color: var(--teal); font-family: var(--mono);
  font-size: 11px; letter-spacing: .18em; text-transform: uppercase;
}
h1, h2, h3, p { margin-top: 0; }
h1 { margin-bottom: 24px; font-family: var(--serif); font-size: 64px; line-height: 1; font-weight: 400; letter-spacing: 0; }
.meta { display: grid; gap: 10px; margin: 0; max-width: 780px; }
.meta div { display: grid; grid-template-columns: 86px minmax(0, 1fr); gap: 16px; }
dt { color: var(--faint); font-family: var(--mono); font-size: 11px; text-transform: uppercase; letter-spacing: .12em; }
dd { margin: 0; color: var(--muted); overflow-wrap: anywhere; }
.score-panel { border: 1px solid var(--line-strong); border-radius: 8px; padding: 24px; background: var(--surface); }
.score-badge {
  display: inline-flex; margin-bottom: 14px; border: 1px solid rgba(147, 166, 218, .38);
  border-radius: 999px; padding: 5px 10px; color: var(--periwinkle);
  background: var(--periwinkle-weak); font-family: var(--mono); font-size: 12px;
}
.score { display: inline; font-family: var(--mono); font-size: 56px; line-height: 1; color: var(--teal); }
.score-unit { display: inline; margin-left: 6px; color: var(--faint); font-family: var(--mono); }
.verdict { margin-top: 12px; font-family: var(--serif); font-size: 30px; color: var(--periwinkle); }
.insufficient-note { margin-top: 10px; color: var(--muted); font-size: 13px; line-height: 1.5; }
.subscores { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 18px; color: var(--muted); font-family: var(--mono); font-size: 12px; }
.coverage-note { margin-top: 8px; color: var(--faint); font-family: var(--mono); font-size: 11px; }
.source-counts { margin: 8px 0 0; padding-left: 18px; font-family: var(--mono); font-size: 12px; color: var(--muted); }
.findings-first-summary { margin-top: 20px; border: 1px solid var(--line-strong); border-radius: 8px; background: var(--surface); padding: 22px; }
.findings-first-summary ul { margin: 0; padding-left: 18px; display: grid; gap: 10px; }
.findings-first-empty { margin: 0; color: var(--muted); }
.verdict-explanation { margin: 10px 0 0; color: var(--muted); }
.relying-party-summary, .glossary { margin-top: 28px; border: 1px solid var(--line-strong); border-radius: 8px; background: var(--surface); padding: 22px; }
.relying-party-summary dl { display: grid; gap: 14px; margin: 0; }
.relying-party-summary dl div { display: grid; grid-template-columns: 190px minmax(0, 1fr); gap: 18px; }
.relying-party-summary dt, .glossary dt { color: var(--text); }
.glossary dl { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 22px; margin: 0; }
.glossary dl div { border-top: 1px solid var(--line); padding-top: 10px; }
.glossary dd { margin-top: 4px; font-size: 13px; }
/* Track A3: native <details>/<summary> disclosure — the summary is the clickable control, a
   heading nests inside it as its accessible label (still exposed as a heading), and the heading's
   own vertical margin is neutralized by making it inline, so the marker sits flush against it. */
summary { cursor: pointer; }
summary h2, summary h3 { display: inline; }
summary::marker { color: var(--periwinkle); }
summary:focus-visible { outline: none; box-shadow: 0 0 0 2px var(--periwinkle); border-radius: 3px; }
.glossary details[open] dl, .na-group[open] .na-list { margin-top: 16px; }
.trust-grid, .evidence-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; margin-top: 28px; }
.scan-limitations-section { margin-top: 28px; border-color: rgba(231, 191, 114, .44); }
.scan-limitations-section .scan-warning { list-style: none; margin-left: -18px; }
.external-findings-section { margin-top: 18px; }
.external-note { margin: 0 0 14px; color: var(--muted); font-size: 13px; }
.criteria-column, .evidence-section { border: 1px solid var(--line); border-radius: 8px; background: var(--surface); padding: 22px; }
h2 { font-family: var(--serif); font-size: 30px; font-weight: 400; letter-spacing: 0; margin-bottom: 18px; }
.criteria-list { display: grid; gap: 12px; }
.na-group { margin-top: 16px; padding-top: 14px; border-top: 1px dashed var(--line-strong); }
.na-heading { font-family: var(--sans); font-size: 12px; font-weight: 650; letter-spacing: .04em; text-transform: uppercase; color: var(--faint); margin: 0 0 10px; }
.na-list { display: grid; gap: 8px; font-size: 13px; }
.na-list li { margin: 0; color: var(--muted); }
.na-id { color: var(--faint); font-family: var(--mono); font-size: 11px; margin-right: 6px; }
.na-reason { color: var(--muted); }
.na-reconciliation { display: block; margin-top: 4px; color: var(--muted); }
.na-reconciliation strong { color: var(--text); }
.criterion { border: 1px solid var(--line); border-radius: 8px; padding: 16px; background: var(--surface-2); }
.criterion-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; }
.criterion-id { color: var(--periwinkle); font-family: var(--mono); font-size: 12px; margin-bottom: 4px; }
h3 { font-size: 15px; line-height: 1.35; font-weight: 600; margin-bottom: 0; }
.criterion-score { margin-top: 12px; color: var(--text); font-family: var(--mono); font-size: 24px; }
.status-explanation, .scan-warning {
  margin: 10px 0 0; border-left: 3px solid var(--periwinkle); padding: 8px 10px;
  background: var(--periwinkle-weak); color: var(--muted); font-size: 12px; line-height: 1.5;
}
.scan-warning { border-left-color: var(--warn); background: var(--warn-weak); }
.status-explanation strong, .scan-warning strong { color: var(--text); }
.criterion-metrics { display: grid; gap: 7px; margin-top: 10px; padding: 0; list-style: none; font-size: 12px; }
.criterion-metrics li { display: flex; justify-content: space-between; gap: 12px; border-bottom: 1px solid rgba(238, 244, 247, .08); padding-bottom: 6px; }
.criterion-metrics strong { color: var(--text); font-weight: 650; }
.criterion-metrics span { color: var(--muted); }
.criterion-metrics .metric-weight { font-size: 10px; color: var(--faint); }
.criterion-metrics > li > .metric-value {
  min-width: 0; white-space: normal; overflow-wrap: anywhere; text-align: right;
}
.term-help { position: relative; cursor: help; outline: none; }
.term-help:focus-visible { box-shadow: 0 0 0 2px var(--periwinkle); border-radius: 3px; }
.term-tooltip {
  position: absolute; z-index: 100; left: 0; bottom: calc(100% + 8px); width: min(320px, 75vw);
  visibility: hidden; opacity: 0; pointer-events: none; white-space: normal;
  overflow-wrap: anywhere;
  border: 1px solid var(--line-strong); border-radius: 6px; padding: 9px 11px;
  background: #101b2a; color: var(--text); font-family: var(--sans); font-size: 12px;
  font-weight: 400; line-height: 1.45; text-transform: none; letter-spacing: normal;
  box-shadow: 0 10px 28px rgba(0, 0, 0, .55);
  transition: opacity .12s ease;
}
.term-help:hover > .term-tooltip, .term-help:focus-within > .term-tooltip { visibility: visible; opacity: 1; }
.metric-value .term-tooltip { left: auto; right: 0; }
.status { flex: none; border-radius: 999px; padding: 4px 9px; font-family: var(--mono); font-size: 11px; border: 1px solid var(--line-strong); }
.status[data-status="verified"] { color: var(--teal); background: var(--teal-weak); border-color: rgba(47, 200, 166, .42); }
.status[data-status="info"] { color: var(--periwinkle); background: var(--periwinkle-weak); border-color: rgba(147, 166, 218, .4); }
.status[data-status="warning"] { color: var(--warn); background: var(--warn-weak); border-color: rgba(231, 191, 114, .44); }
.status[data-status="critical"] { color: var(--danger); background: var(--danger-weak); border-color: rgba(240, 154, 143, .46); }
.status[data-status="unverified"] { color: var(--muted); background: var(--quiet); }
.status[data-status="insufficient_data"] { color: var(--muted); background: var(--quiet); border-style: dashed; }
ul { margin: 0; padding-left: 18px; }
li { margin: 8px 0; color: var(--muted); }
.criterion-evidence { margin-top: 12px; font-size: 13px; }
.evidence-section li strong { display: block; color: var(--text); font-size: 14px; }
.evidence-section li span { display: block; margin-top: 2px; font-size: 13px; }
code { color: var(--periwinkle); font-family: var(--mono); font-size: .92em; overflow-wrap: anywhere; }
a { color: var(--teal); text-decoration: none; }
a:hover { text-decoration: underline; text-underline-offset: 2px; }
@media (max-width: 840px) {
  .certificate { padding: 28px 18px 48px; }
  .hero-grid, .trust-grid, .evidence-grid { grid-template-columns: 1fr; }
  .relying-party-summary dl div, .glossary dl { grid-template-columns: 1fr; }
  h1 { font-size: 46px; }
}
`;
