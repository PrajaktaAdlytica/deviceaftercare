// The same SVG groups are moved on the way into and out of each case.
// The path length is normalized in the illustration so traces can rewind.
const sweep = (a, b, t) => {
  const n = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return n * n * (3 - 2 * n)
}
export function cutFor(root) {
  const box = root.querySelector('.theatre')
  if (!box) return
  const type = box.dataset.drawing
  const pieces = [...box.querySelectorAll('[data-part]')].map((el) => [
    el,
    ...el.dataset.part.split(' ').map(Number),
  ])
  const paths = box.querySelectorAll('.ink')
  const dots = box.querySelectorAll('.case-dot')
  return {
    draw(t, enter) {
      const away = enter ? 1 : -1
      for (let j = 0; j < pieces.length; j++) {
        const [el, x, y, angle] = pieces[j]
        const lag = Math.min(j, 5) * 0.026
        const p = sweep(0.035 + lag, 0.58 + lag, t)
        let a = p * x,
          b = p * y,
          r = p * angle,
          s = 1
        const arc = Math.sin(p * Math.PI)
        switch (type) {
          case 'reading':
            a = away * x * p * 0.7
            b = y * p + arc * (j === 0 ? 85 : -85)
            r = -angle * arc * 0.68
            break
          case 'routes':
            b += arc * (j === 2 ? -80 : 74)
            r *= away
            break
          case 'filed':
          case 'handoff':
            a = away * x * p
            b = y * p - arc * 93
            if (j === 3) s = 1 + 1.45 * p
            break
          case 'network':
          case 'contact':
          case 'trust':
            a = (enter ? x : -x * 0.6) * p
            b = (enter ? y : -y * 0.6) * p
            s = 1 - 0.74 * p
            break
          case 'origin':
            b += arc * 90 * (j % 2 ? 1 : -1)
            s = 1 - p * 0.63
            break
          case 'budget':
            s = 1 + arc * 0.2 - p * 0.47
            r *= away
            break
          case 'split':
            a = enter ? -x * 0.57 * p : x * p
            break
          case 'match':
            if (j < 4) {
              a = enter ? x * p : -x * p
              b = y * p
              r = 0
            } else s = 1 - p * 0.75
            break
          case 'blueprint':
            s = 1 + arc * 0.18
            break
          case 'tour':
          case 'terms':
            r *= away
            break
        }
        el.style.transform = 'translate(' + a + 'px,' + b + 'px) rotate(' + r + 'deg) scale(' + s + ')'
      }
      for (const path of paths) {
        path.style.strokeDasharray = '1'
        path.style.strokeDashoffset = sweep(0.05, 0.49, t) * away
      }
      if (dots.length) box.style.setProperty('--unwind', sweep(0.06, 0.52, t))
    },
    reset() {
      for (const [el] of pieces) el.style.removeProperty('transform')
      for (const path of paths) {
        path.style.removeProperty('stroke-dasharray')
        path.style.removeProperty('stroke-dashoffset')
      }
      box.style.removeProperty('--unwind')
    },
  }
}
export function panels() {
  for (const exhibit of document.querySelectorAll('[data-frame]')) {
    const buttons = [...exhibit.querySelectorAll('[data-pick]')]
    const descriptions = [...exhibit.querySelectorAll('.narration p')]
    function select(index) {
      exhibit.dataset.selected = index
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', index === i))
      descriptions.forEach((p, i) => (p.hidden = i !== index))
    }
    buttons.forEach((b, i) => {
      b.addEventListener('click', () => select(i))
      b.addEventListener('keydown', (e) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
        e.preventDefault()
        const next = (i + (e.key === 'ArrowLeft' ? -1 : 1) + buttons.length) % buttons.length
        buttons[next].focus({ preventScroll: true })
        select(next)
      })
    })
  }
}
// Both sides of a match cut share the same path in viewport space. Convert
// back to SVG units once, since the two drawings use different view boxes.
export function matchShapes(a, b, track, top, height) {
  const type = b.querySelector('.theatre')?.dataset.drawing
  const pairings = {
    reading: [
      [0, 0],
      [1, 1],
      [2, 2],
    ],
    routes: [
      [0, 0],
      [1, 1],
      [2, 2],
      [3, 3],
    ],
    filed: [
      [1, 0],
      [2, 1],
      [3, 2],
      [4, 3],
    ],
    split: [
      [0, 1],
      [1, 2],
    ],
    network: [
      [0, 2],
      [3, 0],
      [4, 1],
    ],
    match: [
      [0, 2],
      [1, 3],
      [2, 4],
    ],
  }[type]
  if (!pairings || !a.matches('.page-hero')) return
  const source = a.querySelectorAll('[data-flight]'),
    target = b.querySelectorAll('[data-part]')
  function geometry(el) {
    const r = el.getBoundingClientRect()
    const { a, b } = el.getScreenCTM()
    return {
      el: track(el),
      x: r.left + r.width / 2,
      y: r.top + r.height / 2,
      w: r.width,
      h: r.height,
      unit: Math.hypot(a, b),
    }
  }
  const pairs = pairings.map(([i, j], order) => {
    const start = geometry(source[i]),
      end = geometry(target[j])
    const mx =
      innerWidth * 0.5 +
      (end.x -
        b.querySelector('.theatre').getBoundingClientRect().left -
        b.querySelector('.theatre').clientWidth * 0.5) *
        0.82
    const my =
      top +
      height * 0.5 +
      (end.y -
        b.querySelector('.theatre').getBoundingClientRect().top -
        b.querySelector('.theatre').clientHeight * 0.5) *
        0.88
    const width = Math.sqrt(start.w * end.w),
      size = Math.sqrt(start.h * end.h)
    return { start, end, mx, my, width, size, order }
  })
  const other = [...source, ...target]
    .filter((el) => !pairs.some((p) => p.start.el === el || p.end.el === el))
    .map((el) => [track(el), a.contains(el)])
  const layout = [...a.querySelectorAll('.plotter,.scanbeam')].map(track)
  return (t) => {
    for (const el of layout) el.style.opacity = 1 - sweep(0, 0.19, t)
    for (const [el, isSource] of other)
      el.style.opacity = isSource ? 1 - sweep(0.14, 0.39, t) : sweep(0.58, 0.86, t)
    for (const { start, end, mx, my, width, size, order } of pairs) {
      const phase = t - order * 0.021
      const fold = sweep(0.438, 0.525, phase)
      const swing = type === 'reading' ? -1 : 1
      for (const shape of [start, end]) {
        const inbound = shape === end
        const p = inbound ? 1 - sweep(0.47, 0.92, phase) : sweep(0.055, 0.51, phase)
        const arc = Math.sin(p * Math.PI)
        const dx = ((mx - shape.x) * p) / shape.unit
        const dy = ((my - shape.y) * p + arc * (order % 2 ? 1 : -1) * height * 0.054) / shape.unit
        const sx = 1 + p * (width / shape.w - 1),
          sy = 1 + p * (size / shape.h - 1)
        const crease = Math.sin(fold * Math.PI)
        const fx = type === 'routes' || type === 'network' ? 1 - crease * 0.7 : 1
        const fy = type === 'reading' || type === 'filed' ? 1 - crease * 0.58 : 1
        const tilt = swing * arc * (order % 2 ? 11 : -11)
        shape.el.style.transform =
          'translate(' +
          dx +
          'px,' +
          dy +
          'px) rotate(' +
          tilt +
          'deg) scale(' +
          sx * fx +
          ',' +
          sy * fy +
          ')'
        shape.el.style.opacity = inbound ? fold : 1 - fold
      }
    }
  }
}
