import { cutFor, panels, matchShapes } from './scene-cuts.js'
import { assembly, projection, materials } from './assembly.js'
import { choreograph } from './morphs.js'

const ease = (start, end, t) => {
  const v = Math.max(0, Math.min(1, (t - start) / (end - start)))
  return v * v * (3 - 2 * v)
}
const actors = {
  desk: '.sourceview',
  intro: '.feature-art',
  suite: '.productrow',
  solution: '.steps details',
  ticket: '.ticket-holder',
  conflict: '.issue',
  engineer: '.lab .file',
  roles: '.reviews article',
  company: '.reviews article',
  offer: '.record',
  scope: '.stats article',
  questions: '.question-art',
  trust: '.chapter-emblem',
  invitation: '.closing-art',
  brand: '.logo svg',
  intake: 'form',
  score: '.tablewrap',
  exhibit: '.theatre',
  capture: '.capture',
  policies: '.theatre',
}
const shared = { 'company/trust': 8, 'questions/invitation': 10, 'invitation/brand': 11 }
export function instruments(update) {
  panels()
  const holder = document.querySelector('.sub-device')
  if (!holder && !document.querySelector('.closing-art')) return
  const img = holder?.querySelector('img') || new Image()
  const ready = () => {
    const asset = materials(img)
    if (document.querySelector('.closing-art')) update.camera(asset)
    if (holder) {
      const render = projection(holder.querySelector('canvas'), asset)
      holder.draw = (t) =>
        render(
          assembly(t, 12, 0, {
            w: 620,
            h: 500,
            mobile: true,
            viewTop: 0,
            viewHeight: 500,
            copyBottom: 0,
          }),
        )
      holder.draw(0)
      img.hidden = true
    }
    update.refresh()
  }
  if (holder && img.complete && img.naturalWidth) ready()
  else {
    img.addEventListener('load', ready, { once: true })
    if (!holder) img.src = '/assets/D.webp'
  }
}

// Track the real illustration, forms and rows. Only read bounds at a cut
// boundary. Nodes keep their focus, checked state and document order.
export function editionShot(a, b, top, h, drawDevice) {
  const from = a.closest('.chapter').dataset.scene,
    to = b.closest('.chapter').dataset.scene
  const id = shared[from + '/' + to]
  if (id) return choreograph(id, a, b, top, h, drawDevice)
  const touched = new Set(),
    w = innerWidth
  const track = (el) => {
    touched.add(el)
    return el
  }
  const sheets = [...a.querySelectorAll('[data-flight]')].map((el) => [
    track(el),
    ...el.dataset.flight.split(' ').map(Number),
  ])
  const device = a.querySelector('.sub-device')
  const leads = (root, key) => {
    const selected = [...root.querySelectorAll(actors[key])].filter(
      (e) => e.getBoundingClientRect().width,
    )
    if (!selected.length) selected.push(root.querySelector('.wrap'))
    const support = []
    function collect(el) {
      for (const child of el.children) {
        if (selected.includes(child)) continue
        if (
          selected.some((node) => child.contains(node)) ||
          (child.classList.contains('exhibit-copy') && getComputedStyle(child).display === 'contents')
        )
          collect(child)
        else support.push(track(child))
      }
    }
    collect(root)
    const items = selected.map((el) => {
      const r = el.getBoundingClientRect()
      return {
        el: track(el),
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
        width: r.width,
        height: r.height,
      }
    })
    return { items, support }
  }
  const out = leads(a, from),
    into = leads(b, to)
  const exit = cutFor(a),
    entry = cutFor(b)
  const matching = matchShapes(a, b, track, top, h)
  const plates = plateHandoff(a, into.items, track)
  const flat = ['suite', 'solution'].includes(to)
  const fan = ['roles', 'company', 'scope'].includes(to)
  const screen = ['capture', 'engineer', 'conflict'].includes(to)
  const seal = ['brand', 'trust', 'questions'].includes(to)
  const anchorX =
    w *
    (w < 790
      ? 0.5
      : to === 'engineer'
        ? 0.7
        : to === 'offer'
          ? 0.68
          : to === 'ticket'
            ? 0.63
            : to === 'brand'
              ? 0.28
              : 0.5)
  const anchorY = top + h * 0.49
  const size = Math.min(w * (seal ? 0.42 : 0.7), h * (seal ? 0.38 : 0.66), screen ? 720 : 540)
  a.style.setProperty('--light', getComputedStyle(b).getPropertyValue('--chapter-bg'))
  function animate({ items, support }, t, arrival) {
    support.forEach((el, i) => {
      const d = Math.min(i, 5) * 0.016
      const u = ease(0.1 + d, 0.38 + d, t)
      el.style.opacity = 1 - u
      if (!el.matches('.current'))
        el.style.transform = 'translate3d(0,' + (arrival ? 32 : -28) * u + 'px,0)'
    })
    if (plates || matching) return
    items.forEach(({ el, x, y, width }, i) => {
      if (el.matches('.theatre')) {
        const progress = ease(0.03, 0.58, t)
        const offsetX = (w * 0.5 - x) * progress
        const offsetY = (top + h * 0.5 - y) * progress
        const zoom = el.matches(
          '[data-drawing="blueprint"],[data-drawing="filed"],[data-drawing="tour"]',
        )
          ? 1.1
          : 0.8
        el.style.transform =
          'translate3d(' + offsetX + 'px,' + offsetY + 'px,0) scale(' + (1 + (zoom - 1) * progress) + ')'
        el.style.opacity = 1 - ease(0.39, 0.585, t)
        return
      }
      if (el.matches('.capture')) {
        const p = ease(0.1, 0.62, t)
        const which = document.body.dataset.edition
        const camera = { configuration: [0, -56], review: [26, 0], queue: [-3, 48], return: [-32, 0] }[
          which
        ]
        el.style.transform =
          'translate3d(' +
          (w / 2 - x) * p +
          'px,' +
          (top + h * 0.5 - y) * p +
          'px,0) perspective(1350px) rotateX(' +
          camera[0] * p +
          'deg) rotateY(' +
          camera[1] * p +
          'deg) scale(' +
          (1 - 0.38 * p) +
          ')'
        const crop = ease(0.25, 0.58, t) * 50
        if (which === 'review') el.style.clipPath = crop ? 'inset(' + crop + '% 0)' : 'none'
        if (which === 'return') el.style.clipPath = crop ? 'inset(0 0 ' + crop * 2 + '% 0)' : 'none'
        el.style.opacity = 1 - ease(0.43, 0.59, t)
        return
      }
      if (from === 'suite' && to === 'ticket') {
        // Fold the four live product rows into the perforated edges
        // of the review ticket, one leaf at a time.
        const progress = ease(0.07, 0.66, t)
        const distance = arrival ? 0 : (i - 1.5) * Math.min(52, h * 0.063)
        const scale = 1 + (Math.min(w * 0.75, 480) / width - 1) * progress
        const yaw = arrival ? 0 : (i - 1.5) * progress * 8
        el.style.transform =
          'translate3d(' +
          (w * 0.5 - x) * progress +
          'px,' +
          (top + h * 0.5 - y + distance) * progress +
          'px,0) perspective(1200px) rotateX(' +
          progress * 23 +
          'deg) rotateZ(' +
          yaw +
          'deg) scale(' +
          scale +
          ')'
        if (arrival) {
          const amount = ease(0.3, 0.62, t) * 50
          el.style.clipPath = amount ? 'inset(' + amount + '% 0 round 12px)' : 'none'
          el.style.opacity = 1 - ease(0.54, 0.62, t)
        } else el.style.opacity = 1 - ease(0.35 + i * 0.026, 0.5 + i * 0.026, t)
        return
      }
      const offset = i - (items.length - 1) / 2
      const delay = (arrival ? items.length - i - 1 : i) * 0.017
      const u = ease(0.06 + delay, 0.65 + delay, t)
      const m = arrival ? ease(0.34 + delay, 0.53 + delay, t) : ease(0.42 + delay, 0.59 + delay, t)
      const stretch = flat
        ? Math.min(size / width, 1)
        : Math.min(((fan ? 0.56 : 1) * size) / width, 1.35)
      const dx = anchorX - x + offset * size * (fan ? 0.23 : flat ? 0.03 : 0.07)
      const dy = anchorY - y + offset * size * (flat ? 0.114 : fan ? 0.025 : 0.04)
      const spin = fan ? offset * 15 : seal ? (arrival ? -20 : 14) : flat ? -6 + offset * 1.5 : 0
      const pitch = screen ? (arrival ? 37 : -26) : flat ? 24 : 6
      const arc = Math.sin(Math.PI * u)
      const yaw = seal ? 0 : screen ? 10 : arrival ? -12 : 13
      const scale = 1 + (stretch - 1) * u
      // Cut on a folding edge or a moving scan line so two layers of
      // document text never have to be read on top of one another.
      if (arrival && (screen || flat || to === 'score')) {
        const trim = ease(0.31 + delay, 0.56 + delay, t) * 50
        el.style.clipPath =
          trim === 0
            ? 'none'
            : screen
              ? 'inset(' + trim + '% 0 round 12px)'
              : 'inset(0 ' + trim * 2 + '% 0 0 round 8px)'
        el.style.opacity = 1 - ease(0.5 + delay, 0.56 + delay, t)
      } else el.style.opacity = 1 - m
      el.style.transform =
        'translate3d(' +
        u * dx +
        'px,' +
        (u * dy - arc * h * (fan ? 0.09 : 0.035)) +
        'px,0) perspective(1400px) rotateX(' +
        pitch * u +
        'deg) rotateY(' +
        yaw * arc +
        'deg) rotateZ(' +
        spin * u +
        'deg) scale(' +
        scale +
        ')'
      if (el.matches('.record,.file,.issue,.reviews article'))
        el.style.setProperty('--ink-layer', 1 - ease(0.24, 0.48, t))
    })
  }
  return {
    paint(t) {
      exit?.draw(t, false)
      entry?.draw(1 - t, true)
      const opening = ease(0, 0.44, t)
      if (matching) matching(t)
      else if (plates) plates.paint(t)
      else
        for (const [el, x, y, r, s] of sheets)
          el.style.transform =
            'translate(' +
            x * opening +
            'px,' +
            y * opening +
            'px) rotate(' +
            r * opening +
            'deg) scale(' +
            (1 + (s - 1) * opening) +
            ')'
      device?.draw?.(opening * 0.91)
      a.style.setProperty('--exposure', ease(0.18, 0.75, t))
      if (to === 'brand') b.style.setProperty('--line', ease(0.64, 0.98, t))
      animate(out, t, false)
      animate(into, 1 - t, true)
    },
    reset() {
      plates?.reset()
      entry?.reset()
      exit?.reset()
      a.style.removeProperty('--light')
      a.style.removeProperty('--exposure')
      b.style.removeProperty('--line')
      for (const el of touched)
        for (const k of ['opacity', 'transform', '--ink-layer', 'clip-path']) el.style.removeProperty(k)
      device?.draw?.(0)
    },
  }
}

// Unfold each diamond on the products overview into its own navigation row.
// Destination corners are mapped back through the original SVG viewport.
function plateHandoff(root, rows, track) {
  const art = root.querySelector('.art-products')
  if (!art || rows.length !== 4) return
  const grid = track(art.querySelector('.plotter'))
  const plates = [...art.querySelectorAll('[data-flight]')].reverse().map((group, k) => {
    const path = group.querySelector('path:nth-child(2)')
    const home = path.getAttribute('d')
    const extras = [...path.parentElement.children].filter((el) => el !== path).map(track)
    const { x, y, width, height, el } = rows[k]
    const inverse = path.getScreenCTM().inverse()
    const corners = [
      [75, 117],
      [305, 6],
      [545, 117],
      [315, 236],
    ].map(([ox, oy], j) => {
      const dest = new DOMPoint(
        x + (j === 0 || j === 3 ? -0.5 : 0.5) * width,
        y + (j < 2 ? -0.47 : 0.47) * height,
      ).matrixTransform(inverse)
      return { ox, oy, dx: dest.x - ox, dy: dest.y - oy }
    })
    track(path)
    return { home, path, extras, corners, el }
  })
  return {
    paint(t) {
      grid.style.opacity = 0.72 * (1 - ease(0, 0.3, t))
      plates.forEach(({ path, corners, el, extras }, k) => {
        const time = t - k * 0.04
        const f = ease(0.1, 0.66, time)
        const lift = Math.sin(Math.PI * f)
        path.setAttribute(
          'd',
          'M' +
            corners
              .map(
                ({ ox, oy, dx, dy }) =>
                  ox + f * dx + lift * (k - 1.5) * 53 + ' ' + (oy + f * dy + lift * (k - 1.5) * 22),
              )
              .join(' ') +
            'Z',
        )
        for (const item of extras) item.style.opacity = 1 - ease(0.07, 0.25, time)
        path.style.opacity = 1 - ease(0.43, 0.76, time)
        el.style.opacity = ease(0.46, 0.7, time)
      })
    },
    reset() {
      for (const { path, home } of plates) path.setAttribute('d', home)
    },
  }
}
