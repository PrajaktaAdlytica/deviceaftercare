import { monitor } from './dossier.mjs'

const steps = [
  [
    'Match the installed option',
    'AI matches MX-041 on the work order and option record. Both list B2 as the new module.',
  ],
  [
    'Find the right revision',
    'AI suggests revision C for the service date. Page 3 of bulletin SB-12 links B2 to entry R7.',
  ],
  [
    'Locate the result',
    'G1 is signed but has no R7 entry. AI finds the result in RD-41 for MX-041, B2 and revision C.',
  ],
  [
    'Hand off to an engineer',
    'An authorized engineer checks the suggested match and decides whether to link RD-41 or keep the case open.',
  ],
]
const cases = [
  ['WO-041 + OR-41', 'Module change', '14 MAY 2026', 'Monitor MX-041'],
  ['SB-12  /  P. 03', 'Service bulletin', '01 MAY 2026', 'Option B2'],
  ['RD-41', 'Supplemental reading', '14 MAY 2026', 'Entry R7'],
  ['CASE 041', 'Evidence review', '14 MAY 2026', 'Source RD-41'],
]

const body = [
  `<g transform="translate(34 182) scale(1.16)" color="#234e9d">${monitor.replace('<svg ', '<svg width="154" height="105" ')}</g>
   <text x="123" y="338" text-anchor="middle">MX-041</text>
   <path d="M204 254H389" stroke="#7c9cda" stroke-dasharray="4 4"/>
   <text x="300" y="219" class="lf-micro" text-anchor="middle">INSTALLED</text>
   <rect x="256" y="229" width="88" height="55" rx="7" fill="#ffdc60"/>
   <text x="300" y="271" class="lf-large" text-anchor="middle">B2</text>
   <text x="300" y="311" text-anchor="middle">was A1</text>`,
  `<rect x="29" y="169" width="356" height="175" rx="12" fill="#eff5ff"/>
   <path d="M29 217H385 M207 169V344" stroke="#b9cff4"/>
   <g text-anchor="middle">
     <text x="118" y="207" class="lf-micro">REVISION</text><text x="296" y="207" class="lf-micro">PAGE</text>
     <rect x="62" y="227" width="112" height="52" rx="6" fill="#ffdc60"/>
     <text x="118" y="265" class="lf-mid">Rev C</text><text x="296" y="265" class="lf-mid">03</text>
     <text x="118" y="303">Option B2</text><text x="296" y="303">Entry R7</text>
   </g>
   <path d="M182 296h50m-6 -6 6 6-6 6" stroke="#346cdc" fill="none" stroke-width="2"/>`,
  `<g text-anchor="middle">
     <text x="85" y="176" class="lf-micro">SERIAL</text><text x="182" y="176" class="lf-micro">OPTION</text><text x="354" y="176" class="lf-micro">REVISION</text>
     <text x="85" y="213">MX-041</text><text x="182" y="213">B2</text><text x="354" y="213">C</text>
   </g>
   <path d="M30 235H384" stroke="#b9cff4"/>
   <text x="30" y="291" class="lf-micro">TEST EVIDENCE</text><text x="30" y="323">Recorded</text>
   <rect x="239" y="282" width="88" height="56" rx="7" fill="#ffdc60"/>
   <text x="283" y="325" class="lf-large" text-anchor="middle">R7</text>`,
  `<text x="225" y="166" class="lf-micro">SOURCE MATCH</text>
   <text x="214" y="211" class="lf-mid">R7</text><path d="M262 201h23m-6 -6 6 6-6 6" stroke="#346cdc" fill="none" stroke-width="2.5"/>
   <text x="383" y="211" class="lf-mid" text-anchor="end">RD-41</text>
   <g text-anchor="middle"><rect x="75" y="267" width="125" height="43" rx="6" fill="#ffdc60"/>
   <text x="137" y="296" font-size="20" data-verdict="">Pending</text><text x="137" y="337" class="lf-micro" data-owner="">ENGINEER</text></g>
   <g transform="translate(309 301)" stroke="#2662c7" stroke-width="3" fill="none">
     <circle r="43" fill="#edf5ff"/><circle cy="-11" r="12"/><path d="M-23 21v-4a23 13 0 0 1 46 0v4z"/>
   </g>`,
]
function sheet([id, title, date, ref], i) {
  return `<g class="lf-print" clip-path="url(#lf-mask-${i})">
    <text x="61" y="44" class="lf-micro">CLINICAL ENG.</text><text x="384" y="44" text-anchor="end" class="lf-micro">${id}</text>
    <text x="30" y="109" class="lf-title">${title}</text><text x="31" y="137" class="lf-micro">${date}</text>
    ${body[i]}
    <text x="30" y="410" class="lf-micro">${i === 3 ? '' : 'REFERENCE'}</text><text x="30" y="446">${ref}</text>
  </g>`
}
// Two instances of the same vector print keep the magnified text in register.
const instrument = `<svg class="lens-art" viewBox="0 0 640 640" aria-hidden="true">
 <defs>
   <linearGradient id="lf-paper" x2=".75" y2="1">
     <stop stop-color="#fff"/><stop offset=".68" stop-color="#fafdff"/><stop offset="1" stop-color="#e8f1ff"/>
   </linearGradient>
   <linearGradient id="lf-shell" x1=".16" x2=".86" y2=".86">
     <stop stop-color="#a6dfff"/><stop offset=".12" stop-color="#4c92fa"/><stop offset=".27" stop-color="#204595"/><stop offset=".44" stop-color="#679fee"/><stop offset=".69" stop-color="#1c3d92"/><stop offset=".88" stop-color="#081d54"/><stop offset="1" stop-color="#295aba"/>
   </linearGradient>
   <linearGradient id="lf-metal" x2="1" y2=".25">
     <stop stop-color="#284981"/><stop offset=".22" stop-color="#eeffff"/><stop offset=".44" stop-color="#9fbae0"/><stop offset=".6" stop-color="#f3ffff"/><stop offset="1" stop-color="#2e548e"/>
   </linearGradient>
   <linearGradient id="lf-grip">
     <stop stop-color="#193469"/><stop offset=".19" stop-color="#366ace"/><stop offset=".31" stop-color="#64a3ff"/><stop offset=".49" stop-color="#316de2"/><stop offset=".9" stop-color="#112e76"/><stop offset="1" stop-color="#061b4c"/>
   </linearGradient>
   <linearGradient id="lf-band"><stop stop-color="#ac6210"/><stop offset=".3" stop-color="#fff492"/><stop offset=".62" stop-color="#ffc636"/><stop offset="1" stop-color="#a55601"/></linearGradient>
   <radialGradient id="lf-core" cx=".33" cy=".13" r=".98"><stop stop-color="#70abff"/><stop offset=".4" stop-color="#326de3"/><stop offset=".88" stop-color="#183d93"/></radialGradient>
   <radialGradient id="lf-glass" cx=".47" cy=".48" r=".55">
     <stop stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#b6e8ff" stop-opacity=".05"/><stop offset=".86" stop-color="#87c7ff" stop-opacity=".27"/><stop offset="1" stop-color="#234897" stop-opacity=".86"/>
   </radialGradient>
   <clipPath id="lf-aperture"><circle r="103"/></clipPath>
   ${cases.map((_, i) => `<clipPath id="lf-mask-${i}"><rect class="lf-slice" width="414" height="${i ? 0 : 478}"/></clipPath>`).join('')}
   <linearGradient id="lf-scan" x2="0" y2="1">
     <stop stop-color="#61c3ff" stop-opacity="0"/><stop offset=".95" stop-color="#85dcff" stop-opacity=".6"/><stop offset="1" stop-color="#356bed"/>
   </linearGradient>
   <g id="lf-sheet">
     <rect width="414" height="478" rx="15" fill="url(#lf-paper)" stroke="#afc7ec" stroke-width="1.6"/>
     <path d="M40 28v20M30 38h20" stroke="#326bdb" stroke-width="7"/>
     <path d="M30 65H384" stroke="#0f2555" stroke-width="2.5"/>
     <path d="M30 368H384" stroke="#b7ceef" stroke-width="1.6"/>
     <path d="${Array.from({ length: 42 }, (_, i) => `M${268 + i * 2.7} 396v${[32, 29, 34, 28][i % 4]}`).join('')}" stroke="#1a386a" stroke-width="1.6"/>
     ${cases.map(sheet).join('')}
     <g class="lf-sweep" opacity="0">
       <path d="M2 -46H412V0H2Z" fill="url(#lf-scan)"/>
       <path d="M2 0H412" stroke="#346beb" stroke-width="2"/>
       <circle cx="2" r="4" fill="#265dcf"/><circle cx="412" r="4" fill="#265dcf"/>
     </g>
   </g>
 </defs>
 <g class="lf-dial" fill="none" stroke="#5484dd">
   <circle cx="320" cy="320" r="315" stroke-opacity=".29"/>
   <circle cx="320" cy="320" r="298" stroke-opacity=".58" stroke-width="8" stroke-dasharray="1.3 8.06"/>
   <circle cx="320" cy="320" r="278" stroke-opacity=".4" stroke-dasharray="6 9"/>
   <path d="M-60 320h760 M320 -50v740" stroke-opacity=".3" stroke-dasharray="4 7"/>
   <path d="M-8 320H9M631 320h17M320 -8V9M320 631v17" stroke-width="3"/>
 </g>
 <g class="lf-stack">
   <g class="lf-back">
    <rect x="111" y="82" width="424" height="496" rx="21" fill="url(#lf-shell)" transform="rotate(10 320 320)"/>
    <rect x="108" y="81" width="414" height="478" rx="15" fill="#e3eeff" stroke="#8cb2f7" transform="rotate(6 320 320)"/>
    <rect x="99" y="80" width="414" height="478" rx="15" fill="#f3f9ff" stroke="#a1bfef" transform="rotate(1 320 320)"/>
    <path d="M489 132h45q12 0 12 12v74q0 10-10 10h-47" fill="#ffd547" transform="rotate(5 518 180)"/>
   </g>
   <use href="#lf-sheet" class="lf-top" transform="translate(93 77) rotate(-6 207 239)"/>
 </g>
 <g class="lf-loupe">
   <g class="lf-handle">
     <rect x="-16" y="110" width="32" height="52" rx="8" fill="url(#lf-metal)"/>
     <rect x="-23" y="139" width="46" height="135" rx="18" fill="url(#lf-grip)" stroke="#102e66"/>
     <rect x="-24" y="141" width="48" height="13" rx="4" fill="url(#lf-band)"/>
     <path d="M-22 163h44M-22 253h44" stroke="#a0c7ff" stroke-opacity=".7" stroke-width="2"/>
   </g>
   <circle cy="5" r="123" fill="#102b6d"/>
   <circle r="123" fill="url(#lf-shell)" stroke="#b5dfff" stroke-width="1.4"/>
   <circle r="118" fill="none" stroke="#95caff" stroke-width="1.5"/>
   <circle r="112" fill="url(#lf-metal)" stroke="#09255d" stroke-width="2"/>
   <circle r="106" fill="#112c65"/>
   <g clip-path="url(#lf-aperture)">
     <use href="#lf-sheet" class="lf-zoom"/>
   </g>
   <circle r="103" fill="url(#lf-glass)"/>
   <g class="lf-iris" opacity="0"><circle r="104" fill="url(#lf-core)"/><text text-anchor="middle" y="28" font-size="78" fill="#fff">AI</text></g>
   <path d="M-93 -19A95 95 0 0 1 10 -95" stroke="white" stroke-width="5" opacity=".8" fill="none" stroke-linecap="round"/>
   <path d="M79 -52A95 95 0 0 1 94 8" stroke="white" stroke-width="2.5" opacity=".78" fill="none"/>
   <path d="M-101 -57A116 116 0 0 1 -57 -101" stroke="#ffda56" fill="none" stroke-width="5" stroke-linecap="round"/>
 </g>
</svg>`
export const lens = `<section class="lens-story" aria-labelledby="lens-title">
  <div class="lens-frame">
    <div class="lens-title">
      <small>MX-041　/　Demo · Simulated data</small>
      <h2 id="lens-title">How Document <span>AI helps.</span></h2>
    </div>
    <div class="lens-visual">${instrument}</div>
    <div class="lens-steps" role="group" aria-label="Explore the evidence review">
      ${steps
        .map(
          (
            [title, text],
            i,
          ) => `<button type="button" aria-pressed="${i === 0}" aria-controls="lf-note-${i}"><b>0${i + 1}</b><span>${title}</span><i aria-hidden="true">↗</i></button>
      <div id="lf-note-${i}" class="lens-note"><h3>${title}</h3><p>${text}</p></div>`,
        )
        .join('')}
    </div>
    <a class="lens-cta" href="/demo/#reading">Inspect RD-41 <span aria-hidden="true">→</span></a>
  </div>
</section>`
