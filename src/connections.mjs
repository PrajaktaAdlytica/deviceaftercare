import { casePages } from './dossier.mjs'
import { sources } from './records.js'

const files = sources(41)
const results = ['B2 installed', 'A1 → B2', 'Rev C · R7', 'R7 absent']
const titles = ['Work order', 'Option record', 'Service bulletin', 'Signed checklist']
const inspect =
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10" cy="10" r="6"/><path d="M15 15l6 6M7 10h6M10 7v6"/></svg>'

// Keep the AI overlays separate from the four printed source records.
export const connections = `
<section class="record-map" aria-label="How document AI connects four records" inert>
  <div class="record-map-canvas">
    <div class="trace-heading">
      <span>THE SOLUTION　/　DOCUMENT AI</span>
      <h2>One repair. <br>Four records.</h2>
    </div>
    <svg class="wiring" aria-hidden="true" fill="none">
      ${results.map(() => `<g><path class="guide"/><path class="signal" pathLength="1"/><path class="pulse" pathLength="1"/><circle r="4"/></g>`).join('')}
    </svg>
    <div class="ai-junction" aria-hidden="true">
      <i></i><strong>AI</strong>
    </div>
    ${casePages
      .map(
        (page, i) => `<div class="trace-file">
      <div class="sheet-face">${page}</div>
      <button class="trace-open" aria-label="Inspect ${titles[i]} · ${files[i][0]}" aria-haspopup="dialog">${inspect}</button>
      <span class="trace-result" aria-hidden="true">${results[i]}</span>
    </div>`,
      )
      .join('')}
    <div class="trace-summary">
      <div class="trace-meter" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div aria-live="polite" aria-atomic="true"><h3></h3><p></p></div>
      <small>MX-041　/　Demo · Simulated data</small>
      <button type="button" class="lens-jump">How Document AI helps ↓</button>
    </div>
  </div>
</section>
<dialog class="source-zoom" aria-labelledby="zoom-name">
  <div class="zoom-head"><span>Demo · Simulated data</span><button aria-label="Close document" autofocus>×</button></div>
  <div class="zoom-page"></div>
  <h2 id="zoom-name" aria-live="polite"></h2><p></p>
  <div class="zoom-nav"><button>← Previous</button><span></span><button>Next →</button></div>
</dialog>`
