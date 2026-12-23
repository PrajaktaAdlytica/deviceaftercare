import { load } from './records.js'
const ease = (a, b, v) => {
  const x = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return x * x * (3 - 2 * x)
}
export function solarTracker(story, hero, daylight) {
  const panel = document.querySelector('.helios')
  const scene = hero.querySelector('.wrap')
  const folio = scene.querySelector('.folio')
  const shot = scene.querySelector('.ai-shot')
  const nodes = [...panel.querySelectorAll('.planet')]
  const entries = [...panel.querySelectorAll('.orbit-entry')]
  const dial = panel.querySelector('.orbit-time input')
  const time = panel.querySelector('output')
  const info = panel.querySelector('.orbit-info')
  const needle = panel.querySelector('.bearing')
  const hint = panel.querySelector('.orbit-nav span')
  const core = panel.querySelector('.sun-core')
  let current = 0,
    angle = -45,
    locked = false,
    previous = -1,
    still
  let dx = 0,
    dy = 0,
    fixedLight = false

  function reflect(status) {
    const signed = status === 'reviewed',
      open = status === 'open'
    const facts = [
      'OR-41 + WO-041 · A1 replaced by B2',
      signed ? 'R7 · RD-41 linked by J. Park' : 'R7 · Absent on G1, recorded in RD-41',
      open
        ? 'Open · M. Rao to confirm the source'
        : signed
          ? 'Reviewed · No open exception'
          : 'R7 · Awaiting a reviewer’s decision',
      signed
        ? 'Reviewed · RD-41 attached · Export available'
        : open
          ? 'Unresolved · Export on hold'
          : 'Export awaits a recorded review',
    ]
    entries.forEach((el, i) => (el.querySelector('strong').textContent = facts[i]))
    const queue = entries[2].querySelector('.orbit-links a:last-child')
    queue.href = open ? '/demo/#reading' : '/demo/#case-052'
    queue.textContent = open ? 'View assignment →' : 'Inspect case 052 →'
    entries[3].querySelector('.orbit-links a:last-child').textContent = signed
      ? 'Review and export →'
      : 'View record →'
  }
  reflect(load(41).status)
  story.addEventListener('ticketchange', (e) => reflect(e.detail))

  function select(index, manual = false) {
    if (manual) locked = true
    index = (index + 4) % 4
    const label = locked || still ? 'Select a product' : 'Select a product or scroll'
    if (hint.textContent !== label) hint.textContent = label
    if (index === current) return
    angle += (((index - current + 5) % 4) - 1) * 90
    current = index
    nodes.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index))
      entries[i].hidden = i !== index
    })
    panel.querySelector('.orbit-index').textContent = '0' + (index + 1) + ' / 04'
    needle.style.transform = 'rotate(' + angle + 'deg)'
  }
  nodes.forEach((button, i) => {
    button.onclick = () => select(i, true)
    button.onkeydown = (e) => {
      const next = {
        ArrowRight: i + 1,
        ArrowLeft: i - 1,
        ArrowDown: i + 1,
        ArrowUp: i - 1,
        Home: 0,
        End: 3,
      }[e.key]
      if (next == null) return
      e.preventDefault()
      select(next, true)
      nodes[current].focus({ preventScroll: true })
    }
  })
  panel.querySelectorAll('.orbit-nav button').forEach((button, i) => {
    button.onclick = () => select(current + (i ? 1 : -1), true)
  })
  function light(hour) {
    const t = (hour - 6) / 12
    const rounded = Math.round(hour * 2) / 2
    dial.value = rounded
    dial.style.setProperty('--clock-percent', t * 100 + '%')
    const display = String(Math.floor(rounded)).padStart(2, '0') + (rounded % 1 ? ':30' : ':00')
    if (time.textContent !== display) {
      time.textContent = display
      dial.setAttribute('aria-valuetext', display)
    }
    panel.style.setProperty('--azimuth', t * 180 + 'deg')
    panel.style.setProperty('--sunlight', Math.sin(t * Math.PI))
    panel.style.setProperty('--east', 15 + 70 * t + '%')
  }
  dial.oninput = () => {
    daylight.value = dial.value
    daylight.dispatchEvent(new Event('input'))
  }
  daylight.addEventListener('input', () => {
    fixedLight = true
    light(+daylight.value)
  })
  light(+daylight.value)
  // On reduced motion the instrument occupies a separate, unpinned section.
  function place(reduced) {
    if (still === reduced) return
    still = reduced
    if (still) story.after(panel)
    else hero.append(panel)
    previous = -1
    locked = false
  }
  function align() {
    // offsetLeft and offsetTop ignore the paper's live 3D transform.
    function center(el) {
      let x = el.offsetWidth / 2,
        y = el.offsetHeight / 2
      for (; el && el !== hero; el = el.offsetParent) {
        x += el.offsetLeft
        y += el.offsetTop
      }
      return [x, y]
    }
    const [x, y] = center(core),
      [left, top] = center(folio)
    // The folio is absolutely positioned at its center and translated -50%.
    dx = x - left + folio.offsetWidth / 2
    dy = y - top + folio.offsetHeight / 2
  }
  function paint(p, reduced, resize = false) {
    place(reduced)
    if (still) p = 1
    if (previous === p && !resize) return
    if (!still && p > 0 && p < 0.34 && (previous <= 0 || previous >= 0.34 || resize)) align()
    const fold = still ? 0 : ease(0.024, 0.265, p)
    const visible = p > 0
    if (!visible || still) locked = false
    panel.style.visibility = visible ? 'visible' : 'hidden'
    panel.inert = p < 0.37
    scene.inert = !still && p > 0.055
    const style = panel.style
    style.setProperty('--dusk', ease(0.045, 0.19, p))
    style.setProperty('--rise', ease(0.153, 0.303, p))
    style.setProperty('--draw', ease(0.17, 0.432, p))
    style.setProperty('--bloom', Math.sin(Math.PI * ease(0.14, 0.312, p)))
    style.setProperty('--slide', ease(0.205, 1, p))
    info.style.setProperty('--appear', ease(0.253, 0.405, p))
    // Daylight is illustrative and independent of the service timestamps.
    // Once the visitor chooses an hour on either slider, respect it.
    if (!fixedLight && !still && visible) light(6 + 12 * ease(0.205, 1, p))
    else if (still || !visible) light(+daylight.value)
    nodes.forEach((node, i) =>
      node.style.setProperty('--appear', ease(0.23 + i * 0.032, 0.348 + i * 0.032, p)),
    )
    if (!locked) select(still ? current : p < 0.535 ? 0 : p < 0.706 ? 1 : p < 0.877 ? 2 : 3)
    shot.classList.toggle('orbit-fold', fold > 0)
    shot.style.setProperty('--sink', fold)
    shot.style.setProperty('--close', still ? 0 : ease(0.015, 0.146, p))
    shot.style.setProperty('--fold-x', dx * fold + 'px')
    shot.style.setProperty('--fold-y', dy * fold + 'px')
    shot.style.setProperty('--turn', -32 * Math.sin(fold * Math.PI) + 'deg')
    shot.style.setProperty('--vanish', ease(0.55, 0.98, fold))
    previous = p
  }
  return paint
}
