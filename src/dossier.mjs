import { sources, labels } from './records.js'

// Printed mock-ups for the same case as the review workbench. Keep annotations
// outside the source text, especially on G1 where R7 does not appear.
const files = sources(41)
const signature = `<svg viewBox="0 0 135 42" aria-label="Fictional signature" role="img"><path d="M4 31C48 15 49 -17 31 14S14 43 30 27S37 30 42 26L47 22Q48 36 72 6C64 26 54 38 53 34C51 30 73 13 77 15Q80 17 72 25Q84 17 85 19Q80 31 92 21T100 22L112 17M31 36Q75 26 130 28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`
export const monitor = `<svg viewBox="0 0 154 105" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
<path d="M11 21L87 25Q96 25 96 34L92 92Q92 98 85 98L10 91Q4 90 4 84L6 28Q6 21 11 21ZM9 21L29 14L109 18Q117 18 117 28L114 80Q114 88 108 90L89 98M92 26L112 19M28 15Q37 2 49 3L91 6Q98 6 106 18L95 18Q91 10 85 10L54 8Q44 7 41 15Z"/>
<path d="M12 27L90 31L87 81L10 75Z" fill="#eaf2ff"/><circle cx="79" cy="89" r="4"/><path d="M15 83L26 84M30 84L37 85M103 38L110 35L109 69L102 72Z"/>
<path d="M119 40L144 33M119 67L144 60" stroke-dasharray="2 3"/><path d="M130 36L147 30L151 32L150 65L134 72L129 71Z" fill="#ffdc68"/><path d="M130 36L135 38L151 32M135 38L134 72"/></svg>`
const pages = [
  `<div class="doc-figure"><div><small>Equipment</small><b>Patient monitor</b><small>Serial number</small><b>MX-041</b></div>${monitor}</div>
  <div class="doc-section"><small>Service summary</small><p>Module replaced on MX-041.</p><div class="field"><span>Installed option</span><mark>B2</mark></div></div>`,
  `<div class="doc-figure"><div><small>Serial number</small><b>MX-041</b></div><strong class="doc-stamp">Approved</strong></div>
  <div class="doc-section"><small>Configuration change</small><div class="doc-swap"><span>A1</span><i></i><mark>B2</mark></div><p>Serial number unchanged.</p></div>`,
  `<div class="doc-figure"><div><small>Document version</small><b>Revision C</b></div><div><small>Reference</small><b>Page 3</b></div></div>
  <div class="doc-section"><small>Option applicability</small><p>Applicable entry for the installed option.</p><div class="field"><span>Option B2</span><mark>Entry R7</mark></div></div>`,
  `<div class="doc-figure"><div><small>Serial number</small><b>MX-041</b></div><div><small>Form type</small><b>Generic</b></div></div>
  <div class="doc-section"><div class="field"><span>General checks</span><b>✓ Complete</b></div><div class="field"><span>Sign-off</span><b>✓ Signed</b></div></div>`,
]
export const casePages = pages.map(paper)
function paper(body, i) {
  const [id, date] = files[i]
  return `<article class="case-paper" aria-label="${id}" aria-hidden="true">
    <div class="paper-print">
      <div class="paper-head"><span><i></i>Biomedical engineering</span><b>${id.split(' · ')[0]}</b></div>
      <div class="doc-heading"><h3>${['Work order', 'Option record', 'Service bulletin', 'Signed checklist'][i]}</h3><p>${date.split(' · ')[0]}</p></div>
      ${body}
      <div class="paper-foot"><span><small>${i === 2 ? 'Document control' : 'Recorded by'}</small>${i === 2 ? 'SB-12 / C' : signature}</span><span class="barcode">MX-041　/　0${i + 1}</span></div>
    </div>
    <div class="scan-rail" aria-hidden="true"><span>AI</span></div>
  </article>`
}
// The supplement is a separate record. G1 remains signed and missing R7.
const [readingId, readingDate] = files[4]
export const readingSheet = `
<section class="reading-sheet" id="reading-41" aria-labelledby="reading-name" inert>
  <div class="reading-header">
    <span>Demo · Simulated data</span>
    <button type="button" class="reading-close" aria-label="Close supplemental reading" title="Close reading">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 18 18M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
    </button>
  </div>
  <div class="reading-title">
    <span><b>${readingId}</b> / ${readingDate}</span>
    <h3 id="reading-name" tabindex="-1">Supplemental reading</h3>
  </div>
  <dl class="reading-identifiers">
    <div><dt>Serial</dt><dd>MX-041</dd></div>
    <div><dt>Option</dt><dd>B2</dd></div>
    <div><dt>Revision</dt><dd>C</dd></div>
  </dl>
  <div class="reading-result">
    <div><span>Entry</span><span>Test evidence</span></div>
    <div>
      <svg viewBox="0 0 400 54" preserveAspectRatio="none" aria-hidden="true">
        <path d="M4 32 Q128 24 395 27" fill="none" stroke="#ffdb61" stroke-width="40" pathLength="1"/>
      </svg>
      <b>R7</b><strong>Result recorded</strong>
    </div>
  </div>
  <div class="reading-signoff">
    <div><span>Recorded by</span>${signature}</div>
    <div class="open-note">Unresolved<small>Assigned to M. Rao</small></div>
    <div class="review-seal" aria-hidden="true">
      <svg viewBox="0 0 224 84" fill="none" stroke="currentColor">
        <rect x="2" y="2" width="220" height="80" rx="7" stroke-width="4"/>
        <rect x="8" y="8" width="208" height="68" rx="3" stroke-width="1.6"/>
        <path d="M17 52H207 M18 32L26 40L39 23" stroke-width="3.5"/>
        <g fill="currentColor" stroke="none" text-anchor="middle">
          <text x="123" y="43" font-family="M,sans-serif" font-size="30" font-weight="800" letter-spacing=".4">REVIEWED</text>
          <text x="112" y="69" font-family="monospace" font-weight="700" font-size="13" letter-spacing="1">J. PARK · RD-41</text>
        </g>
      </svg>
    </div>
  </div>
  <div class="reading-foot"><span>Service evidence　/　041</span><span class="barcode">RD-41</span></div>
</section>`

export const dossier = `
<section class="ai-shot" aria-label="Service Evidence Review" inert>
  <div class="review-copy">
    <div class="ai-title">
      <span class="case-label">MX-041　/　Demo · Simulated data</span>
      <h2>How AI reviews<br>the evidence<span>.</span></h2>
    </div>
    <div class="ai-index">
      <div class="ai-rows" role="group" aria-label="Select a document">
        ${pages.map((_, i) => `<button type="button"><i>0${i + 1}</i><span>${labels[i]}</span><strong>${['B2 installed', 'A1 → B2', 'Rev C · R7', 'R7 missing'][i]}</strong></button>`).join('')}
      </div>
      <p class="ai-excerpt"></p>
      <div class="scan-nav"><button class="device-jump">← Device</button><button class="to-ticket">Open test ticket　→</button></div>
    </div>
  </div>
  <div class="ticket-copy" inert>
    <span class="case-label">Interactive test ticket　/　041</span>
    <h2>One signature.<br>One missing entry.</h2>
    <p>The signed checklist leaves R7 unproven. Inspect the separate reading before you decide.</p>
    <div><button class="from-ticket">← Review documents</button><a href="/demo/">Full workbench ↗</a></div>
  </div>
  <div class="folio">
    ${casePages.join('')}
    ${readingSheet}
    <div class="ticket-paper">
      <div class="scan-finding" aria-hidden="true"><b>R7</b><span>AI finding<strong>No R7 entry on G1</strong></span></div>
      <div id="ticket" class="record" aria-live="polite" inert></div>
    </div>
  </div>
</section>`
