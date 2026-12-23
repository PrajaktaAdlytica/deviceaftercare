// Original vector instrument illustrations. Movement is specified in each
// drawing's coordinate system so the layers travel together at phone sizes.
const repeat = (n, draw) => Array.from({ length: n }, (_, k) => draw(k)).join('')
const fly = (x, y, r, inside, s = 1) => `<g data-flight="${x} ${y} ${r} ${s}">${inside}</g>`
const at = (x, y, inside, r = 0, s = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${inside}</g>`
const label = (x, y, str, size = 20, color = '#142957', extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" ${extra}>${str}</text>`
const rect = (x, y, w, h, r, c, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${extra}/>`
const mark = `<path d="M3 8V29H15C34 29 34 3 15 3H9V22H15C24 22 24 10 15 10H14" stroke="currentColor" stroke-width="4" fill="none"/>`
const barcode = (x, y, n = 30) =>
  repeat(n, (i) => rect(x + i * 3.75, y, i % 3 === 0 ? 3 : 1.45, 25 - (i % 4), 0, '#233660'))
const defs = `<defs>
<linearGradient id="snow" x2=".92" y2="1"><stop stop-color="#fff"/><stop offset=".57" stop-color="#f9fcff"/><stop offset="1" stop-color="#dae8ff"/></linearGradient>
<linearGradient id="marine" x2=".36" y2="1"><stop stop-color="#89bdff"/><stop offset=".27" stop-color="#437ff4"/><stop offset=".67" stop-color="#2157d1"/><stop offset="1" stop-color="#103688"/></linearGradient>
<linearGradient id="gold3" x2=".72" y2="1"><stop stop-color="#fff9ae"/><stop offset=".38" stop-color="#ffe161"/><stop offset="1" stop-color="#ffb820"/></linearGradient>
<linearGradient id="metal3" x2="1" y2=".4"><stop stop-color="#849ec9"/><stop offset=".13" stop-color="#f5fcff"/><stop offset=".28" stop-color="#adc7f7"/><stop offset=".61" stop-color="#607aaf"/><stop offset=".85" stop-color="#eaf3ff"/><stop offset="1" stop-color="#7895c9"/></linearGradient>
<linearGradient id="night3" x2=".76" y2="1"><stop stop-color="#315eae"/><stop offset="1" stop-color="#091d51"/></linearGradient>
<linearGradient id="ray3"><stop stop-color="#3d88ff" stop-opacity="0"/><stop offset=".5" stop-color="#4d9aff" stop-opacity=".5"/><stop offset="1" stop-color="#317cff" stop-opacity="0"/></linearGradient>
</defs>`
const ink = '#172e62',
  paper = 'url(#snow)',
  blue = 'url(#marine)',
  gold = 'url(#gold3)',
  metal = 'url(#metal3)',
  night = 'url(#night3)'
const stroke = (d, c, w = 3, attrs = '') =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${attrs}/>`
const rules = (x, y, w, n) =>
  repeat(n, (i) => rect(x, y + 18 * i, w * (i === n - 1 ? 0.58 : 1), 6, 3, '#c4d6f4'))
const leaf = (title, ref, flag, body) =>
  `<g class="stock">${rect(1, 6, 302, 372, 16, '#98b0da')}${rect(0, 0, 302, 372, 16, paper, 'stroke="#becde8" stroke-width="2"')}${at(23, 18, mark, 0, 0.85)}${label(63, 39, ref, 15)}${rect(22, 62, 258, 1.5, 0, '#96afd9')}${label(22, 107, title, 28)}${body || rules(24, 138, 241, 4)}${rect(22, 226, 258, 54, 7, gold)}${label(37, 260, flag, 21)}${rules(24, 310, 112, 2)}${barcode(169, 308, 29)}</g>`
const sign = (good = true) =>
  `<g class="stock"><circle cy="6" r="66" fill="${good ? '#123877' : '#bb7a0b'}"/><circle r="66" fill="${good ? blue : gold}" stroke="${good ? '#a0c4ff' : '#fff1a6'}" stroke-width="3"/><circle r="55" stroke="#fff" opacity=".42" stroke-width="2" fill="none"/>${stroke(good ? 'M-29 0 -8 21 32 -22' : 'M0 -30V7M0 28v1', good ? '#ffe26b' : ink, 13)}</g>`
function folder(title, ref) {
  return (
    fly(
      0,
      -8,
      -4,
      at(78, 138, `<path d="M0 27Q0 0 25 0H153L192 36H444Q466 36 466 59V280H0Z" fill="${night}"/>`),
    ) +
    fly(-90, -88, -15, at(127, 53, leaf('Service record', 'WO-041', 'Option B2'), -9, 0.85)) +
    fly(78, -116, 17, at(229, 35, leaf(title, ref, 'MX-041'), 8, 0.85)) +
    fly(
      8,
      71,
      0,
      at(
        68,
        224,
        `<g class="stock"><path d="M0 0H490L469 215Q468 238 444 238H49Q23 238 20 215Z" fill="#09317f"/><path d="M0 0H490L468 210Q467 230 444 230H49Q25 230 22 210Z" fill="${blue}" stroke="#90bcff" stroke-width="2"/>${at(52, 41, mark, 0, 1.4)}${label(52, 166, title, 36, '#fff')}${label(54, 197, ref + '   /   MX-041', 16, '#c9dfff')}</g>`,
      ),
    ) +
    fly(102, 48, -27, at(491, 348, sign()))
  )
}
function scan(platform) {
  const line = platform ? 'SB-12' : 'G1'
  return (
    fly(
      -95,
      20,
      -12,
      at(
        70,
        102,
        leaf(
          platform ? 'Service bulletin' : 'Checklist',
          line,
          platform ? 'Revision C' : 'R7    /    —',
        ),
        -13,
        0.96,
      ),
    ) +
    fly(
      75,
      -65,
      9,
      at(
        242,
        20,
        leaf(
          'Test reading',
          'RD-41',
          'R7    /    Recorded',
          stroke(
            'M24 174H67L77 151 88 192 109 130 125 178H170L182 166 194 183 206 175H273',
            '#336bd8',
            3,
          ),
        ),
        8,
      ),
    ) +
    fly(
      20,
      58,
      -16,
      at(
        397,
        298,
        `<g class="stock">${stroke('M48 59 148 169', night, 42)}${stroke('M48 59 98 114', metal, 30)}<circle r="98" cy="6" fill="${night}"/><circle r="97" fill="${metal}"/><circle r="88" fill="${paper}" stroke="#203e7b" stroke-width="6"/>${rect(-65, -36, 130, 73, 9, gold)}${label(0, 20, 'R7', 54, ink, 'text-anchor="middle"')}${stroke('M-74 -18Q-65 -60 -18 -74', '#fff', 7)}</g>`,
      ),
    ) +
    `<g class="scanbeam">${rect(55, 175, 525, 31, 5, 'url(#ray3)')}${stroke('M62 205H572', '#6fbbff', 2)}</g>`
  )
}
function queue() {
  return (
    fly(-92, -65, -8, at(42, 78, leaf('Work order', 'WO-052', 'MX-052'), -7, 0.9)) +
    fly(98, 80, 13, at(317, 84, leaf('Test reading', 'RD-25', 'MX-025'), 9, 0.91)) +
    fly(0, -75, 0, at(314, 271, sign(false), 0, 0.91)) +
    fly(
      0,
      80,
      -3,
      at(
        141,
        399,
        `<g class="stock">${rect(0, 0, 350, 76, 38, night)}<circle cx="39" cy="38" r="28" fill="${gold}"/>${label(25, 46, 'MR', 18)}${label(89, 46, 'M. Rao   /   Open', 23, 'white')}</g>`,
      ),
    )
  )
}
function sample(pilot) {
  return (
    fly(
      -70,
      -50,
      -9,
      at(
        102,
        48,
        `<g class="stock">${rect(0, 10, 411, 375, 29, '#97b3ea')}${rect(0, 0, 411, 375, 29, paper, 'stroke="#b7cef9" stroke-width="2"')}${label(31, 49, pilot ? 'PILOT SAMPLE' : 'SERVICE EVIDENCE REVIEW', 18)}${label(30, 145, '50', 93)}${label(160, 133, 'work orders', 27)}${repeat(50, (k) => `<g class="matrix-cell" style="--k:${k % 10}">${rect(31 + (k % 10) * 36, 181 + Math.floor(k / 10) * 34, 24, 24, 6, k === 49 ? gold : blue)}</g>`)}</g>`,
        -6,
      ),
    ) +
    (pilot
      ? fly(
          100,
          50,
          21,
          at(
            422,
            256,
            `<g class="stock">${rect(0, 7, 171, 171, 34, '#113576')}${rect(0, 0, 171, 171, 34, blue)}${label(28, 49, 'SCORECARD', 17, 'white')}${repeat(3, (i) => rect(28, 70 + 26 * i, [76, 96, 116][i], 14, 7, i === 1 ? gold : '#bfdcff'))}</g>`,
            8,
          ),
        )
      : fly(
          66,
          30,
          17,
          at(
            257,
            288,
            `<g class="stock">${rect(0, 7, 308, 143, 19, '#132f73')}${rect(0, 0, 308, 143, 19, night)}${label(26, 39, 'ANNUAL ESTIMATE', 16, '#bcd7ff')}${label(25, 103, '$66,000', 50, '#ffde5f')}</g>`,
            7,
          ),
        ))
  )
}
function siteBuilding() {
  const floor = (y) =>
    at(
      0,
      y,
      `<path d="M129 138 297 51 484 145 317 236Z" fill="#f6faff" stroke="#c7dbff" stroke-width="3"/><path d="M129 138V190L317 289V236Z" fill="#72a3f1"/><path d="M484 145V198L317 289V236Z" fill="url(#marine)"/>${repeat(7, (i) => `<path d="M${143 + i * 24} ${158 + i * 12.5}l15 8v21l-15-8Z" fill="#e6f3ff"/><path d="M${331 + i * 22} ${240 - i * 12}l13-7v21l-13 7Z" fill="#194286"/>`)}`,
    )
  return (
    `<g class="stock">${fly(0, 70, 0, floor(140))}${fly(0, 0, 0, floor(74))}${fly(0, -72, 0, floor(8) + at(304, 155, `<g transform="matrix(1 .52 -1 .52 0 0)">${rect(-51, -15, 102, 30, 4, gold)}${rect(-15, -51, 30, 102, 4, gold)}</g>`))}</g>` +
    fly(
      -55,
      14,
      -8,
      at(67, 302, `<circle r="53" fill="${blue}"/>${label(-25, 11, 'CE', 34, 'white')}`),
    ) +
    fly(67, -24, 8, at(532, 202, `<circle r="50" fill="${gold}"/>${label(-29, 10, 'ISO', 31)}`))
  )
}
function lock() {
  return `<g class="stock"><g class="shackle">${stroke('M-74 15V-50a74 74 0 0 1 148 0V12', night, 36)}${stroke('M-74 13V-53a74 74 0 0 1 148 0V13', metal, 28)}</g>${rect(-115, -14, 230, 192, 34, '#113780')}${rect(-115, -25, 230, 192, 34, blue, 'stroke="#94c5ff" stroke-width="3"')}<circle r="29" cy="53" fill="${gold}"/>${rect(-12, 59, 24, 55, 6, gold)}</g>`
}
function security(key) {
  const ticket =
    key === 'privacy'
      ? 'Data access'
      : key === 'terms'
        ? 'Terms of use'
        : key === 'trust'
          ? 'Review owner'
          : 'DeviceAftercare'
  return (
    fly(
      -95,
      -55,
      -12,
      at(
        47,
        153,
        `<g class="stock">${rect(0, 7, 454, 284, 26, '#99b5ed')}${rect(0, 0, 454, 284, 26, paper, 'stroke="#c2d5fe" stroke-width="2"')}${at(33, 32, mark, 0, 1.48)}${label(102, 69, ticket, 31)}${rect(34, 117, 78, 60, 10, gold)}${stroke('M33 143H112M74 118V177', '#c89c36', 2)}${rules(137, 126, 186, 2)}${barcode(34, 224, 46)}${label(253, 244, 'DA  /  041', 19)}</g>`,
        -13,
      ),
    ) +
    fly(97, 49, 21, at(420, 292, key === 'terms' ? sign() : lock(), 9, key === 'terms' ? 1.45 : 0.98))
  )
}
function message(walk) {
  if (walk)
    return (
      fly(
        -56,
        -29,
        -7,
        at(
          75,
          102,
          `<g class="stock">${rect(0, 8, 462, 313, 20, metal)}${rect(0, 0, 462, 311, 20, paper)}${rect(20, 21, 422, 231, 11, night)}${stroke('M57 140H126L147 93 169 175 205 65 241 140H405', '#759ef6', 3)}${rect(28, 276, 401, 7, 3, '#c3d3f4')}${rect(28, 276, 153, 7, 3, blue)}</g>`,
          -5,
        ),
      ) +
      fly(
        106,
        34,
        48,
        at(
          324,
          222,
          '<circle r="75" fill="url(#gold3)"/><path d="M-15 -32 37 0 -15 32Z" fill="#132e6d"/>',
        ),
      )
    )
  return at(
    78,
    95,
    `<g class="stock">${rect(0, 47, 449, 288, 22, night)}${fly(0, -110, -4, at(57, 34, rect(0, 0, 336, 260, 17, paper) + at(29, 30, mark) + rules(31, 95, 234, 4), -6))}<path d="M0 55 222 215 449 55V309Q449 337 421 337H27Q0 337 0 309Z" fill="${blue}"/><path d="M12 328 176 185 224 216 271 185 436 330" fill="#2d66db" stroke="#689fff" stroke-width="2"/>${at(225, 223, sign(), 0, 0.67)}</g>`,
    -5,
  )
}
function suite() {
  return repeat(4, (j) => {
    const k = 3 - j
    const plate = `<path d="M75 117 305 6 545 117V128L315 250 75 128Z" fill="#143480"/><path d="M75 117 305 6 545 117 315 236Z" fill="${k === 0 ? paper : k === 2 ? gold : blue}" stroke="#c6deff" stroke-width="2"/>${k === 0 ? at(310, 119, `<g transform="matrix(2.65 1.35 -2.65 1.35 0 -43)" color="#275ac8">${mark}</g>`) : ''}`
    return fly((k - 1.5) * 61, (k - 1.5) * 53, 0, at(0, 28 + k * 72, plate))
  })
}
function drawing(key) {
  switch (key) {
    case 'products':
      return suite()
    case 'platform':
    case 'review':
      return scan(key === 'platform')
    case 'queue':
      return queue()
    case 'return':
      return folder('Return record', 'RD-41')
    case 'solutions':
      return siteBuilding()
    case 'pricing':
    case 'pilot':
      return sample(key === 'pilot')
    case 'contact':
    case 'request-demo':
      return message(key === 'request-demo')
    case 'about':
    case 'configuration':
      return ''
    case '404':
      return at(318, 246, sign(false), 0, 2.1)
    default:
      return security(key)
  }
}
export function visual(key) {
  const device = ['configuration', 'about'].includes(key)
  return `<div class="feature-art art-${key}" aria-hidden="true">
 <svg class="plotter" viewBox="0 0 620 500" fill="none"><g stroke="currentColor" stroke-opacity=".37">
 ${repeat(9, (k) => stroke('M' + (70 + k * 60) + ' 10V490', 'currentColor', 0.65, 'stroke-dasharray="3 8"'))}
 ${repeat(7, (k) => stroke('M24 ' + (68 + k * 60) + 'H596', 'currentColor', 0.65, 'stroke-dasharray="3 8"'))}
 ${[0, 1].map((k) => [0, 1].map((j) => at(48 + 524 * k, 36 + 428 * j, stroke('M-11 0H11M0 -11V11', 'currentColor', 2))).join('')).join('')}
 </g></svg>
 ${device ? '<div class="sub-device"><img src="/assets/D.webp" alt=""><canvas></canvas></div>' : ''}
 <svg class="feature-piece" viewBox="0 0 620 500" color="#2456ba">${defs}${drawing(key)}</svg></div>`
}
export function stream(key) {
  const field = (type, paths) =>
    `<svg viewBox="0 0 1440 620" class="current ${type}" preserveAspectRatio="none" aria-hidden="true" fill="none">${paths}</svg>`
  if (['demo', 'queue', 'platform', 'review'].includes(key)) {
    const path =
      'M-40 413 H343 Q368 413 388 391 T427 413 H531 L560 449 590 298 624 489 647 413 H732 Q760 413 787 361 T843 413 H1166 L1208 349 1240 471 1288 223 1338 537 1373 413 H1520'
    return field(
      'signal-field',
      repeat(11, (i) => at(0, i * 6, stroke(path, 'currentColor', i === 0 ? 3 : 1))) +
        stroke(path, 'currentColor', 7, 'class="read-signal" stroke-dasharray="65 2400"'),
    )
  }
  if (['solutions', 'products', 'configuration'].includes(key)) {
    return field(
      'plan-field',
      repeat(24, (i) =>
        stroke(`M${420 + i * 81} 190l-990 515 M${1570 - i * 81} 190l990 515`, 'currentColor', 1.15),
      ),
    )
  }
  if (['pilot', 'pricing'].includes(key)) {
    return field(
      'score-field',
      repeat(20, (i) =>
        stroke(
          `M448 ${396 + i * 9} H670 Q710 ${396 + i * 9} 736 ${366 + i * 10} L829 ${258 + i * 12} Q852 ${229 + i * 12} 901 ${229 + i * 12} H1132 Q1192 ${229 + i * 12} 1235 ${188 + i * 12} L1480 ${8 + i * 13}`,
          'currentColor',
          1.25,
        ),
      ),
    )
  }

  return `<svg viewBox="0 0 1440 620" class="current" preserveAspectRatio="none" aria-hidden="true" fill="none">${repeat(28, (i) => stroke(`M-30 ${349 + i * 5}C339 ${734 - i * 2} 845 ${192 + i * 15} 1112 ${337 + i * 8}S1394 ${476 - i * 9} 1510 ${151 + i * 7}`, 'currentColor', 0.9))}</svg>`
}
