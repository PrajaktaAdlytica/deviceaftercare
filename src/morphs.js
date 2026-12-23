import { display } from './assembly.js'
// Each handoff uses the live elements, including the current dashboard data.
// Read their resting geometry once, before animating. Restore only the
// properties this shot owns so selections and form state survive reversal.
const mix = (a, b, t) => a + (b - a) * t
const clamp = (t) => Math.max(0, Math.min(t, 1))
function ease(a, b, t) {
  const x = clamp((t - a) / (b - a))
  return x * x * (3 - 2 * x)
}
const point = (x, y, w, h = w) => ({ x, y, w, h })
const rect = (el) => {
  const { left, top, width: w, height: h } = el.getBoundingClientRect()
  return point(left + w / 2, top + h / 2, w, h)
}
const blend = (a, b, t, arc = 0) =>
  point(mix(a.x, b.x, t), mix(a.y, b.y, t) - arc * 4 * t * (1 - t), mix(a.w, b.w, t), mix(a.h, b.h, t))
const scale = (p, s) => point(p.x, p.y, p.w * s, p.h * s)
const layer = (root, selector) => [...root.querySelectorAll(selector)]
const one = (root, sel) => root.querySelector(sel)
const css = (el, key, value) => el.style.setProperty(key, value)
const fade = (el, n) => (el.style.opacity = clamp(n))
const move = (el, x, y, s = 1) =>
  (el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + s + ')')
function fit(el, start, current, turn = '') {
  el.style.transform =
    'translate3d(' +
    (current.x - start.x) +
    'px,' +
    (current.y - start.y) +
    'px,0) ' +
    turn +
    ' scale(' +
    current.w / start.w +
    ',' +
    current.h / start.h +
    ')'
}
const rotate = (x = 0, y = 0, z = 0) =>
  'perspective(1450px) rotateX(' + x + 'deg) rotateY(' + y + 'deg) rotateZ(' + z + 'deg)'
const captions = [
  '.lens-title,.lens-steps,.lens-cta',
  '.flowtext,.sources,.issue,.labels',
  '.story,.labels,.lab img',
  '.ey,h2',
  '.ey,h2,.stats+p',
  '.ey,h2,.measure',
  '.two>div:first-child',
  '.ey,h2',
  '.trust-copy',
  '.ey,h2,details',
  '.closing-copy',
  '.logo span,.signal-ribbon,.footgrid>div,.fine',
]
const exits = {
  1: '.flowtext,.sources,.flowart,.labels',
  5: '.ey,h2,.measure,.paneltop,.plots,.trend>div',
}
const shots = [
  null,
  paper,
  slip,
  divide,
  metrics,
  plot,
  wave,
  unfold,
  protect,
  question,
  assemble,
  signature,
]

export function choreograph(i, a, b, top, height, drawDevice) {
  const originals = new Map(),
    undo = []
  const props = [
    'opacity',
    'transform',
    'transform-origin',
    'clip-path',
    'background',
    'translate',
    'rotate',
    'color',
    'fill',
    'stroke',
    'stroke-linejoin',
    'stroke-width',
    'stroke-dasharray',
    'stroke-dashoffset',
    'z-index',
    '--signal',
    '--ink-layer',
    '--scan',
    '--scan-alpha',
    '--line',
    '--panel',
    '--face',
    '--dial',
    '--rule',
    '--lines',
    '--tile',
  ]
  function own(el) {
    if (!originals.has(el))
      originals.set(el, new Map(Array.from(el.style).map((k) => [k, el.style.getPropertyValue(k)])))
    return el
  }
  const select = (root, sel) => layer(root, sel).map(own)
  const get = (root, sel) => own(one(root, sel))
  const from = select(a, exits[i - 1] || captions[i - 1])
  const into = select(b, captions[i])
  const under = i === 1 ? one(a, '.lens-frame') : a
  css(under, '--light', getComputedStyle(b).getPropertyValue('--chapter-bg'))
  const mid = point(innerWidth / 2, top + height * 0.5, innerWidth, height)
  const animate = shots[i]({ a, b, mid, select, get, undo, drawDevice })
  const lateral = [2, 6, 8, 10, 11].includes(i)
  function copy(nodes, t, enter) {
    nodes.forEach((el, k) => {
      const delay = Math.min(k, 4) * 0.021
      const p = ease(0.13 + delay, 0.385 + delay, t)
      fade(el, 1 - p)
      const shift = (enter ? 1 : -1) * p
      if (el.matches('.lab img')) {
        el.style.transform = 'scale(' + (1 + p * 0.095) + ')'
        el.style.clipPath = 'inset(0 0 0 ' + p * 100 + '% round 0 0 0 42px)'
      } else if (el.matches('.logo span')) {
        el.style.clipPath = 'inset(0 ' + p * 100 + '% 0 -4%)'
        move(el, -p * mid.w * 0.065, 0)
      } else if (el.matches('.flowart')) move(el, -p * 48, 0, 1 - p * 0.24)
      else
        move(
          el,
          lateral ? shift * Math.min(mid.w * 0.08, 93) : 0,
          lateral ? 0 : shift * Math.min(height * 0.077, 58),
        )
    })
  }
  return {
    paint(t) {
      const light =
        i === 5
          ? ease(0.21, 0.53, t)
          : i === 11
            ? ease(0.492, 0.744, t)
            : ease(0.24, i === 8 ? 0.52 : 0.685, t)
      if ([1, 3, 4, 5, 10, 11].includes(i)) css(under, '--blue-light', 0.87 * 4 * light * (1 - light))
      css(under, '--exposure', light)
      copy(from, t, false)
      copy(into, 1 - t, true)
      animate(t)
    },
    reset() {
      under.style.removeProperty('--blue-light')
      under.style.removeProperty('--light')
      under.style.removeProperty('--exposure')
      for (const [el, value] of originals) {
        for (const key of props) {
          if (value.has(key)) css(el, key, value.get(key))
          else el.style.removeProperty(key)
        }
      }
      undo.forEach((fn) => fn())
    },
  }
}

// The printed stack pitches down to the same isometric plane as the three
// panes. The panes separate vertically, then their four leads grow outward.
function paper({ a, b, mid, get, select }) {
  const lens = get(a, '.lens-visual'),
    stack = get(b, '.flowart')
  const dial = get(lens, '.lf-dial'),
    loupe = get(lens, '.lf-loupe')
  const panes = select(stack, ':scope > g[transform]')
  const start = rect(lens),
    end = rect(stack)
  const size = Math.min(mid.w * 0.64, mid.h * 0.57)
  const landing = point(mid.x, mid.y, size)
  const unit = Math.min(end.w / 670, end.h / 300)
  const stackScale = size / (unit * 226)
  return (t) => {
    const p = ease(0.13, 0.565, t),
      q = ease(0.45, 0.87, t)
    const x = blend(start, landing, p, mid.h * 0.06)
    fit(lens, start, x, rotate(61 * p, 0, 49 * p))
    fade(lens, 1 - ease(0.445, 0.57, t))
    fade(dial, 1 - ease(0.12, 0.29, t))
    fade(loupe, 1 - ease(0.24, 0.45, t))
    css(loupe, 'translate', '0 ' + -92 * p + 'px')
    const s = mix(stackScale, 1, q)
    const y = blend(landing, end, q)
    move(stack, y.x - end.x, y.y - end.y - 13 * unit * s * (1 - q), s)
    fade(stack, ease(0.39, 0.55, t))
    panes.forEach((g, k) => css(g, 'translate', '0 ' + (k - 1) * 35 * (1 - ease(0.43, 0.72, t)) + 'px'))
    css(stack, '--signal', ease(0.62, 0.855, t))
  }
}

// One evidence slip travels down to the photograph. Its width, height and
// edge radius are interpolated in screen coordinates across the edit.
function slip({ a, b, get, mid }) {
  const card = get(a, '.issue'),
    strip = get(b, '.file')
  const start = rect(card),
    end = rect(strip)
  return (t) => {
    const p = ease(0.14, 0.84, t)
    const box = blend(start, end, p, mid.h * 0.125)
    box.x -= Math.min(165, Math.max(0, mid.w * 0.22 - 100)) * Math.sin(p * Math.PI)
    box.w = Math.min(mid.w * 0.94, box.w + Math.sin(p * Math.PI) * Math.min(mid.w * 0.09, 130))
    const angle = rotate(-9 * Math.sin(p * Math.PI), 0, -5 * Math.sin(p * Math.PI * 2))
    fit(card, start, box, angle)
    fit(strip, end, box, angle)
    css(card, '--ink-layer', 1 - ease(0.21, 0.405, t))
    css(strip, '--ink-layer', ease(0.6, 0.79, t))
    fade(strip, ease(0.445, 0.545, t))
    fade(card, 1 - ease(0.53, 0.585, t))
    for (const el of [card, strip]) {
      css(el, '--scan', 100 * ease(0.29, 0.7, t) + '%')
      css(el, '--scan-alpha', ease(0.305, 0.412, t) * (1 - ease(0.555, 0.65, t)))
    }
  }
}

// Split the signed form at two seams. Each third opens into its own role.
function divide({ a, b, select, get, mid }) {
  const file = get(a, '.file'),
    start = rect(file)
  const panels = select(b, '.reviews article'),
    dest = panels.map(rect)
  const vertical = dest[1].y - dest[0].y > 20
  const symbols = panels.map((panel) => get(panel, '.chapter-icon')),
    icons = symbols.map(rect)
  const strip = point(
    mid.x,
    mid.y,
    Math.min(mid.w * 0.84, 1120),
    Math.min(mid.h * (vertical ? 0.42 : 0.23), 210),
  )
  return (t) => {
    const p = ease(0.13, 0.46, t)
    fit(file, start, blend(start, strip, p))
    css(file, '--ink-layer', 1 - ease(0.22, 0.435, t))
    fade(file, 1 - ease(0.45, 0.5, t))
    panels.forEach((panel, k) => {
      const part = point(
        strip.x + ((vertical ? 0 : k - 1) * strip.w) / 3,
        strip.y + ((vertical ? k - 1 : 0) * strip.h) / 3,
        strip.w / (vertical ? 1 : 3),
        strip.h / (vertical ? 3 : 1),
      )
      const q = ease(0.445 + k * 0.034, 0.786 + k * 0.04, t)
      const turn = 32 * Math.sin(q * Math.PI)
      fit(panel, dest[k], blend(part, dest[k], q), rotate(vertical ? 0 : turn, vertical ? turn : 0))
      fade(panel, ease(0.39, 0.465, t))
      const icon = icons[k],
        center = dest[k]
      const norm = blend(part, center, q)
      const f = 1 - ease(0.1, 0.76, q)
      const size = Math.min(norm.w, norm.h) * 0.49
      const unit = size / icon.w
      const ink = point(
        mix(icon.x, center.x, f),
        mix(icon.y, center.y, f),
        icon.w * mix(1, (center.w / norm.w) * unit, f),
        icon.h * mix(1, (center.h / norm.h) * unit, f),
      )
      fit(symbols[k], icon, ink)
      css(panel, '--ink-layer', ease(0.39, 0.87, q))
    })
  }
}

// Three individual cards turn along their own hinges to become counters.
function metrics({ a, b, select, mid }) {
  const cards = select(a, '.reviews article'),
    counts = select(b, '.stats article')
  const start = cards.map(rect),
    end = counts.map(rect)
  return (t) => {
    cards.forEach((card, k) => {
      const p = ease(0.13 + 0.085 * k, 0.675 + 0.085 * k, t)
      const box = blend(start[k], end[k], p, Math.min(38, mid.h * 0.05))
      const vertical = mid.w <= 900
      const angle = (d) => (vertical ? rotate(d) : rotate(0, d))
      fit(card, start[k], box, angle(p * 180))
      fit(counts[k], end[k], box, angle((p - 1) * 180))
      fade(card, 1 - ease(0.477, 0.5, p))
      fade(counts[k], ease(0.5, 0.523, p))
      css(counts[k], '--tile', 1 - ease(0.68, 1, p))
    })
  }
}

// The fifty work-order marks form the device-mix ring. When a site filter
// is active, only that site's count travels to the chart.
function plot({ a, b, select, get, mid }) {
  const numbers = select(a, '.stats article b'),
    others = select(a, '.stats article>span,.stats article:not(:first-child) svg')
  const dots = select(a, '.stats article:first-child .scope-art rect')
  const panel = get(b, '.analytics'),
    ring = get(b, '.donut')
  const center = rect(ring)
  const range = document.createRange()
  range.selectNodeContents(numbers[0])
  const number = rect(range),
    bounds = rect(numbers[0])
  css(
    numbers[0],
    'transform-origin',
    number.x - bounds.x + bounds.w / 2 + 'px ' + (number.y - bounds.y + bounds.h / 2) + 'px',
  )
  const count = +ring.textContent,
    split = parseInt(one(b, '#mix').textContent)
  const size = Math.min(mid.w * 0.67, mid.h * 0.46, 340)
  const origin = dots.map(rect)
  const intrinsic = dots[0].getScreenCTM().a
  const rest = select(
    panel,
    '.paneltop,.trend,.plots article:not(:nth-child(2)),.plots article:nth-child(2)>:not(.donut)',
  )
  const holder = get(panel, '.plots article:nth-child(2)')
  return (t) => {
    const fadeOut = 1 - ease(0.16, 0.39, t),
      land = ease(0.56, 0.865, t)
    css(a, '--rule', 0.5 * fadeOut)
    others.forEach((el) => fade(el, fadeOut))
    numbers.slice(1).forEach((el) => fade(el, fadeOut))
    const z = ease(0.17, 0.49, t)
    move(
      numbers[0],
      (mid.x - number.x) * z,
      (mid.y - number.y) * z,
      mix(1, (size / Math.max(number.h, 1)) * 0.36, z),
    )
    css(
      numbers[0],
      'color',
      'rgb(' + mix(247, 30, z) + ' ' + mix(221, 61, z) + ' ' + mix(85, 129, z) + ')',
    )
    fade(numbers[0], 1 - ease(count === 50 ? 0.53 : 0.27, count === 50 ? 0.6 : 0.43, t))
    dots.forEach((el, k) => {
      if (k >= count) {
        fade(el, fadeOut)
        return
      }
      const angle = ((k + 0.5) * Math.PI * 2) / count
      const p = ease(0.135 + (0.14 * k) / count, 0.42 + (0.129 * k) / count, t)
      const target = point(
        mid.x + Math.sin(angle) * size * 0.433,
        mid.y - Math.cos(angle) * size * 0.433,
        1,
      )
      const r = origin[k]
      const here = blend(r, target, p, Math.sin(angle * 2) * size * 0.22)
      const sx = mix(1, (size * 2.6) / (count * r.w), p),
        sy = mix(1, (size * 0.14) / r.h, p)
      el.style.transform =
        'translate(' +
        (here.x - r.x) / intrinsic +
        'px,' +
        (here.y - r.y) / intrinsic +
        'px) rotate(' +
        angle * p +
        'rad) scale(' +
        sx +
        ',' +
        sy +
        ')'
      css(
        el,
        'fill',
        k < split
          ? 'rgb(' + mix(167, 57, p) + ' ' + mix(198, 113, p) + ' ' + mix(255, 226, p) + ')'
          : k === 49
            ? '#ffdc53'
            : '#99bbfa',
      )
      fade(el, 1 - ease(0.55, 0.63, t))
    })
    const p = blend(point(mid.x, mid.y, size), center, land)
    fit(ring, center, p)
    fade(ring, ease(0.515, 0.61, t))
    css(panel, '--panel', ease(0.66, 0.865, t))
    css(holder, '--line', land)
    rest.forEach((el, k) => {
      const u = ease(0.59 + Math.min(k, 4) * 0.026, 0.815 + Math.min(k, 4) * 0.02, t)
      fade(el, u)
      move(el, 0, 33 * (1 - u))
    })
  }
}

// Parameterize the actual SVG paths by arc length. Map a different number
// of original Bézier segments to a common set of points without dependencies.
function morph(source, target, undo, { closed = false, offset = 0, map = (p) => p } = {}) {
  const original = source.getAttribute('d')
  const n = closed ? 112 : 72
  const len = source.getTotalLength(),
    dest = target.getTotalLength()
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const s = i / n
    const p = source.getPointAtLength(len * s)
    const q = map(target.getPointAtLength(dest * (closed ? (s + offset) % 1 : s)))
    return [p.x, p.y, q.x - p.x, q.y - p.y]
  })
  undo.push(() => source.setAttribute('d', original))
  let last = -1
  return (t) => {
    if (last === t) return
    last = t
    source.setAttribute(
      'd',
      t === 0
        ? original
        : 'M' +
            pts
              .map(([x, y, dx, dy]) => (x + dx * t).toFixed(2) + ' ' + (y + dy * t).toFixed(2))
              .join('L') +
            (closed ? 'Z' : ''),
    )
  }
}

// The current (filtered) trend line bends into the yellow strand at the
// top of the proposal. Its companion lines spread out as the paper unrolls.
function wave({ a, b, mid, get, select, undo }) {
  const analytics = get(a, '.analytics'),
    chart = get(a, '.trend svg'),
    path = get(chart, '.trendpath')
  const record = get(b, '.record'),
    band = get(record, '.offer-band')
  const lines = select(band, 'path'),
    start = rect(chart),
    end = rect(band),
    card = rect(record)
  const width = Math.min(mid.w * 0.84, 1060, mid.h * 1.42)
  const wide = point(mid.x, mid.y, width, (width * 92) / 560)
  const unit = Math.min(start.w / 480, start.h / 105)
  const frame = point(start.x, start.y, 480 * unit, 105 * unit)
  const bend = morph(path, lines[4], undo, { map: (p) => point((p.x * 480) / 560, (p.y * 105) / 92) })
  return (t) => {
    const p = ease(0.14, 0.535, t),
      q = ease(0.46, 0.856, t)
    const box = blend(blend(frame, wide, p), end, q)
    const tracker = point(box.x, box.y, (box.w * start.w) / frame.w, (box.h * start.h) / frame.h)
    fit(chart, start, tracker)
    bend(ease(0.225, 0.56, t))
    fade(chart, 1 - ease(0.479, 0.555, t))
    css(chart, '--panel', 1 - ease(0.16, 0.355, t))
    css(analytics, '--panel', 1 - ease(0.16, 0.355, t))
    const amber = ease(0.32, 0.53, t)
    css(
      path,
      'stroke',
      'rgb(' + mix(57, 255, amber) + ' ' + mix(113, 218, amber) + ' ' + mix(226, 81, amber) + ')',
    )
    const sy = box.h / end.h
    const r = point(box.x, box.y + (card.y - end.y) * sy, (card.w * box.w) / end.w, card.h * sy)
    fit(record, card, r)
    const unfold = ease(0.57, 0.86, t)
    record.style.clipPath =
      'inset(-12% -14% ' +
      mix(100 - (100 * end.h) / card.h - 0.25, -14, unfold) +
      '% round ' +
      (1 - unfold) * 19 +
      'px)'
    css(record, '--ink-layer', ease(0.666, 0.84, t))
    fade(record, ease(0.36, 0.514, t))
    lines.forEach((el, k) => {
      const distance = Math.abs(k - 4)
      fade(el, k === 4 ? 1 : ease(0.44 + distance * 0.016, 0.615 + distance * 0.018, t))
    })
  }
}

// The price sheet becomes the middle card. The other two slide out from
// behind it on independent rails, in reading order on a phone.
function unfold({ a, b, mid, get, select }) {
  const paper = get(a, '.record'),
    band = get(a, '.offer-band')
  const faces = select(b, '.reviews article'),
    end = faces.map(rect),
    start = rect(paper)
  const bandHeight = rect(band).h
  const s = Math.min(1.1, (mid.h * 0.57) / end[1].h, (mid.w * 0.72) / end[1].w)
  const spine = point(mid.x, mid.y, end[1].w * s, end[1].h * s)
  return (t) => {
    const p = ease(0.13, 0.465, t)
    fit(paper, start, blend(start, spine, p, mid.h * 0.04), rotate(0, -17 * Math.sin(Math.PI * p)))
    css(paper, '--ink-layer', 1 - ease(0.24, 0.445, t))
    move(band, 0, -p * p * bandHeight)
    fade(paper, 1 - ease(0.45, 0.507, t))
    faces.forEach((el, k) => {
      const q = ease([0.39, 0.455, 0.505][k], 0.785 + 0.04 * k, t)
      const pos = blend(spine, end[k], q)
      const tilt = (k - 1) * Math.sin(q * Math.PI)
      fit(el, end[k], pos, rotate(0, -tilt * 23, tilt * 5))
      fade(el, ease(0.35, 0.465, t))
      css(el, 'z-index', k === 1 ? 2 : 1)
      css(el, '--ink-layer', ease(0.04, 0.73, q))
      css(el, '--lines', ease(0.37, 0.47, t) * (1 - ease(0.025, 0.38, q)))
    })
  }
}

// The stacked assessments form the metal outline, blue face and check.
function protect({ a, b, mid, select, get }) {
  const cards = select(a, '.reviews article'),
    start = cards.map(rect)
  const symbols = select(a, '.chapter-icon')
  const shield = get(b, '.trust-art'),
    check = get(shield, '.shield-check'),
    end = rect(shield)
  const size = Math.min(mid.h * 0.67, mid.w * 0.77, 524)
  const anchor = point(mid.x, mid.y, size)
  const face = point(mid.x, mid.y - size * 0.009, size * 0.665, size * 0.765)
  return (t) => {
    cards.forEach((el, k) => {
      const p = ease(0.1 + k * 0.043, 0.435 + k * 0.025, t)
      const q = ease(0.325, 0.565, t)
      const here = blend(start[k], face, p, Math.min(67, mid.h * 0.085) * (1 - k))
      fit(el, start[k], here, rotate(0, 0, (1 - k) * 17 * Math.sin(p * Math.PI)))
      css(el, '--ink-layer', 1 - ease(0.4, 0.94, p))
      el.style.clipPath =
        'polygon(50% 0%,100% ' +
        15 * q +
        '%,100% 46%,' +
        (100 - 10 * q) +
        '% 70%,' +
        (100 - 21 * q) +
        '% ' +
        (100 - 17 * q) +
        '%,50% 100%,' +
        21 * q +
        '% ' +
        (100 - 17 * q) +
        '%,' +
        10 * q +
        '% 70%,0% 46%,0% ' +
        15 * q +
        '%)'
      css(
        el,
        'background',
        'linear-gradient(145deg,rgb(' +
          mix(255, 90, q) +
          ' ' +
          mix(255, 163, q) +
          ' 255),rgb(' +
          mix(250, 20, q) +
          ' ' +
          mix(252, 62, q) +
          ' ' +
          mix(255, 143, q) +
          '))',
      )
      fade(el, 1 - ease(0.43, 0.535, t))
      css(symbols[k], 'opacity', 1 - ease(0.48, 0.92, p))
    })
    const q = ease(0.52, 0.866, t)
    fit(shield, end, blend(anchor, end, q))
    fade(shield, ease(0.413, 0.573, t))
    css(shield, '--face', q)
    css(shield, '--dial', (q - 1) * 85 + 'deg')
    css(check, 'stroke-dashoffset', 1 - ease(0.53, 0.758, t))
  }
}

// Same metal and blue surfaces throughout this shot. The check itself
// bends into the hook, then its dot drops into place.
function question({ a, b, mid, get, select, undo }) {
  const shield = get(a, '.trust-art'),
    speech = get(b, '.question-art')
  const start = rect(shield),
    end = rect(speech)
  const paths = select(shield, '.emblem-front>g>path'),
    target = select(speech, '.emblem-front>g>path')
  const ring = get(speech, '.faceplate'),
    dot = get(speech, '.emblem-front circle')
  const bends = paths
    .slice(0, 3)
    .map((el, k) => morph(el, target[k === 0 ? 0 : 1], undo, { closed: true, offset: 0.09 }))
  const hook = morph(paths[5], target[2], undo)
  return (t) => {
    const p = ease(0.135, 0.854, t),
      q = ease(0.24, 0.665, t)
    const box = blend(start, end, p, mid.h * 0.08)
    box.w = box.h = box.w + Math.sin(Math.PI * p) * Math.min(80, mid.w * 0.11)
    const turn = rotate(0, Math.sin(p * 2 * Math.PI) * 19, -6 * Math.sin(Math.PI * p))
    fit(shield, start, box, turn)
    fit(speech, end, box, turn)
    bends.forEach((fn) => fn(q))
    hook(ease(0.27, 0.66, t))
    fade(paths[3], 1 - q)
    fade(paths[4], 1 - q)
    css(shield, '--dial', p * 65 + 'deg')
    css(ring, 'rotate', (p - 1) * 65 + 'deg')
    fade(dot, ease(0.6, 0.73, t))
    move(dot, 0, -23 * (1 - ease(0.59, 0.735, t)))
    fade(shield, 1 - ease(0.665, 0.755, t))
    fade(speech, ease(0.61, 0.705, t))
  }
}

// The display outline comes from the same atlas coordinates as the 3D
// monitor. The glass remains stationary while the housing locks around it.
function screenPath() {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', display)
  return path
}
function assemble({ a, b, mid, get, select, undo, drawDevice }) {
  const q = get(a, '.question-art'),
    device = get(b, '.closing-art')
  const start = rect(q),
    end = rect(device)
  const paths = select(q, '.emblem-front>g>path'),
    dot = get(q, '.emblem-front circle')
  const shift = (400 * 0.96) / 1040
  const bend = morph(paths[1], screenPath(), undo, {
    closed: true,
    offset: 0.194,
    map: (p) => point(200 + (p.x - 500) * shift, 200 + (p.y - 524) * shift),
  })
  return (t) => {
    const p = ease(0.125, 0.81, t),
      focus = ease(0.18, 0.458, t)
    const box = blend(start, end, p)
    box.w = box.h = box.w + Math.sin(p * Math.PI) * Math.min(mid.w * 0.11, mid.h * 0.115)
    bend(focus)
    fit(q, start, box)
    fit(device, end, box)
    css(q, '--face', 1 - ease(0.185, 0.44, t))
    css(device, '--face', ease(0.62, 0.88, t))
    css(device, '--dial', (p - 1) * 115 + 'deg')
    fade(paths[0], 1 - focus)
    fade(paths[2], 1 - ease(0.21, 0.405, t))
    fade(dot, 1 - ease(0.18, 0.28, t))
    fade(q, 1 - ease(0.455, 0.565, t))
    fade(device, ease(0.315, 0.545, t))
    drawDevice(1 - ease(0.355, 0.816, t))
  }
}
function signature({ a, b, get, mid, undo, drawDevice }) {
  const monitor = get(a, '.closing-art'),
    logo = get(b, '.logo svg')
  const mark = get(logo, 'path')
  const start = rect(monitor),
    end = rect(logo)
  const s = (32 * 0.96) / 1040
  // The left edge, base and curved right edge of the screen align with
  // the corresponding outer strokes of the mark. Draw its inner loop last.
  const original = mark.getAttribute('d')
  undo.push(() => mark.setAttribute('d', original))
  const glass = [
    85, 301, 54, 690, 53, 723, 88, 725, 390, 758, 651, 786, 692, 789, 694, 746, 722, 342, 724, 301, 682,
    299, 383, 279, 125, 262, 89, 261, 85, 301,
  ]
  const brand = [
    3, 8, 3, 29, 3, 29, 3, 29, 15, 29, 24.5, 29, 29.25, 22.5, 29.25, 16, 29.25, 9.5, 24.5, 3, 15, 3, 15,
    3, 15, 3, 15, 3, 9, 3,
  ]
  function outline(k) {
    const f = glass.map((v, j) => mix(16 + (v - (j % 2 ? 524 : 500)) * s, brand[j], k))
    const pts = (a, b) => f.slice(a, b).join(' ')
    const trunk =
      'M' +
      pts(0, 2) +
      'L' +
      pts(2, 4) +
      'Q' +
      pts(4, 8) +
      'L' +
      pts(8, 10) +
      'C' +
      pts(10, 16) +
      'C' +
      pts(16, 22) +
      'C' +
      pts(22, 28) +
      'L' +
      pts(28, 30)
    mark.setAttribute('d', k === 1 ? original : trunk)
  }
  const outer = screenPath()
  outer.setAttribute('d', original.split('V22')[0])
  const first = outer.getTotalLength(),
    length = mark.getTotalLength()
  const position = point(mid.x, mid.y, Math.min(mid.w * 0.83, mid.h * 0.86))
  return (t) => {
    drawDevice(0)
    const p = ease(0.135, 0.49, t),
      q = ease(0.56, 0.862, t)
    const r = blend(blend(start, position, p, mid.h * 0.047), end, q)
    const k = ease(0.348, 0.594, t)
    const box = scale(r, 1 - 0.45 * k * (1 - q))
    fit(monitor, start, box)
    css(monitor, '--face', 1 - ease(0.135, 0.35, t))
    fade(monitor, 1 - ease(0.31, 0.516, t))
    fit(logo, end, box)
    outline(k)
    const ink = ease(0.594, 0.757, t)
    if (k === 1) {
      css(mark, 'stroke-dasharray', mix(first, length + 0.1, ink) + ' 160')
    } else mark.style.removeProperty('stroke-dasharray')
    css(mark, 'stroke-width', mix(0.28, 4, k * k))
    const tint = ease(0.544, 0.715, t)
    css(
      mark,
      'stroke',
      'rgb(' + mix(255, 57, tint) + ' ' + mix(217, 113, tint) + ' ' + mix(78, 226, tint) + ')',
    )
    css(mark, 'stroke-linejoin', 'round')
    fade(logo, ease(0.205, 0.345, t))
    css(b, '--line', ease(0.72, 0.9, t))
  }
}
