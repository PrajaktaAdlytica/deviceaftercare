import { parts } from './assembly.js'
import { sources } from './records.js'

const ease = (start, end, progress) => {
  const t = Math.min(1, Math.max(0, (progress - start) / (end - start)))
  return t * t * (3 - 2 * t)
}
const mix = (a, b, k) => a + (b - a) * k
// Atlas coordinates on the front face of each rigid assembly. The two
// surfaces of the rear casing share a pivot and move as one piece.
const pins = [
  [6, 'Display glass', 256, 373, 0.47, 0.32, 0.91],
  [5, 'Control bezel', 320, 250, 0.54, 0.235, 0.77],
  [4, 'Main board', 358, 399, 0.6, 0.165, 0.639],
  [3, 'Shield plate', 329, 368, 0.66, 0.09, 0.535],
  [2, 'Handle', 546, 96, 0.5, 0.055, 0.045],
  [1, 'Rear casing', 521, 788, 0.61, 0.88, 0.462],
  [7, 'Mounting frame', 988, 707, 0.73, 0.79, 0.133],
  [8, 'B2 board', 1120, 639, 0.706, 0.68, 0.231],
  [9, 'B2 cover', 1340, 686, 0.56, 0.6, 0.348],
]
// Match the ZXY rotation of the orthographic scene, or the affine matrix
// used by the lightweight canvas projection when WebGL is unavailable.
function project({ poses, zoom }, i, a, b, gpu) {
  const part = parts[i],
    p = poses[i]
  const u = a - part.ax,
    v = part.ay - b
  const z = gpu
    ? part.depth(a, b) - part.depth(part.ax, part.ay)
    : u * (i < 7 ? 0.275 : i === 9 ? -1.45 : -2.2)
  const x = u * Math.cos(p.ry) + z * Math.sin(p.ry)
  const y = v * Math.cos(p.rx) - (z * Math.cos(p.ry) - u * Math.sin(p.ry)) * Math.sin(p.rx)
  return [
    p.x + zoom * (x * Math.cos(p.rz) - y * Math.sin(p.rz)),
    p.y - zoom * (y * Math.cos(p.rz) + x * Math.sin(p.rz)),
  ]
}
function svg(parent, tag, attributes = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value)
  parent.append(el)
  return el
}
function annotations(machine) {
  const layer = svg(machine, 'svg', { class: 'callouts', 'aria-hidden': true })
  const marks = pins.map(([i, name]) => {
    const group = svg(layer, 'g', { class: i === 9 ? 'option-pin' : 'part-pin' })
    const path = svg(group, 'path', { pathLength: 1 })
    const dot = svg(group, 'circle', { r: 4 })
    const label = svg(group, 'text', { 'dominant-baseline': 'central' })
    label.textContent = name
    return { group, path, dot, label }
  })
  return (frame, layout, t, gpu) => {
    const { portrait, w } = frame
    const { viewTop: top, viewHeight: h } = layout
    const font = portrait ? Math.min(14, w / 29) : Math.max(10, Math.min(16, w / 80))
    layer.style.fontSize = font + 'px'
    pins.forEach(([id, , a, b, start, row, phoneRow], index) => {
      const { group, path, dot, label } = marks[index]
      const amount =
        ease(start, start + 0.185, frame.t) *
        (1 - ease(0.545 + (id === 9 ? 0.035 : 0), 0.62 + (id === 9 ? 0.025 : 0), t))
      group.style.opacity = ease(0, 0.22, amount)
      if (!amount) {
        path.removeAttribute('d')
        path.style.strokeDashoffset = ''
        return
      }
      const [x, y] = project(
        frame,
        id,
        portrait && id === 5 ? 701 : a,
        portrait && id === 5 ? 816 : b,
        gpu,
      )
      const tx = portrait
        ? w * 0.986
        : Math.max(
            4 * font,
            Math.min(w - 4 * font, x + (id === 2 ? 0.118 : id === 1 ? -0.038 : -0.024) * w),
          )
      const ty = top + h * (portrait ? phoneRow : row)
      const endX = portrait ? tx - font * (label.textContent.length * 0.535 + 1.1) : tx
      const endY = portrait ? ty : ty + Math.sign(y - ty) * font * 1.02
      const bend = portrait
        ? Math.min(Math.abs(x - endX) * 0.63, Math.abs(y - ty))
        : Math.min(Math.abs(y - endY) * 0.65, Math.abs(x - tx))
      const elbowX = portrait ? x + Math.sign(endX - x) * bend : endX
      const elbowY = portrait ? endY : y + Math.sign(endY - y) * bend
      path.setAttribute('d', ['M', x, y, 'L', elbowX, elbowY, 'L', endX, endY].join(' '))
      path.style.strokeDashoffset = 1 - amount
      dot.setAttribute('cx', x)
      dot.setAttribute('cy', y)
      dot.setAttribute('r', Math.max(2.8, font * 0.29) * ease(0, 0.3, amount))
      label.setAttribute('text-anchor', portrait ? 'end' : 'middle')
      label.setAttribute('x', tx)
      label.setAttribute('y', ty + (1 - amount) * 8)
      label.style.opacity = ease(0.54, 1, amount)
    })
  }
}

// Reframe the very same mesh as the records come into view. Each frame
// starts from the assembly pose, so reversing never accumulates offsets.
function reviewFrame({ w, viewTop, viewHeight: h, mobile, reviewHeight }) {
  if (reviewHeight < 475)
    return {
      x: w * 0.175,
      y: viewTop + h * 0.716,
      size: Math.min(w * 0.148, h * 0.36),
      diameter: Math.min(w * 0.232, h * 0.52),
    }
  if (mobile)
    return {
      x: w * 0.805,
      y: viewTop + h * 0.13,
      size: Math.min(w * 0.225, h * 0.175),
      diameter: Math.min(w * 0.32, h * 0.224),
    }
  return {
    x: w * 0.244,
    y: viewTop + h * 0.737,
    size: Math.min(w * 0.197, h * 0.395),
    diameter: Math.min(w * 0.32, h * 0.59),
  }
}

function trackCover(frame, layout, t, gpu, focus) {
  const { w, poses, portrait } = frame
  const { viewHeight: h, viewTop: top } = layout
  if (portrait) {
    const space = ease(0.28, 0.84, frame.t)
    const scale = mix(1, Math.min(0.93, (0.68 * w) / (1610 * frame.zoom)), space)
    for (const p of poses) {
      p.x = w * (0.5 - 0.132 * space) + scale * (p.x - w * 0.5)
      p.y = top + h * 0.5 + scale * (p.y - top - h * 0.5)
    }
    frame.zoom *= scale
    frame.x -= w * 0.132 * space
    frame.bottom = top + h * 0.5 + scale * (frame.bottom - top - h * 0.5)
  }
  const travel = ease(0.596, 0.787, t)
  if (!travel) return
  const [cx, cy] = project(frame, 9, 1316, 560, gpu)
  const wave = Math.sin(travel * Math.PI)
  const { size } = focus
  const nextZoom = mix(frame.zoom, size / 445, travel) * (1 + 0.32 * wave)
  const destX = mix(cx, focus.x, travel)
  const destY = mix(cy, focus.y, travel) - wave * h * 0.055
  for (const [i, p] of poses.entries()) {
    if (i === 9) continue
    const sweep = ease(0.596 + (i === 8 ? 0.047 : i === 7 ? 0.026 : 0), 0.762, t)
    p.x = destX + (p.x - cx) * (nextZoom / frame.zoom) - w * sweep
    p.y = destY + (p.y - cy) * (nextZoom / frame.zoom) + h * sweep * (portrait ? -0.6 : 0.2)
    p.hidden = sweep === 1
  }
  frame.zoom = nextZoom
  const cover = poses[9]
  cover.ry = mix(cover.ry, -0.24, travel) - 0.27 * wave
  cover.rx = mix(cover.rx, 0.105, travel)
  cover.rz = mix(cover.rz, -0.09, travel) + 0.18 * wave
  const [mx, my] = project(frame, 9, 1316, 560, gpu)
  cover.x += destX - mx
  cover.y += destY - my
}

// Fractions of the whole pinned scene. Navigation lands on the reading
// hold after each scan, so the highlighted field is still in view.
export const hardwareRate = 1.6
const firstSheet = 0.52,
  interval = 0.093
export const sourceStop = (i) => firstSheet + interval * i + 0.064
export function inspection(story, machine) {
  const description = machine.getAttribute('aria-label')
  const labelParts = annotations(machine)
  const shot = story.querySelector('.ai-shot')
  const rows = [...shot.querySelectorAll('.ai-rows button')]
  const excerpt = shot.querySelector('.ai-excerpt')
  const records = sources(41)
  const original = [...story.querySelectorAll('.controls,.evidence,.detail,.review-jump')]
  const scope = document.createElement('div')
  scope.className = 'module-scope'
  scope.setAttribute('aria-hidden', 'true')
  machine.before(scope)
  const folio = shot.querySelector('.folio')
  const papers = [...shot.querySelectorAll('.case-paper')]
  const ticket = shot.querySelector('#ticket')
  const supplement = shot.querySelector('.reading-sheet')
  const ticketCopy = shot.querySelector('.ticket-copy')
  const reviewCopy = shot.querySelector('.review-copy')
  const index = shot.querySelector('.ai-index')
  let selected = -1
  function review(progress, layout) {
    const step = (progress - firstSheet) / interval
    const current = Math.max(0, Math.min(3, Math.floor(step + 0.085)))
    const handover = ease(0.891, 0.961, progress)
    const leave = ease(0.887, 0.921, progress)
    const arrive = ease(0.92, 0.965, progress)
    const gap = ease(0.84, 0.865, progress)
    const list = ease(0.525, 0.56, progress)
    shot.style.setProperty('--list', list)
    shot.style.setProperty('--handover', handover)
    shot.style.setProperty('--wipe', ease(0, 0.06, handover) * (1 - ease(0.94, 1, handover)))
    shot.style.setProperty('--leave', leave)
    shot.style.setProperty('--arrive', arrive)
    shot.style.setProperty('--gap', gap)
    reviewCopy.inert = leave > 0.45
    index.inert = list < 0.75
    ticketCopy.inert = ticket.inert = arrive < 0.85
    supplement.inert = ticket.inert || !shot.classList.contains('reading-out')
    if (selected !== current) {
      selected = current
      excerpt.textContent = records[current][2]
      for (const [i, row] of rows.entries()) {
        row.setAttribute('aria-pressed', i === current)
        papers[i].setAttribute('aria-hidden', i !== current)
      }
    }
    if (current === 3) papers[3].setAttribute('aria-hidden', arrive > 0.5)
    const show = ease(0.451, 0.51, progress)
    folio.style.setProperty('--paper-reveal', show)
    papers.forEach((paper, i) => {
      // The next page sits beneath the current one until it clears
      // the scan bed. Every transform derives from the same playhead.
      const phase = step - i
      const scan = ease(0.02, 0.635, phase)
      const lift = i === 3 ? 0 : ease(0.71, 1.058, phase)
      const depth = Math.min(i, Math.max(0, -phase - 0.29))
      const tilt = depth * 2.7
      const rise = 1 - show
      const side = layout.mobile && layout.reviewHeight >= 475
      const turn = lift * (side ? 9 : 6) + tilt + rise * 13
      const x = lift * (side ? 122 : 22) + depth * 1.7 + rise * 22
      const y = lift * (side ? 4 : -123) + depth * -1.7 + rise * 38
      paper.style.transform =
        'translate3d(' +
        x +
        '%,' +
        y +
        '%,0) rotateZ(' +
        turn +
        'deg) rotateX(' +
        (lift * 29 + rise * 32) +
        'deg) scale(' +
        (1 - depth * 0.034 + lift * 0.045 - rise * 0.18) +
        ')'
      paper.style.opacity = (1 - ease(0.79, 1, lift)) * (1 - depth * 0.13)
      const highlight = ease(0.42, 0.555, phase)
      paper.style.setProperty('--scan-pos', scan * 94 + 3 + '%')
      paper.style.setProperty('--trail', Math.min(19, scan * 94 + 3) + 'cqh')
      paper.style.setProperty('--laser', ease(0, 0.13, scan) * (1 - ease(0.89, 1, scan)))
      paper.style.setProperty('--match', highlight)
      rows[i].style.setProperty('--matched', i === 3 ? gap : highlight)
      rows[i].style.setProperty('--meter', scan)
    })
  }
  return (frame, layout, progress, gpu) => {
    const t = Math.min(1, progress * hardwareRate)
    const focus = reviewFrame(layout)
    trackCover(frame, layout, t, gpu, focus)
    labelParts(frame, layout, t, gpu)
    machine.setAttribute(
      'aria-label',
      t > 0.72 ? 'Replacement module cover marked B2' : description,
    )
    const light = 1 - ease(0.565, 0.648, t)
    machine.style.setProperty('--sweep', 14 * Math.sin(Math.PI * ease(0.591, 0.733, t)) + '%')
    story.style.setProperty('--hardware-ui', light)
    original.forEach((el) => (el.inert = light < 0.2))
    // Take the studio out only once the document scene fully covers it.
    story.style.setProperty('--studio', t < 0.76 ? 1 : 0)
    story.style.setProperty('--night', ease(0.6, 0.745, t) * (1 - ease(0.894, 0.955, progress)))
    const reveal = ease(0.712, 0.793, t)
    shot.hidden = reveal === 0
    shot.style.opacity = reveal
    shot.inert = reveal < 0.95
    const { viewTop: top } = layout
    shot.style.top = top + 'px'
    shot.style.height = layout.reviewHeight + 'px'
    scope.style.left = focus.x + 'px'
    scope.style.top = focus.y + 'px'
    const { diameter } = focus
    scope.style.width = diameter + 'px'
    const dismiss = ease(0.492, 0.545, progress)
    scope.style.opacity = ease(0.667, 0.79, t) * (1 - dismiss)
    scope.style.setProperty('--scan', ease(0.735, 0.855, t) * 360 + 'deg')
    scope.style.setProperty('--dismiss', dismiss)
    machine.style.opacity = 1 - dismiss
    machine.style.setProperty('--focus', focus.x + 'px ' + focus.y + 'px')
    machine.style.setProperty('--shrink', 1 - 0.26 * dismiss)
    machine.setAttribute('aria-hidden', dismiss === 1)
    story.style.setProperty('--entry', 1 - reveal)
    if (reveal > 0) review(progress, layout)
  }
}
