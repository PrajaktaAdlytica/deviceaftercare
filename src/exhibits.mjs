import { parts } from './assembly.js'
// An exhibit is a live diagram cut from the same fictional records as the workbench.
import { icon, productIcons } from './chrome.mjs'
import { scene } from './chapters.mjs'
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const navy = '#112853',
  blue = '#3069df',
  ice = '#99c4ff',
  gold = '#ffda58',
  white = '#fff'
const g = (x, y, body, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">${body}</g>`
const piece = (x, y, r, body) => `<g data-part="${x} ${y} ${r}">${body}</g>`
const focus = (i, body) => `<g class="emphasis e${i}">${body}</g>`
const rect = (x, y, w, h, c = white, r = 10, more = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${more}/>`
const path = (d, c = blue, w = 2, more = '') =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`
const draw = (d, c, w) => path(d, c, w, 'pathLength="1" class="ink"')
const circle = (x, y, r, c, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${more}/>`
const text = (x, y, word, n = 19, c = navy, align = 'start') =>
  `<text x="${x}" y="${y}" fill="${c}" font-size="${n}" text-anchor="${align}">${word}</text>`
const label = (x, y, word, c = navy, ink = white, w = 151) =>
  g(x, y, rect(-w / 2, -24, w, 48, c, 24) + text(0, 7, word, 20, ink, 'middle'))
const stamp = (x, y, key, c = blue, fg = white, r = 36) =>
  g(
    x,
    y,
    circle(0, 5, r, '#102c6b33') +
      circle(0, 0, r, c) +
      `<svg x="-${r * 0.55}" y="-${r * 0.55}" width="${1.1 * r}" height="${1.1 * r}" color="${fg}">${icon(key).replace('class="glyph"', 'width="100%" height="100%"')}</svg>`,
  )
const ruled = (x, y, w, count) =>
  many(count, (i) => rect(x, y + 18 * i, i === count - 1 ? w * 0.63 : w, 7, '#c3d4f0', 3))
const deviceDrawing = [0, 2, 5, 7, 8, 9]
  .map((idx, i) => {
    const shape = parts[idx],
      clip = 'outline-' + idx
    return piece(
      i < 3 ? -42 : 60 * (i - 2),
      i === 1 ? -75 : 0,
      0,
      `<clipPath id="${clip}"><path clip-rule="evenodd" d="${(idx === 5 ? [shape.paths[0]] : shape.paths).join(' ')}"/></clipPath><image clip-path="url(#${clip})" width="1448" height="1086" href="/assets/D.webp"/>`,
    )
  })
  .join('')
function config() {
  return (
    many(4, (i) =>
      circle(
        325,
        260,
        105 + i * 43,
        'none',
        `stroke="#87bdff" stroke-opacity=".45" stroke-dasharray="${i % 2 ? '3 7' : '1 1'}"`,
      ),
    ) +
    `<g transform="translate(48 44) scale(.38)">${deviceDrawing}</g>` +
    draw('M211 179H104L55 103M381 206V60H486M543 255H629V416H576', ice, 2.6) +
    focus(0, piece(0, -106, -12, label(104, 85, 'MX-041', white, navy))) +
    focus(1, piece(116, -58, 13, label(543, 60, 'A1 → B2', gold, navy))) +
    focus(2, piece(24, 118, 4, label(475, 416, 'SB-12  /  Rev C', white, navy, 205))) +
    label(248, 474, '14 MAY 2026', '#234785', white, 190)
  )
}
const wave =
  'M0 0H56l14-12 17 30L112-50 140 38 158 0H221q24-40 42 0H320l12-12 15 23 25-56 19 79 17-34H495'
function review() {
  const paper = (x, y, name, ref, empty, r) =>
    g(
      x,
      y,
      rect(0, 8, 566, 203, '#10366e28', 17) +
        rect(0, 0, 566, 203, white, 17, 'stroke="#b4c6e6" stroke-width="2"') +
        text(31, 42, name, 24) +
        text(531, 40, ref, 18, blue, 'end') +
        rect(28, 60, 510, 123, empty ? '#fff5d5' : '#e9f4ff') +
        many(24, (i) => path('M' + (42 + i * 21) + ' 64v114', '#2e528218', 1)) +
        g(
          36,
          121,
          empty ? path('M0 0H495', '#c08b22', 2, 'stroke-dasharray="7 8"') : draw(wave, blue, 4),
        ) +
        (empty ? label(282, 121, 'R7  /  Missing', gold, navy, 184) : ''),
      r,
    )
  return (
    focus(0, piece(-298, -56, -15, paper(45, 58, 'Signed checklist', 'G1', true, -4))) +
    focus(1, piece(318, 44, 11, paper(73, 249, 'Supplemental reading', 'RD-41', false, 3))) +
    focus(
      2,
      piece(
        60,
        190,
        -25,
        label(465, 467, 'R7 recorded', navy, white, 212) + stamp(563, 466, 'check', gold, navy, 31),
      ),
    ) +
    draw('M305 177V266Q305 278 320 278H444', blue, 3)
  )
}
function queue() {
  const serial = (x, id, ref, r) =>
    g(
      x,
      54,
      rect(0, 8, 270, 181, '#d0a660', 15) +
        rect(0, 0, 270, 181, white, 15) +
        text(23, 39, ref) +
        many(50, (i) => rect(22 + i * 4.5, 57, 1 + (i % 3), 42 - (i % 6), navy, 0)) +
        text(22, 154, 'MX-0', 39) +
        rect(124, 110, 84, 59, gold, 6) +
        text(136, 154, id, 39),
      r,
    )
  return (
    draw('M163 210V269Q163 289 187 289H474Q510 289 510 257V205M340 290V422', navy, 4) +
    focus(0, piece(-304, 28, 9, serial(26, '52', 'Work order   /   WO-052', -4))) +
    focus(1, piece(285, -21, -9, serial(393, '25', 'Reading   /   RD-25', 4))) +
    piece(0, -170, 0, label(340, 291, 'Serial mismatch', navy, white, 228)) +
    focus(
      2,
      piece(
        0,
        171,
        0,
        g(
          149,
          395,
          rect(0, 7, 380, 90, '#c69233', 45) +
            rect(0, 0, 380, 90, white, 45) +
            stamp(48, 45, 'user', blue, white, 35) +
            text(101, 39, 'M. Rao', 27) +
            text(101, 67, 'Assigned reviewer', 17) +
            label(307, 45, 'Open', gold, navy, 103),
        ),
      ),
    )
  )
}
function archive() {
  const file = (i, title, short) =>
    g(
      81 + 43 * i,
      53 + i * 93,
      rect(0, 10, 438, 235, '#11295766', 17) +
        rect(0, 0, 438, 235, i === 0 ? '#8db9ff' : i === 1 ? '#d4e7ff' : white, 17) +
        text(28, 49, title, 26) +
        text(409, 49, short, 20, navy, 'end') +
        path('M28 75H410', '#abc5e9') +
        ruled(28, 107, 275, 4),
      -7 + i * 4,
    )
  return (
    ['Source index', 'Review history', 'Return record']
      .map((name, i) =>
        focus(
          i,
          piece(
            (i - 1) * 212,
            -260 + i * 197,
            (i - 1) * 28,
            file(i, name, ['RD-41', 'J. Park', 'MX-041'][i]),
          ),
        ),
      )
      .join('') +
    piece(
      205,
      118,
      85,
      g(
        545,
        375,
        circle(0, 8, 84, '#172d64') +
          circle(0, 0, 84, gold) +
          circle(0, 0, 72, 'none', 'stroke="#b88523" stroke-width="2"') +
          draw('M-38 0 -9 29 39-27', navy, 13),
        -9,
      ),
    )
  )
}
function network() {
  const floor = many(17, (i) =>
    path(
      `M-100 ${83 + i * 33} Q${182 + i * 3} ${-104 + i * 32} 356 ${143 + i * 22} T770 ${15 + i * 31}`,
      '#71abf650',
      1.4,
    ),
  )
  const places = [
    [120, 168, 'Hospital', 'office'],
    [511, 115, 'Service team', 'config'],
    [420, 376, 'Reviewer', 'user'],
  ]
  return (
    floor +
    draw('M120 168Q247 0 511 115Q680 270 420 376Q132 425 120 168', gold, 3) +
    places
      .map(([x, y, n, k], i) =>
        focus(
          i,
          piece(
            340 - x,
            240 - y,
            0,
            g(
              x,
              y,
              circle(0, 0, 77, '#8eb3ff26', 'stroke="#7ca7ef" stroke-width="1.5"') +
                circle(0, 0, 58, '#d4e3ff3d') +
                stamp(0, 0, k, i === 2 ? gold : white, navy, 46) +
                label(0, 99, n, '#193972', white, 176),
            ),
          ),
        ),
      )
      .join('') +
    piece(0, -90, -30, stamp(310, 220, 'file', blue, white, 44))
  )
}
function converge() {
  return (
    ['WO-041', 'OR-41', 'SB-12', 'RD-41']
      .map((ref, i) => {
        const y = 73 + i * 121
        return (
          draw(`M186 ${y} C310 ${y} 245 260 381 260`, i === 3 ? gold : ice, 3) +
          piece(
            -329,
            260 - y,
            i * 14 - 19,
            g(
              20,
              y,
              rect(0, -36, 188, 72, white, 13) +
                stamp(
                  37,
                  0,
                  ['file', 'config', 'book', 'pulse'][i],
                  i === 3 ? gold : '#e2ecff',
                  navy,
                  24,
                ) +
                text(73, 8, ref, 23),
            ),
          )
        )
      })
      .join('') +
    draw('M385 260H579', gold, 4) +
    focus(0, piece(20, -270, 45, stamp(396, 260, 'scan', blue, white, 68))) +
    focus(1, piece(280, 0, 0, label(578, 260, 'B2  /  R7', gold, navy, 155))) +
    focus(2, piece(0, 180, 0, draw('M578 287V372', ice, 3) + stamp(578, 419, 'user', white, navy, 44)))
  )
}
function compare() {
  const dots = (x, y, colour) =>
    many(50, (j) =>
      circle(
        x + (j % 10) * 22,
        y + Math.floor(j / 10) * 22,
        7,
        colour,
        'class="case-dot" style="--n:' + (j % 10) + '"',
      ),
    )
  return (
    focus(0, piece(0, -236, -10, label(340, 56, '50 closed work orders', navy, white, 286))) +
    draw(
      'M340 80V109Q340 134 298 134H190Q156 134 156 172M340 109Q340 134 377 134H490Q521 134 521 172',
      blue,
      3,
    ) +
    ['Current', 'Assisted']
      .map((a, i) =>
        focus(
          i + 1,
          piece(
            i ? 290 : -290,
            92,
            i ? 14 : -14,
            g(
              i ? 365 : 14,
              176,
              rect(0, 9, 299, 241, '#13254f27', 24) +
                rect(0, 0, 299, 241, i ? navy : white, 24) +
                text(149, 59, a, 28, i ? white : navy, 'middle') +
                dots(51, 100, i ? gold : blue),
            ),
          ),
        ),
      )
      .join('') +
    piece(0, 138, 0, label(340, 472, 'Same sample  /  Same scoring', white, navy, 354))
  )
}
function cost() {
  const ring = (x, y, k, n, caption, c) =>
    focus(
      k,
      piece(
        (k - 1) * 265,
        k === 1 ? -245 : 145,
        k * 32 - 40,
        g(
          x,
          y,
          circle(0, 0, 116, '#234282') +
            circle(0, 0, 103, 'none', `stroke="${c}" stroke-width="9" stroke-dasharray="3 10"`) +
            circle(0, 0, 81, navy) +
            text(0, 21, n, 64, white, 'middle') +
            label(0, 138, caption, c, navy, 174),
        ),
      ),
    )
  return (
    draw('M140 301 340 129 540 301Z', '#86aff8', 3) +
    ring(140, 290, 0, '50', 'Work orders', ice) +
    ring(340, 131, 1, '4', 'Source types', gold) +
    ring(540, 290, 2, '2', 'Measures', ice)
  )
}
function story() {
  return (
    draw('M62 89C210 89 522 24 534 155S115 143 110 290S455 328 572 435', blue, 6) +
    [
      [86, 86, 'Service', 'config'],
      [436, 201, 'Evidence', 'scan'],
      [236, 369, 'Review', 'user'],
    ]
      .map(([x, y, n, key], i) =>
        focus(
          i,
          piece(
            i % 2 ? 276 : -225,
            150 - i * 176,
            18 - i * 14,
            stamp(x, y, key, i === 1 ? gold : navy, i === 1 ? navy : white, 51) +
              label(x + 128, y, n, white, navy, 149),
          ),
        ),
      )
      .join('') +
    piece(93, 116, 0, stamp(572, 435, 'flag', gold, navy, 43))
  )
}
function privacy() {
  return (
    draw('M106 245H586M347 245V409', ice, 3) +
    ['Browser', 'Local server', 'Exports']
      .map((s, i) =>
        focus(
          i,
          piece(
            180 * (i - 1),
            i === 2 ? 200 : -170,
            0,
            g(
              [121, 550, 347][i],
              [187, 187, 380][i],
              rect(-100, -92, 200, 185, '#173871', 21, 'stroke="#6b96e4" stroke-width="2"') +
                stamp(0, -16, ['config', 'archive', 'file'][i], white, blue, 42) +
                text(0, 61, s, 22, white, 'middle'),
            ),
          ),
        ),
      )
      .join('') +
    stamp(347, 207, 'lock', gold, navy, 53)
  )
}
function terms() {
  return (
    [0, 1]
      .map((i) =>
        piece(
          i ? 285 : -285,
          0,
          i ? 32 : -32,
          g(
            340,
            75,
            `<path d="M0 11Q${i ? 89 : -89} -31 ${i ? 288 : -288} 4v346Q${i ? 115 : -115} 310 0 367Z" fill="${i ? white : '#dfedff'}" stroke="#90afdc" stroke-width="3"/>` +
              ruled(i ? 40 : -253, 86, 217, 6) +
              ruled(i ? 40 : -253, 229, 175, 4),
          ),
        ),
      )
      .join('') +
    piece(0, -156, 0, '<path d="M542 63h57v143l-29-25-28 25Z" fill="#ffce45"/>') +
    piece(0, 160, 43, stamp(337, 406, 'book', navy, white, 61))
  )
}
function trust() {
  return (
    many(3, (i) =>
      focus(
        i,
        piece(
          0,
          (i - 1) * 212,
          (i - 1) * 50,
          g(
            340,
            243,
            circle(
              0,
              0,
              95 + i * 60,
              'none',
              `stroke="${[blue, '#8daeee', '#c6d7f6'][i]}" stroke-width="${8 - i * 2}" stroke-dasharray="${i === 0 ? '430 167' : '5 7'}"`,
            ) + stamp([95, -155, 0][i], [0, 0, -215][i], ['user', 'file', 'lock'][i], navy, white, 28),
          ),
        ),
      ),
    ) +
    piece(
      10,
      130,
      -20,
      stamp(340, 243, 'shield', gold, navy, 68) + label(340, 462, 'Authorized review', navy, white, 234),
    )
  )
}
function correspondence() {
  return (
    piece(0, 196, 0, rect(85, 140, 510, 310, '#112858', 22)) +
    focus(
      0,
      piece(
        -130,
        -250,
        -21,
        g(
          140,
          54,
          rect(0, 0, 390, 299, white, 15) + text(33, 63, 'Evaluation scope', 29) + ruled(33, 97, 307, 4),
          -5,
        ),
      ),
    ) +
    focus(
      1,
      piece(
        254,
        -96,
        30,
        g(
          286,
          139,
          rect(0, 0, 286, 194, '#b4d4ff', 14) + text(23, 46, 'Service team', 23) + ruled(23, 75, 210, 3),
          8,
        ),
      ),
    ) +
    piece(
      0,
      196,
      0,
      '<path d="M84 163 339 324 596 163V432Q596 458 570 458H110Q84 458 84 432Z" fill="#447ef5"/><path d="M85 450 276 289 339 324 406 286 594 450Q590 460 570 460H110Q90 460 85 450Z" fill="#2d60d3"/>',
    ) +
    focus(2, piece(-51, 173, -46, stamp(340, 324, 'lock', gold, navy, 57)))
  )
}
function receipt() {
  return (
    piece(0, -180, 0, rect(102, 29, 478, 74, navy, 18) + rect(131, 56, 416, 19, '#081939')) +
    piece(
      0,
      -405,
      0,
      g(
        152,
        62,
        rect(0, 0, 374, 374, white, 0) +
          many(17, (i) => '<path d="M' + i * 22 + ' 373l11 14 11-14" fill="white"/>') +
          text(35, 56, 'Review log', 31) +
          path('M32 84H340', '#9cb7e5', 2, 'stroke-dasharray="6 5"') +
          ruled(34, 285, 289, 3) +
          ['Source cited', 'Decision logged', 'Export prepared']
            .map((s, i) =>
              focus(i, text(34, 135 + i * 54, '0' + (i + 1), 20, blue) + text(92, 135 + i * 54, s, 21)),
            )
            .join(''),
      ),
    ) +
    piece(183, 107, 41, stamp(510, 400, 'archive', gold, navy, 64))
  )
}
function guided() {
  return (
    piece(
      -240,
      40,
      -17,
      g(
        42,
        35,
        rect(0, 9, 596, 404, '#0c1b46', 28) +
          rect(0, 0, 596, 404, white, 28) +
          rect(18, 19, 560, 305, navy, 16) +
          many(22, (i) => path('M' + (31 + 25 * i) + ' 25v286', '#87b1ff27', 1)) +
          g(52, 179, draw(wave, ice, 4)) +
          path('M48 362H545', '#bcd2ef', 8) +
          draw('M48 362H269', blue, 8) +
          circle(269, 362, 13, blue),
      ),
    ) +
    piece(0, -195, 25, stamp(340, 204, 'demo', gold, navy, 61)) +
    piece(164, 90, 14, label(510, 448, 'Case 041', blue, white, 154))
  )
}
const cases = [
  [
    config,
    'config',
    'Configuration history',
    'One serial. Two configurations.',
    [
      [
        'Monitor',
        'MX-041 is the same monitor before and after service. The serial alone cannot identify the fitted option.',
      ],
      ['Option', 'On 14 May, work order WO-041 and option record OR-41 both show B2 replacing A1.'],
      [
        'Revision',
        'The approved bulletin SB-12 connects option B2 to revision C. Conflicting dates would keep this match open.',
      ],
    ],
  ],
  [
    review,
    'scan',
    'Compare the sources',
    'Find the missing R7 result.',
    [
      [
        'Checklist',
        'G1 is signed, but the R7 field is absent. An empty entry does not tell you whether the test was performed.',
      ],
      [
        'Reading',
        'The supplemental reading RD-41 records R7 for the same serial, B2 option and revision.',
      ],
      [
        'Finding',
        'The engineer can now inspect the cited source and decide whether it supports the finding.',
      ],
    ],
  ],
  [
    queue,
    'queue',
    'Investigate a conflict',
    'When two digits change the case.',
    [
      ['Work order', 'WO-052 names monitor MX-052. The replacement option is B2.'],
      [
        'Reading',
        'The attached reading names MX-025. The revision matches, but the serial is different.',
      ],
      [
        'Owner',
        'M. Rao receives the unresolved item. The evidence stays open until the serial can be confirmed.',
      ],
    ],
  ],
  [
    archive,
    'archive',
    'Decision history',
    'Trace the record back to its source.',
    [
      [
        'Sources',
        'The source index keeps WO-041, the option record, SB-12 and the supplemental reading together.',
      ],
      [
        'Reviewer',
        'J. Park reviewed RD-41 against revision C. The history preserves the reviewer and decision time.',
      ],
      [
        'Export',
        'Export the reviewed evidence and references. Only the responsible team can authorize a return to service.',
      ],
    ],
  ],
]
const catalogue = {
  network: [
    network,
    'network',
    'Across the network',
    'Who owns the next step?',
    [
      [
        'Hospital',
        'A clinical engineering director chooses a device family, a baseline and the cases to replay.',
      ],
      [
        'Provider',
        'The service team assembles the work order, approved guidance, option history and readings.',
      ],
      [
        'Engineer',
        'An authorized reviewer checks each source and records a decision, including any gap that stays open.',
      ],
    ],
  ],
  match: [
    converge,
    'scan',
    'How document AI helps',
    'Four sources. One proposed match.',
    [
      [
        'Extract',
        'Document AI would match the work order, installed option, bulletin and reading to the same repair.',
      ],
      [
        'Compare',
        'In case 041, bulletin SB-12 links the B2 option to R7. The signed form leaves R7 unproven.',
      ],
      [
        'Confirm',
        'RD-41 supplies a possible match. An engineer checks the source and decides what the record supports.',
      ],
    ],
  ],
  budget: [
    cost,
    'chart',
    'Evaluation scope',
    'What goes into a pilot quote?',
    [
      [
        'Sample',
        'Start with 50 closed work orders, including option changes. Choose one device family and a named reviewer.',
      ],
      [
        'Records',
        'Consider the formats and setup effort for work orders, option records, service bulletins and readings.',
      ],
      [
        'Measures',
        'Compare missed evidence gaps and engineering review minutes. These are evaluation targets. Results are pending.',
      ],
    ],
  ],
  split: [
    compare,
    'layers',
    'Pilot design',
    'One sample, two ways to review.',
    [
      [
        'Select',
        'Choose 50 authorized closed cases, including repairs with and without option changes.',
      ],
      [
        'Current',
        'Run each case through your strongest current process. Record the gaps and minutes spent.',
      ],
      [
        'Assisted',
        'Repeat the review with source matching. A named engineer adjudicates both sets of findings.',
      ],
    ],
  ],
  origin: [
    story,
    'route',
    'Why DeviceAftercare',
    'A signature can leave a question open.',
    [
      [
        'Repair',
        'A monitor returns from service with a new module. Its serial is unchanged. Its test requirements may have changed.',
      ],
      [
        'Evidence',
        'The signed form follows the serial. The version-specific result might live in a different document.',
      ],
      [
        'Review',
        'We’re exploring whether connecting those records could help teams find gaps earlier and explain their decisions.',
      ],
    ],
  ],
  tour: [
    guided,
    'demo',
    'Guided walkthrough',
    'What you’ll see in a review.',
    [
      [
        'Case 041',
        'Follow the B2 replacement from its work order to the applicable checklist revision.',
      ],
      [
        'Inspect',
        'Compare the signed form with RD-41 and see which result supports the proposed match.',
      ],
      [
        'Decide',
        'Inspect a second case with conflicting serials. See how a reviewer can leave the item open.',
      ],
    ],
  ],
  handoff: [
    receipt,
    'archive',
    'Review history',
    'What travels with the record?',
    [
      [
        'Sources',
        'The reviewed record connects the decision to its cited evidence and document revisions.',
      ],
      ['Decision', 'The history distinguishes a reviewed finding from an unresolved conflict.'],
      [
        'Download',
        'Reviewed exports carry the simulated-data label. Your demo decisions stay in this browser.',
      ],
    ],
  ],
  contact: [
    correspondence,
    'mail',
    'Conversation guide',
    'Where should we start?',
    [
      [
        'Evaluation',
        'Which device family would you choose for a comparison against your current review process?',
      ],
      ['Service team', 'Where do you keep option changes, service bulletins and test records today?'],
      [
        'Data owner',
        'Who can authorize a sample and set the rules for access, review and export? Leave all records out of the contact form.',
      ],
    ],
  ],
}
const styleMap = ['blueprint', 'reading', 'routes', 'filed']
const chapterIcons = {
  filed: ['file', 'user', 'archive'],
  handoff: ['file', 'clock', 'archive'],
  origin: ['config', 'scan', 'user'],
  contact: ['flag', 'office', 'lock'],
  routes: ['file', 'pulse', 'user'],
  budget: ['layers', 'book', 'chart'],
  network: ['office', 'config', 'user'],
  tour: ['demo', 'lens', 'check'],
  reading: ['book', 'pulse', 'scan'],
}
function diagram(key, drawFn) {
  return `<div class="theatre" data-drawing="${key}" aria-hidden="true"><svg viewBox="0 0 680 520" class="illustrated-case" fill="none">${drawFn()}</svg></div>`
}
const papers = { trust, privacy, terms }
export const legalVisual = (key) => diagram(key, papers[key])
export function exhibit(key) {
  const [render, glyph, name, title, steps] = typeof key === 'number' ? cases[key] : catalogue[key]
  const type = styleMap[key] || key
  return scene(
    'exhibit',
    `<section class="block act act-${type}" data-frame="${type}" data-selected="0"><div class="wrap">
  <div class="exhibit-copy"><div class="ey">${icon(glyph)}${name}</div><h2>${title}</h2>
  <div class="sequence" role="group" aria-label="${name}">${steps.map(([button], i) => `<button type="button" aria-pressed="${i === 0}" data-pick="${i}">${chapterIcons[type] ? icon(chapterIcons[type][i]) : '<span>0' + (i + 1) + '</span>'}${button}</button>`).join('')}</div>
  <div aria-live="polite" class="narration">${steps.map(([, copy], i) => `<p ${i ? 'hidden' : ''}>${copy}</p>`).join('')}</div>
  ${typeof key === 'number' || ['match', 'tour', 'handoff'].includes(type) ? '<small>DEMO · SIMULATED DATA</small>' : ''}
  ${type === 'tour' ? '<a href="/demo/" class="btn">' + icon('demo') + 'Open the workbench</a>' : type === 'contact' ? '<a class="btn" href="/pilot/">' + icon('flag') + 'Explore a pilot</a>' : ''}</div>
  ${diagram(type, render)}</div></section>`,
  )
}
export function exhibitCapture(p, shot, next) {
  return scene(
    'capture',
    `<section class="block console-view"><div class="wrap">
 <div class="console-title"><div class="ey">${icon(productIcons[p.i])}Workbench　/　0${p.i + 1}</div><h2>${p.line}</h2></div>
 ${shot}
 <div class="console-notes"><p>${p.use}</p><a class="btn" href="${p.demo}">${icon('demo')}${p.action}</a>
 <a class="next-offer" href="${next.url}">${icon(productIcons[next.i])}${next.name} →</a></div></div></section>`,
  )
}
