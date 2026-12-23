import { sources, load } from './records.js'

const ease = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const center = (el) => {
  const { left, top, width, height } = el.getBoundingClientRect()
  return { x: left + width / 2, y: top + height / 2 }
}
const move = (x, y) => `translate3d(${x}px,${y}px,0)`

function inspector(files) {
  const dialog = document.querySelector('.source-zoom')
  const records = sources(41)
  const page = dialog.querySelector('.zoom-page')
  let index
  function show(i) {
    index = (4 + i) % 4
    const sheet = files[index].querySelector('.case-paper').cloneNode(true)
    sheet.querySelector('.scan-rail').remove()
    page.replaceChildren(sheet)
    dialog.querySelector('h2').textContent =
      records[index][0] + ' · ' + sheet.querySelector('h3').textContent
    dialog.querySelector(':scope > p').textContent = records[index][2]
    dialog.querySelector('.zoom-nav span').textContent = '0' + (index + 1) + ' / 04'
  }
  files.forEach(
    (file, i) =>
      (file.querySelector('button').onclick = () => {
        show(i)
        dialog.showModal()
      }),
  )
  dialog.querySelector('.zoom-head button').onclick = () => dialog.close()
  dialog.querySelector('.zoom-nav button:first-child').onclick = () => show(index - 1)
  dialog.querySelector('.zoom-nav button:last-child').onclick = () => show(index + 1)
  dialog.onkeydown = (e) => {
    if (e.key === 'ArrowLeft') show(index - 1)
    if (e.key === 'ArrowRight') show(index + 1)
  }
  dialog.onclick = (e) => {
    if (e.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close()
  }
}

export function connectRecords(story, panel) {
  const network = document.querySelector('.record-map')
  const board = network.querySelector('.record-map-canvas')
  const layout = panel.querySelector('.orbit-layout')
  const dial = panel.querySelector('.orrery')
  const planets = [...dial.querySelectorAll('.planet')]
  const sun = dial.querySelector('.sun-core')
  const rings = dial.querySelector('.orbit-rings')
  const hub = board.querySelector('.ai-junction')
  const files = [...board.querySelectorAll('.trace-file')]
  const wires = [...board.querySelectorAll('.wiring g')]
  const meter = [...board.querySelectorAll('.trace-meter i')]
  const summary = board.querySelector('.trace-summary')
  const notes = [
    ['Follow the evidence', 'Select a document to inspect the source.'],
    ['B2 installed', 'The work order lists a replacement module on MX-041.'],
    ['Same serial, new option', 'The option record confirms that B2 replaced A1 on MX-041.'],
    ['Revision C points to R7', 'Bulletin SB-12 links the new option to entry R7 on page 3.'],
    ['R7 is absent on G1', 'The signed form has no R7 entry. An engineer must check RD-41.'],
  ]
  let previous = -1,
    still,
    geometry,
    selected = -1
  function reflect(status) {
    notes[4][1] =
      status === 'reviewed'
        ? 'J. Park linked the R7 result from the separate reading RD-41.'
        : status === 'open'
          ? 'M. Rao must confirm the separate reading RD-41. The case stays open.'
          : 'The signed form has no R7 entry. An engineer must check RD-41.'
    if (selected === 4) summary.querySelector('p').textContent = notes[4][1]
  }
  reflect(load(41).status)
  story.addEventListener('ticketchange', (e) => reflect(e.detail))
  inspector(files)

  // Measure only at the cut or on resize. The fixed parents never move,
  // even while their children are in mid-flip or the page reverses.
  function measure() {
    const origin = center(dial)
    const locus = center(hub)
    const rect = board.getBoundingClientRect()
    const endpoint = [locus.x - rect.left, locus.y - rect.top]
    const stacked = rect.width / rect.height < 1.09
    const offsets = files.map((file, i) => {
      const node = planets[[0, 1, 3, 2][i]]
      const pos = center(file)
      const dx = pos.x - origin.x - node.offsetLeft + dial.offsetWidth / 2
      const dy = pos.y - origin.y - node.offsetTop + dial.offsetHeight / 2
      const right = i % 2 === 1,
        side = right ? 1 : -1
      const row = i < 2 ? -1 : 1
      const edgeX = pos.x - rect.left - side * file.offsetWidth * (stacked ? 0.34 : 0.5)
      const edgeY = pos.y - rect.top - (stacked ? row * file.offsetHeight * 0.5 : 0)
      const [x, y] = endpoint
      const portX = x + side * hub.offsetWidth * 0.4
      const portY = y + row * hub.offsetWidth * 0.32
      const d = stacked
        ? `M${edgeX} ${edgeY} C${edgeX} ${portY} ${edgeX} ${portY} ${portX} ${portY}`
        : `M${edgeX} ${edgeY} C${edgeX - side * rect.width * 0.06} ${edgeY} ${edgeX} ${portY} ${portX} ${portY}`
      const wire = wires[i]
      for (const path of wire.querySelectorAll('path')) path.setAttribute('d', d)
      const pin = wire.querySelector('circle')
      pin.setAttribute('cx', edgeX)
      pin.setAttribute('cy', edgeY)
      return { dx, dy, node, side }
    })
    return {
      width: rect.width,
      height: rect.height,
      offsets,
      dx: locus.x - origin.x,
      dy: locus.y - origin.y,
      ratio: hub.offsetWidth / sun.offsetWidth,
    }
  }

  return function paint(p, reduced, resize = false, departing = false) {
    if (still !== reduced) {
      still = reduced
      if (still) panel.after(network)
      else panel.append(network)
      previous = -1
    }
    if (still) p = 1
    const inactive = p < 0.37 || departing
    if (network.inert !== inactive) network.inert = inactive
    if (previous === p && !resize) return
    const active = p > 0 && !still
    if (p > 0 && (previous <= 0 || resize)) geometry = measure()
    network.style.visibility = p > 0 ? 'visible' : 'hidden'
    layout.inert = active && p > 0.055
    const travel = active ? ease(0, 0.31, p) : 0
    const opacity = active ? 1 - ease(0.012, 0.133, p) : 1
    panel.style.setProperty('--orbit-copy', opacity)
    panel.style.setProperty('--dawn', active ? ease(0.14, 0.38, p) : 0)
    panel.classList.toggle('departing', active)
    if (!active) {
      sun.style.translate = rings.style.translate = ''
      sun.style.scale = sun.style.opacity = rings.style.opacity = ''
      for (const node of planets) node.style.transform = node.style.opacity = ''
    } else {
      const { dx, dy, ratio } = geometry
      sun.style.translate = rings.style.translate = dx * travel + 'px ' + dy * travel + 'px'
      sun.style.scale = 1 + (ratio - 1) * travel
      sun.style.opacity = 1 - ease(0.216, 0.3, p)
      rings.style.opacity = 1 - ease(0.025, 0.266, p)
    }
    previous = p
    if (!p) return
    network.style.setProperty('--arrival', ease(0.213, 0.315, p))
    network.style.setProperty('--reveal', ease(0.265, 0.378, p))
    network.style.setProperty('--awaken', ease(0.33, 0.96, p))
    let count = 0
    files.forEach((file, i) => {
      const { dx, dy, side, node } = geometry.offsets[i]
      const flight = ease(0.014 + i * 0.019, 0.299 + i * 0.019, p)
      const arc = Math.sin(flight * Math.PI)
      const x = dx * flight + side * arc * geometry.width * 0.038
      const y = dy * flight + (i < 2 ? -1 : 1) * arc * geometry.height * 0.063
      const flip = ease(0.24, 0.72, flight)
      if (active) {
        node.style.transform =
          move(x, y) +
          ` perspective(800px) rotateY(${side * 90 * Math.min(1, flip * 2)}deg) scale(${1 + arc * 0.32})`
        node.style.opacity = 1 - ease(0.37, 0.52, flip)
      }
      const face = file.querySelector('.sheet-face')
      face.style.opacity = ease(0.44, 0.6, flip)
      face.style.transform =
        move(x - dx, y - dy) +
        ` perspective(950px) rotateY(${-side * 90 * Math.min(1, (1 - flip) * 2)}deg) rotateZ(${side * arc * 12}deg) scale(${0.45 + 0.55 * flight})`
      const stage = (p - 0.35 - i * 0.145) / 0.145
      const scan = ease(0.02, 0.68, stage)
      const match = ease(0.38, 0.65, stage)
      const draw = ease(0.43, 0.99, stage)
      if (stage > 0.48) count++
      file.style.setProperty('--settle', ease(0.85, 1, flight))
      file.style.setProperty('--scan-pos', 3 + scan * 94 + '%')
      file.style.setProperty('--laser', ease(0, 0.12, scan) * (1 - ease(0.84, 1, scan)))
      file.style.setProperty('--match', match)
      file.style.setProperty('--focus-light', Math.sin(Math.PI * ease(0, 1, stage)))
      wires[i].style.setProperty('--traced', draw)
      wires[i].style.setProperty('--glint', Math.sin(draw * Math.PI))
      meter[i].style.transform = 'scaleX(' + draw + ')'
    })
    if (selected !== count) {
      selected = count
      summary.querySelector('h3').textContent = notes[count][0]
      summary.querySelector('p').textContent = notes[count][1]
      summary.dataset.step = count
    }
  }
}
