import { editionShot, instruments } from './edition-motion.js'
import { assembly, projection } from './assembly.js'
import { choreograph } from './morphs.js'

// Keep each scene in document flow. Native sticky positioning follows the
// compositor, even while the main thread is drawing the instrument.
export function chapters(story, queue) {
  const rows = [...document.querySelectorAll('.chapter')]
  const doc = document.documentElement,
    header = document.querySelector('.mast')
  const stages = [story?.querySelector('.hero'), ...rows.map((row) => row.firstElementChild)]
  const pins = rows.map((row) => {
    const pin = document.createElement('div')
    pin.className = 'chapter-pin'
    pin.append(row.firstElementChild)
    row.append(pin)
    return pin
  })
  let screen = 0,
    top = 0,
    cut,
    enabled,
    dirty = true,
    windows = []
  function size() {
    top = header.offsetHeight
    screen = Math.max(1, innerHeight - top)
    doc.style.setProperty('--screen', screen + 'px')
    dirty = true
    queue()
  }
  size()
  const observer = new ResizeObserver(() => {
    dirty = true
    queue()
  })
  for (const row of [header, story, ...rows].filter(Boolean)) observer.observe(row)
  document.fonts.ready.then(size)
  addEventListener('resize', size)
  function measure() {
    windows = rows.map((row) => {
      const r = row.getBoundingClientRect()
      return { start: scrollY + r.top - innerHeight, height: r.height }
    })
    dirty = false
  }
  document.addEventListener('focusin', (e) => {
    if (!enabled || !cut || !e.target.matches(':focus-visible')) return
    const row = e.target.closest('.chapter')
    if (!row) {
      if (cut.i === 1 && e.target.closest('.lens-story'))
        scrollTo({ top: windows[0].start, behavior: 'instant' })
      return
    }
    const r = row.getBoundingClientRect()
    if (r.top > top + 1) scrollBy({ top: r.top - top, behavior: 'instant' })
    else if (r.bottom < innerHeight - 1) scrollBy({ top: r.bottom - innerHeight, behavior: 'instant' })
  })
  function clear() {
    if (!cut) return
    const { a, b, i, motion } = cut
    motion.reset()
    for (const el of [a, b]) {
      el.classList.remove('in-flight', 'outgoing', 'incoming')
      el.style.removeProperty('--pin')
      el.style.removeProperty('pointer-events')
    }
    pins[i - 2]?.classList.remove('leave')
    pins[i - 1].classList.remove('arrive')
    cut = null
  }
  function prepare(i) {
    clear()
    const a = stages[i - 1],
      b = stages[i]
    pins[i - 2]?.classList.add('leave')
    pins[i - 1].classList.add('arrive')
    if (i > 1) a.style.setProperty('--pin', innerHeight - windows[i - 2].height + 'px')
    b.style.setProperty('--pin', top + 'px')
    a.classList.add('in-flight', 'outgoing')
    b.classList.add('in-flight', 'incoming')
    cut = {
      a,
      b,
      i,
      motion: story
        ? choreograph(i, a, b, top, screen, drawDevice)
        : editionShot(a, b, top, screen, drawDevice),
    }
  }
  let device,
    pose = -1
  function drawDevice(progress) {
    if (!device || pose === progress) return
    pose = progress
    const w = 520
    const view = assembly(0, 12, 0, { w, h: w, mobile: true, viewTop: 0, viewHeight: w, copyBottom: 0 })
    // The question becomes the display. Keep that layer registered to the
    // glass while the other physical parts close in, each on its own axis.
    const shifts = [
      [-107, -86],
      [-95, -52],
      [26, -155],
      [-76, 86],
      [-68, 128],
      [-38, 104],
      [0, 0],
      [29, 0],
      [44, -15],
      [63, -28],
    ]
    // Allow parts to move clear of the case without clipping them.
    view.w = view.h = w * 1.5
    view.poses.forEach((part, k) => {
      const [x, y] = shifts[k]
      part.x += w * 0.25 + progress * x
      part.y += w * 0.25 + progress * y
      part.rz += (progress * x) / 1400
    })
    device(view)
  }
  function update(reduced, now) {
    const run = !reduced && !story?.classList.contains('posteronly')
    if (enabled !== run) {
      enabled = run
      clear()
      doc.classList.toggle('flowing', run)
      dirty = true
    }
    if (!run) {
      drawDevice(0)
      return
    }
    const refresh = dirty
    if (dirty) measure()
    const y = scrollY
    const k = windows.findIndex(
      ({ start }, index) => (story || (index > 0 && y > 0)) && y >= start && y < start + screen,
    )
    if (k < 0) {
      clear()
      drawDevice(0)
      return
    }
    if (cut?.i !== k + 1 || refresh) prepare(k + 1)
    // Only artwork is damped. Never translate a page by scrollY in JS.
    const target = (y - windows[k].start) / screen
    let frame = target
    if (cut.frame != null && Math.abs(target - cut.target) < 0.21) {
      const dt = now - cut.time > 75 ? 16 : Math.min(42, Math.max(1, now - cut.time))
      const delta = target - cut.frame
      if (Math.abs(delta) > 0.00025) {
        frame = target - Math.sign(delta) * Math.min(0.125, Math.abs(delta) * Math.exp(-dt / 64))
        queue()
      }
    }
    if (cut.frame !== frame) {
      cut.a.style.pointerEvents = frame > 0.32 ? 'none' : ''
      cut.b.style.pointerEvents = frame < 0.69 ? 'none' : ''
      cut.motion.paint(frame)
    }
    cut.time = now
    cut.frame = frame
    cut.target = target
  }
  update.refresh = () => {
    dirty = true
    queue()
  }
  update.camera = (assets) => {
    device = projection(document.querySelector('.closing-art canvas'), assets)
    pose = -1
    drawDevice(0)
    dirty = true
    queue()
  }
  if (!story) instruments(update)
  return update
}
