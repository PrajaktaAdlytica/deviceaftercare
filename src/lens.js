import { load } from './records.js'

const ease = (a, b, p) => {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const mix = (a, b, t) => a + (b - a) * t
// Optical targets in the unrotated 414 × 478 print, in reading order.
const fields = [
  [300, 255],
  [118, 255],
  [283, 310],
  [137, 303],
]
const stops = [0.36, 0.54, 0.72, 0.9]
const angle = (-6 * Math.PI) / 180
function onDesk(x, y) {
  return [
    300 + (x - 207) * Math.cos(angle) - (y - 239) * Math.sin(angle),
    316 + (x - 207) * Math.sin(angle) + (y - 239) * Math.cos(angle),
  ]
}

export function documentLens(story, panel, go) {
  const map = document.querySelector('.record-map')
  const chapter = document.querySelector('.lens-story')
  const run = story.querySelector('.lens-run')
  const anchors = [...run.children]
  const hub = map.querySelector('.ai-junction')
  const files = [...map.querySelectorAll('.trace-file')]
  const art = chapter.querySelector('svg')
  const part = (name) => art.querySelector('.lf-' + name)
  const loupe = part('loupe'),
    iris = part('iris'),
    handle = part('handle'),
    zoom = part('zoom'),
    stack = part('stack'),
    dial = part('dial')
  const slices = [...art.querySelectorAll('.lf-slice')],
    sweep = part('sweep')
  const buttons = [...chapter.querySelectorAll('button')]
  const notes = [...chapter.querySelectorAll('.lens-note')]
  let still,
    last = -1,
    chosen = 0,
    current = -1,
    geometry

  function reflect(status) {
    const [verdict, owner, copy] = {
      pending: [
        'Pending',
        'ENGINEER',
        'An authorized engineer checks the match and decides whether to link RD-41 or keep the case open.',
      ],
      reviewed: [
        'Reviewed',
        'J. PARK',
        'J. Park linked RD-41 to R7. Only the authorized team can clear the device for use.',
      ],
      open: [
        'Open',
        'M. RAO',
        'The case stays open. M. Rao must confirm that the reading belongs to this repair.',
      ],
    }[status]
    art.querySelector('[data-verdict]').textContent = verdict
    art.querySelector('[data-owner]').textContent = owner
    notes[3].querySelector('p').textContent = copy
  }
  reflect(load(41).status)
  story.addEventListener('ticketchange', (e) => reflect(e.detail))
  function select(index) {
    if (still) {
      chosen = index
      paint(1, true, true)
    } else go(stops[index])
  }
  buttons.forEach((button, i) => {
    button.onclick = () => select(i)
    button.onkeydown = (e) => {
      const next = {
        ArrowRight: (i + 1) % 4,
        ArrowDown: (i + 1) % 4,
        ArrowLeft: (i + 3) % 4,
        ArrowUp: (i + 3) % 4,
        Home: 0,
        End: 3,
      }[e.key]
      if (next == null) return
      e.preventDefault()
      buttons[next].focus({ preventScroll: true })
      select(next)
    }
  })
  map.querySelector('.lens-jump').onclick = () => {
    if (still) chapter.scrollIntoView({ block: 'center' })
    select(0)
    if (still) buttons[0].focus({ preventScroll: true })
  }
  // Read only untransformed frames. Page offsets stay stable through resize and reversal.
  function measure() {
    const desk = art.getBoundingClientRect()
    const base = map.querySelector('.record-map-canvas').getBoundingClientRect()
    const unit = desk.width / 640
    function mapTo(el, x, y, w) {
      return [
        desk.left + x * unit - base.left - el.offsetLeft,
        desk.top + y * unit - base.top - el.offsetTop,
        (w * unit) / el.offsetWidth,
      ]
    }
    return {
      files: files.map((file, i) => mapTo(file, 300 + 8 * i, 316, 414)),
      hub: mapTo(hub, ...onDesk(...fields[0]), 208),
      arc: desk.width * 0.13,
    }
  }
  function gather(p) {
    const leave = 1 - ease(0.01, 0.108, p)
    map.style.setProperty('--leave-map', leave)
    map.style.setProperty('--ink-fade', 1 - ease(0.132, 0.192, p))
    const fade = ease(0.156, 0.196, p)
    const roll = ease(0.026, 0.186, p)
    const [x, y, s] = geometry.hub
    hub.style.transform = `translate3d(${x * roll}px,${y * roll}px,0) scale(${mix(1, s, roll)})`
    hub.style.opacity = 1 - fade
    files.forEach((file, i) => {
      const [dx, dy, scale] = geometry.files[i]
      const travel = ease(0.018 + i * 0.012, 0.225 + i * 0.012, p)
      const arc = Math.sin(travel * Math.PI)
      const side = i % 2 ? 1 : -1
      file.style.transform = `translate3d(${dx * travel + arc * side * geometry.arc}px,${dy * travel + (i < 2 ? -1 : 1) * arc * geometry.arc}px,0) perspective(1150px) rotateY(${-side * arc * 32}deg) rotateZ(${(i * 5 - 6) * travel + side * arc * 10}deg) scale(${mix(1, scale, travel) - arc * 0.18})`
      file.style.opacity = 1 - ease(0.19 + i * 0.007, 0.232 + i * 0.007, p)
    })
    chapter.style.setProperty('--enter-art', ease(0.17, 0.303, p))
    chapter.style.setProperty('--enter-copy', ease(0.147, 0.287, p))
    stack.style.opacity = ease(0.186, 0.234, p)
    stack.setAttribute(
      'transform',
      `translate(300 316) scale(${0.86 + 0.14 * roll}) translate(-300 -316)`,
    )
    loupe.style.opacity = fade
    iris.style.opacity = 1 - ease(0.215, 0.275, p)
  }
  function release() {
    map.style.removeProperty('--leave-map')
    map.style.removeProperty('--ink-fade')
    for (const el of [hub, ...files]) {
      el.style.opacity = ''
      el.style.transform = ''
    }
  }
  function paint(p, reduced, resize = false) {
    if (still !== reduced) {
      still = reduced
      if (still) {
        release()
        map.after(chapter)
        anchors.forEach((a) => a.removeAttribute('id'))
        map.id = 'solution'
        chapter.id = 'ai'
      } else {
        map.removeAttribute('id')
        chapter.removeAttribute('id')
        anchors[0].id = 'solution'
        anchors[1].id = 'ai'
        panel.append(chapter)
      }
      last = -1
    }
    // Round subpixel scroll residue at the shared chapter boundary.
    if (p < 0.0005) p = 0
    if (still) p = stops[chosen]
    if (last === p && !resize) return
    chapter.style.visibility = p > 0 ? 'visible' : 'hidden'
    chapter.inert = p < 0.26
    if (!p) {
      if (last > 0) release()
      last = 0
      return
    }
    if (!still && (!geometry || last <= 0 || resize)) geometry = measure()
    if (!still && (p < 0.32 || last < 0.32 || resize)) gather(p)
    if (still) {
      chapter.style.setProperty('--enter-art', 1)
      chapter.style.setProperty('--enter-copy', 1)
      stack.style.opacity = loupe.style.opacity = 1
      iris.style.opacity = 0
      stack.removeAttribute('transform')
    }
    last = p
    // A gentle arc between fields keeps the lens from sliding like a cursor.
    let x = fields[0][0],
      y = fields[0][1],
      position = 0
    for (let i = 1; i < 4; i++) {
      const t = ease(stops[i] - 0.144, stops[i] - 0.015, p)
      position += t
      x = mix(x, fields[i][0], t)
      y = mix(y, fields[i][1], t) + (i % 2 ? -1 : 1) * 38 * Math.sin(t * Math.PI)
    }
    const [cx, cy] = onDesk(x, y)
    loupe.setAttribute('transform', `translate(${cx} ${cy})`)
    handle.setAttribute(
      'transform',
      `rotate(${-46 + 8 * Math.cos(position * Math.PI)}) scale(1 ${ease(0.184, 0.315, p)})`,
    )
    dial.setAttribute('transform', `rotate(${p * 80} 320 320)`)
    zoom.setAttribute('transform', `scale(1.47) rotate(-6) translate(${-x} ${-y})`)
    // Reveal the next printing from the top down, including inside the glass.
    const from = Math.floor(position)
    const cut = 478 * ease(0.1, 0.9, position - from)
    slices.forEach((el, i) => {
      el.setAttribute('y', i === from ? cut : 0)
      el.setAttribute('height', i === from ? 478 - cut : i === from + 1 ? cut : 0)
    })
    sweep.setAttribute('transform', `translate(0 ${cut})`)
    sweep.setAttribute('opacity', Math.min(1, cut / 38, (478 - cut) / 38))
    notes.forEach((el, i) => {
      const amount = 1 - ease(0.18, 0.82, Math.abs(i - position))
      el.style.setProperty('--expansion', amount)
      el.style.setProperty('--legible', ease(0.53, 0.93, amount))
    })
    const index = Math.round(position)
    if (index !== current) {
      current = index
      buttons.forEach((b, i) => {
        b.setAttribute('aria-pressed', i === current)
        notes[i].setAttribute('aria-hidden', i !== current)
      })
    }
  }
  return paint
}
