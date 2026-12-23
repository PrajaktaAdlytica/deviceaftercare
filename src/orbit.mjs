// Original instrument artwork. All four controls use the same product
// names, destinations and demo links as the rest of the site.
const icons = [
  'M4 7l12-5 12 5-12 5z M4 7v16l12 6 12-6V7 M16 12v17 M10 5l12 5v6',
  'M17 27H6V3h13l5 5v5 M18 3v6h6 M10 13h6 M10 18h3 M26 21a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0 M25 25l4 4',
  'M16 5H4v21h24V16 M4 18h7l2 4h6l2-4h7 M24 3v6 M24 12v.2',
  'M7 3h12l6 6v20H7z M18 3v7h7 M11 19l4 4 6-7',
]
const icon = (i) =>
  `<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[i]}"/></svg>`
const descriptions = [
  'Match the work order to the option record to confirm what changed on the monitor.',
  'Compare the signed checklist with the reading for the newly installed option.',
  'Give an engineer ownership of any evidence the review leaves unresolved.',
  'Keep the reviewer’s decision with the exact sources behind it.',
]
const lines = Array.from(
  { length: 25 },
  (_, i) =>
    `M-40 ${370 + 19 * i} C330 ${940 - 8 * i} 590 ${460 + 21 * i} 1080 ${624 - 6 * i} S1400 ${410 + 12 * i} 1700 ${100 + 18 * i}`,
).join(' ')
const marks = Array.from(
  { length: 120 },
  (_, i) => `<path transform="rotate(${i * 3} 300 300)" d="M300 34v${i % 5 ? 5 : 13}"/>`,
).join('')
export function orbit(products) {
  return `<section class="helios" aria-label="Solar tracker · Explore four products" inert>
    <div class="sky" aria-hidden="true">
      <svg class="orbit-field" viewBox="0 0 1600 900" preserveAspectRatio="none"><path d="${lines}" stroke="#75aeff" fill="none" stroke-width="0.85"/></svg>
    </div>
    <div class="orbit-layout">
      <div class="orbit-instrument">
        <div class="orrery">
          <svg class="orbit-rings" viewBox="0 0 600 600" aria-hidden="true" fill="none" stroke="#93bcff">
            <g opacity=".38">${marks}</g>
            <g opacity=".26"><circle cx="300" cy="300" r="276"/><circle cx="300" cy="300" r="245" stroke-dasharray="2 6"/>
            <circle cx="300" cy="300" r="122" stroke-dasharray="3 6"/><path d="M300 24v552M24 300h552M135 135l330 330M135 465l330-330" stroke-dasharray="3 7"/></g>
            <circle class="rail" cx="300" cy="300" r="214" stroke-width="1.6" pathLength="1" stroke-dasharray="1" transform="rotate(-135 300 300)"/>
            <circle cx="300" cy="300" r="155" opacity=".35"/>
            <path d="M145 300a155 155 0 0 1 310 0" stroke="#ffdf89" stroke-width="1.6" stroke-dasharray="2 5"/>
            <g class="clock-hand" stroke="#ffdd6b"><path d="M300 300H145" stroke-width="1.6"/><circle cx="145" cy="300" r="12" fill="#ffcd52" fill-opacity=".18"/><circle cx="145" cy="300" r="5" fill="#fff9da"/></g>
            <g class="bearing" stroke="#ffe27b" stroke-width="3" stroke-linecap="round"><path d="M211 105.4a214 214 0 0 1 178 0"/><path d="M296 59h8l-4 6Z" fill="#ffe27b"/></g>
          </svg>
          <div class="sun-core" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3.8"><path d="M3 8V29H15C34 29 34 3 15 3H9V22H15C24 22 24 10 15 10H14"/></svg>
          </div>
          <div role="group" aria-label="Select a product" class="orbit-nodes">
          ${products
            .map(
              ({
                name,
                i,
              }) => `<button class="planet" aria-pressed="${i === 0}" aria-controls="orbit-detail" style="--x:${[24.78, 75.22, 75.22, 24.78][i]}%;--y:${i < 2 ? 24.78 : 75.22}%">
            <span>${icon(i)}</span><b>${name}</b></button>`,
            )
            .join('')}
          </div>
        </div>
        <label class="orbit-time"><span>Solar tracker</span>
          <input type="range" aria-label="Simulated solar tracker hour" min="6" max="18" step=".5" value="12"><output>12:00</output>
        </label>
      </div>
      <div class="orbit-info">
        <div class="orbit-kicker"><span>Product suite</span><span class="orbit-index">01 / 04</span></div>
        <div id="orbit-detail" aria-live="polite" aria-atomic="true">
          ${products
            .map(
              ({ name, i, url, demo, action }) => `<div class="orbit-entry"${i ? ' hidden' : ''}>
            <h2>${name}</h2><p>${descriptions[i]}</p>
            <div class="case-trace"><small>MX-041　/　Demo · Simulated data</small><strong></strong></div>
            <div class="orbit-links"><a href="${url}" aria-label="Explore ${name}">Explore product <span>↗</span></a><a href="${demo}">${action} →</a></div>
          </div>`,
            )
            .join('')}
        </div>
        <div class="orbit-nav"><button aria-label="Previous product">←</button><button aria-label="Next product">→</button><span>Select a product or scroll</span></div><button class="trace-jump">Connect records ↓</button>
      </div>
    </div>
  </section>`
}
