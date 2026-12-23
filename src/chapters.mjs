// The drawings belong to the page content, even without scroll effects.
const glyphs = [
  '<path d="M9 59h64M20 59V12h38v47M20 29H9v30M58 29h12v30M33 59V46h12v13M27 36h5m13 0h5M27 42h2m19 0h2"/><path d="M39 19v10m-5-5h10" stroke="#2762da" stroke-width="5"/>',
  '<path d="M26 21v-5q0-5 6-5h16q6 0 6 5v5h-6v-4H32v4Z"/><rect x="8" y="21" width="64" height="40" rx="6"/><path d="M8 30q3 10 24 10h16q20 0 24-10"/><rect x="33" y="34" width="14" height="12" rx="2" fill="#ffdc57"/>',
  '<rect x="7" y="13" width="66" height="42" rx="5"/><path d="M32 56l-2 6h20l-2-6M25 62h30M13 46h53V20H13z"/><path d="M17 35h11l4-8 6 13 5-9 3 4h14" stroke="#2762da"/>',
  '<path d="M14 14h52q6 0 6 6v26q0 6-6 6H38L21 64V52h-7q-6 0-6-6V20q0-6 6-6z"/><path d="M21 27h38M21 36h23"/><circle cx="56" cy="37" r="5" stroke="none" fill="#f5bd2f"/>',
  '<path d="m5 30 10-12 14 4 14-4 13 5 10-5 10 14-11 12-12 12q-5 5-10 2L17 43Z"/><path d="m29 22-6 11q-1 7 8 4l10-8 21 18M47 40l11 11M40 46l11 11M15 18l-8 17m59-17 8 17"/>',
  '<path d="M15 60V9h35l11 11v40ZM50 9v12h11M24 22h14M24 30h16M24 38h10"/><circle cx="52" cy="43" r="13" fill="#fff"/><path d="m62 53 10 10M46 43l4 4 8-9" stroke="#2762da"/>',
]
const sketch = (i) =>
  `<svg aria-hidden="true" class="chapter-icon" viewBox="0 0 80 72" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">${glyphs[i]}</svg>`
function illustrate(content, first) {
  let index = first
  return content.replaceAll('<article>', () => `<article>${sketch(index++)}`)
}
const instruments = `<svg class="faceplate" viewBox="0 0 500 500" fill="none" aria-hidden="true">
 <circle cx="250" cy="250" r="244" stroke="currentColor" stroke-opacity=".18"/>
 <circle cx="250" cy="250" r="231" stroke="currentColor" stroke-opacity=".54" stroke-dasharray="1 6.25" stroke-width="8"/>
 <circle cx="250" cy="250" r="213" stroke="currentColor" stroke-opacity=".4" stroke-dasharray="58 8 3 8" />
 <path d="M250 2v496M2 250h496" stroke="currentColor" stroke-opacity=".26" stroke-dasharray="5 4"/>
 <path d="M87 87A231 231 0 0 1 250 19M480 250a230 230 0 0 1-67 163" stroke="#f7bd39" stroke-width="5"/>
 </svg>`
function emblem(type, inner) {
  return `<div class="chapter-emblem ${type}" aria-hidden="true">${instruments}
    <svg viewBox="0 0 400 400" class="emblem-front" fill="none">
      <defs>
        <linearGradient id="${type}-blue" x2=".64" y2="1">
          <stop stop-color="#bcdcff"/><stop offset=".22" stop-color="#559aff"/><stop offset=".56" stop-color="#2866d7"/><stop offset="1" stop-color="#123280"/>
        </linearGradient>
        <linearGradient id="${type}-metal" x2=".86" y2=".76">
          <stop stop-color="#4e82d3"/><stop offset=".22" stop-color="#fff"/><stop offset=".46" stop-color="#8eaff0"/><stop offset=".73" stop-color="#f0fcff"/><stop offset="1" stop-color="#4977cf"/>
        </linearGradient>
      </defs>${inner}</svg></div>`
}
const shield = emblem(
  'trust-art',
  `
 <g stroke-linejoin="round">
  <path d="M200 52 333 99V192Q333 299 200 358Q67 299 67 192V99Z" fill="#1b4394" stroke="#143778" stroke-width="4"/>
  <path d="M200 42 333 89V182Q333 289 200 348Q67 289 67 182V89Z" fill="url(#trust-art-metal)" stroke="#fff" stroke-width="2"/>
  <path d="M200 57 320 99V181Q320 278 200 332Q80 278 80 181V99Z" fill="url(#trust-art-blue)" stroke="#194497" stroke-width="3"/>
  <path d="M200 69 309 108V181Q309 270 200 320Q91 270 91 181V108Z" stroke="#b3dfff" stroke-width="2"/>
  <path d="M200 69 309 108V181Q309 270 200 320Z" fill="#071b63" opacity=".18"/>
  <path class="shield-check" d="m139 191 43 44 81-91" pathLength="1" stroke="#ffdf5f" stroke-linecap="round" stroke-width="23"/>
 </g>`,
)
const question = emblem(
  'question-art',
  `
 <g stroke-linejoin="round">
  <path d="M103 85h194q46 0 46 46v104q0 46-46 46H195l-80 59 7-59h-19q-46 0-46-46V131q0-46 46-46Z" fill="#0c2a75" stroke="#0c2a75" stroke-width="15"/>
  <path d="M103 74h194q46 0 46 46v104q0 46-46 46H195l-80 59 7-59h-19q-46 0-46-46V120q0-46 46-46Z" fill="url(#question-art-blue)" stroke="url(#question-art-metal)" stroke-width="12"/>
  <path d="M164 148q0-31 36-31 36 0 36 30c0 28-36 24-36 54" stroke="#ffdf5f" stroke-width="19" stroke-linecap="round"/><circle cx="200" cy="233" r="11" fill="#ffdf5f"/>
 </g>`,
)
const monitor = `<div class="chapter-emblem closing-art" aria-hidden="true">${instruments}<canvas width="540" height="540"></canvas></div>`
const perforation = `<div class="offer-band" aria-hidden="true"><svg viewBox="0 0 560 92" preserveAspectRatio="none" fill="none">
  ${Array.from({ length: 13 }, (_, i) => `<path d="M-10 ${84 - i * 5} C124 ${98 - i * 8} 159 ${-35 + i * 7} 272 ${28 + i * 3} S430 ${108 - i * 3} 570 ${12 + i * 6}" stroke="${i === 4 ? '#ffda51' : '#a8cdfc'}" stroke-width="${i === 4 ? 3 : 1.1}"/>`).join('')}
  </svg></div>`
const artNumbers = [
  Array.from(
    { length: 50 },
    (_, i) =>
      `<rect x="${7 + (i % 10) * 11}" y="${8 + Math.floor(i / 10) * 12}" rx="1.8" width="7" height="8" fill="${i === 49 ? '#ffdc53' : '#a7c6ff'}"/>`,
  ).join(''),
  [0, 1, 2, 3]
    .map(
      (i) =>
        `<g transform="translate(${6 + 19 * i} ${20 - 5 * i})"><rect width="39" height="49" rx="4" fill="#244795" stroke="#a9caff" stroke-width="2"/><path d="M8 12h23M8 20h23M8 28h14" stroke="${i === 3 ? '#ffdc53' : '#a9caff'}" stroke-width="3"/></g>`,
    )
    .join(''),
  '<g fill="none" stroke-width="7" stroke-linecap="round"><path d="M8 56a24 24 0 1 1 42 0M70 56a24 24 0 1 1 42 0" stroke="#a9caff"/><path d="M29 46l11-15M91 46l-9-17" stroke="#ffdc53"/></g>',
]
export function scene(name, html) {
  let counter = 0
  const panels = {
    conflict: () =>
      html
        .replace('Document AI for clinical engineering', 'Case 052　/　Conflicting evidence')
        .replace('Four records. <em>One missing link.</em>', 'Right test. <em>Wrong monitor.</em>')
        .replace(
          'Does this test result belong to the repaired monitor? DeviceAftercare matches service records and flags gaps for an engineer to review.',
          'The work order names MX-052. The reading names MX-025. Select a source to see where the records disagree.',
        )
        .replace('href="#solution" class="link"', 'href="#ai" class="link"'),
    roles: () => illustrate(html, 0),
    scope: () =>
      html
        .replaceAll('</b>', '</b><span>')
        .replaceAll('</article>', '</span></article>')
        .replaceAll(
          '<article>',
          () =>
            `<article><svg class="scope-art" viewBox="0 0 120 76" aria-hidden="true">${artNumbers[counter++]}</svg>`,
        ),
    offer: () => html.replace('<div class="record">', '<div class="record">' + perforation),
    company: () => illustrate(html, 3),
    trust: () =>
      html
        .replace('<div class="wrap">', '<div class="wrap">' + shield + '<div class="trust-copy">')
        .replace('</section>', '</div></section>'),
    questions: () => html.replace('<div class="steps">', question + '<div class="steps">'),
    invitation: () =>
      html
        .replace('<div class="wrap">', '<div class="wrap">' + monitor + '<div class="closing-copy">')
        .replace('</section>', '</div></section>'),
  }
  return `<div class="chapter" data-scene="${name}">${panels[name]?.() ?? html}</div>`
}
export function chapters({ ai, engineer, uses, stats, dash, prices, reviews, trust, faqs, cta }) {
  const names = [
    'conflict',
    'engineer',
    'roles',
    'scope',
    'sample',
    'offer',
    'company',
    'trust',
    'questions',
    'invitation',
  ]
  return [ai, engineer, uses, stats, dash, prices, reviews, trust, faqs, cta]
    .map((html, i) => scene(names[i], html))
    .join('')
}
