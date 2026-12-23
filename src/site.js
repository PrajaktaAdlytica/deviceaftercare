import { signalOpening } from './signal.js'
import './account.js'
import { chapters } from './chapters.js'
import { documentLens } from './lens.js'
import { connectRecords } from './connections.js'
import { solarTracker } from './orbit.js'
import { inspection, hardwareRate, sourceStop } from './inspection.js'
import { assembly, projection, materials } from './assembly.js'
import { initTicket } from './ticket.js'
import { log } from './records.js'
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  on = (s, fn) => $(s)?.addEventListener('click', fn)
const menu = $('#menu'),
  nav = $('nav'),
  native = matchMedia('(prefers-reduced-motion:reduce)')
let reduced = native.matches
try {
  reduced = reduced || localStorage.getItem('da.reduce') === 'true'
} catch {}
function motion() {
  document.documentElement.classList.toggle('still', reduced)
  $('#motion').textContent = reduced ? 'Motion reduced ✓' : 'Reduce motion'
  $('#motion').setAttribute('aria-pressed', reduced)
}
motion()
on('#motion', () => {
  reduced = !reduced
  motion()
  try {
    localStorage.setItem('da.reduce', String(reduced))
  } catch {}
  queue()
})
native.onchange = () => {
  reduced = native.matches
  motion()
  queue()
}
function closeMenu() {
  nav.classList.remove('expanded')
  menu.setAttribute('aria-expanded', 'false')
  menu.textContent = 'Menu　☰'
  all('.dropdown').forEach((d) => (d.open = false))
}
on('#menu', () => {
  if (nav.classList.contains('expanded')) return closeMenu()
  nav.classList.add('expanded')
  menu.setAttribute('aria-expanded', 'true')
  menu.textContent = 'Close　×'
})
document.addEventListener('click', (e) => {
  if (!e.target.closest('header')) closeMenu()
  else if (e.target.closest('header a')) requestAnimationFrame(closeMenu)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (nav.classList.contains('expanded')) menu.focus()
    else $('.dropdown[open] summary')?.focus()
    closeMenu()
  }
})
all('.dropdown').forEach((d) => {
  d.addEventListener('toggle', () => {
    if (d.open)
      all('.dropdown').forEach((a) => {
        if (a !== d) a.open = false
      })
  })
  d.querySelector('summary').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      d.open = true
      d.querySelector('a').focus()
    }
  })
})
// Close only once the next focus target is known. Some touch browsers
// send focusout with a null relatedTarget before delivering a link click.
document.addEventListener('focusin', (e) => {
  if (!e.target.closest('header')) closeMenu()
  else for (const d of all('.dropdown[open]')) if (!d.contains(e.target)) d.open = false
})
window.addEventListener('pageshow', closeMenu)
// Chapter navigation and on-demand rendering.
const story = $('#story'),
  view = $('#viewer'),
  track = $('.solar input'),
  spin = $('.spin input')
let render,
  manual = null,
  raf = 0,
  cur = -1
const labels = [
  [
    'Configuration',
    'Same serial, new part.',
    'The work order confirms B2 replaced A1 on monitor MX-041. The serial number stayed the same.',
  ],
  [
    'Revision C',
    'Which checklist applies?',
    'Bulletin SB-12, page 3, links B2 to revision C. The engineer checks the guidance against the date of service.',
  ],
  [
    'Entry R7',
    'Where is the result?',
    'The signed generic checklist has no R7 entry. Inspect the separate reading to see if it belongs to this monitor.',
  ],
]
function select(i) {
  if (cur === i) return
  cur = i
  all('[data-proof]').forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.proof) === i))
  $('.detail').textContent = labels[i][2]
  $('#moduleLabel').textContent = '0' + (i + 1) + '  /  ' + labels[i][0]
  $('#pointerText').textContent = labels[i][1]
}
const machine = $('.machine'),
  hero = $('#story .hero'),
  inspectAssembly = story && inspection(story, machine)
const opening = story && signalOpening(() => reduced, () => {
  lastPose = null
  queue()
})
const solarScene = story && solarTracker(story, hero, track)
const linkRun = $('.link-run'),
  lensRun = $('.lens-run')
const connectScene = story && connectRecords(story, $('.helios'))
const caseRun = $('.case-run'),
  orbitRun = $('.orbit-run')
let lensScene
let timeline, playhead, lastTime, fallback, lastPose, layout, target, focusTarget
function layoutStory() {
  // If the contents are taller than the phone, let the headline scroll out
  // just enough to keep the entire hardware and its controls on screen.
  const header = $('.mast').offsetHeight
  hero.style.setProperty('--mast-height', header + 'px')
  const controlsEnd = $('.controls').getBoundingClientRect().bottom - hero.getBoundingClientRect().top
  const overflow = Math.max(0, Math.ceil(controlsEnd) + header - innerHeight)
  const rect = machine.getBoundingClientRect()
  const mobile = innerWidth <= 900
  const copy = $('.dmain > div')
  const copyBottom = copy.offsetTop + copy.offsetHeight - machine.offsetTop
  const shift = Math.min(overflow, Math.max(0, rect.height - 200))
  hero.style.setProperty('--pin-top', header - shift + 'px')
  hero.style.setProperty('--solar-top', shift + 'px')
  document.querySelector('.helios').style.setProperty('--solar-height', innerHeight - header + 'px')
  story.style.setProperty('--scene-height', hero.offsetHeight + 'px')
  const extra = Math.max(0, hero.offsetHeight - shift - (innerHeight - header))
  story.style.setProperty('--solar-extra', extra + 'px')
  hero.style.setProperty(
    '--jump-top',
    innerHeight - header + shift - hero.querySelector('.wrap').offsetTop + 'px',
  )
  const viewTop = Math.max(0, shift - (rect.top - hero.getBoundingClientRect().top))
  layout = {
    mobile,
    copyBottom,
    w: rect.width,
    h: rect.height,
    viewTop,
    viewHeight: rect.height - viewTop,
    reviewHeight: Math.min(innerHeight - header, hero.querySelector('.wrap').offsetHeight - viewTop),
  }
  lastPose = null
  queue()
}
function useProjection() {
  render = null
  story.classList.remove('hardware')
  spin.disabled = true
  lastPose = null
  queue()
}
async function start3d() {
  const img = machine.querySelector('img')
  await img.decode()
  const assets = materials(img)
  continueStory.camera(assets)
  const draw = projection($('.projection'), assets)
  // Avoid a momentary fallback during startup on WebGL-capable browsers.
  const pending = setTimeout(() => {
    fallback = draw
    queue()
  }, 300)
  try {
    const { studio } = await import('./monitor.js')
    if (!view.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' }))
      return useProjection()
    render = studio(view, assets)
    spin.disabled = false
    lastPose = null
    queue()
  } catch (error) {
    console.warn('Using the canvas projection.', error)
    useProjection()
  } finally {
    clearTimeout(pending)
    fallback = draw
    queue()
  }
}
function updateStory(now) {
  const bounds = story.getBoundingClientRect()
  const distance = caseRun.offsetHeight
  const duration = distance ? orbitRun.offsetHeight / distance : 0
  const links = distance ? linkRun.offsetHeight / distance : 0
  const optics = distance ? lensRun.offsetHeight / distance : 0
  const origin = scrollY + bounds.top - $('.mast').offsetHeight
  const compact = innerWidth <= 900 || innerHeight <= 720 || reduced
  const progress = distance > 1 && !reduced ? (scrollY - origin) / distance : (manual ?? 0)
  target = Math.min(1 + duration + links + optics, Math.max(0, progress))
  if (!reduced && (bounds.bottom < 0 || bounds.top > innerHeight) && hero.contains($('.helios'))) {
    timeline = target
    return
  }
  const dt = Math.min(70, now - (lastTime ?? now))
  lastTime = now
  if (reduced || timeline == null || Math.abs(target - timeline) < 0.00035) timeline = target
  else {
    // Time-based damping takes the steps out of wheel movement. The target
    // always comes from scroll position, even when direction flips mid-shot.
    timeline += (target - timeline) * (1 - Math.exp(-dt / 68))
    queue()
  }
  playhead = Math.min(1, timeline)
  const phase = duration ? Math.min(1, Math.max(0, (timeline - 1) / duration)) : 0
  const trace = links ? Math.min(1, Math.max(0, (timeline - 1 - duration) / links)) : 0
  const lens = optics ? Math.min(1, Math.max(0, (timeline - 1 - duration - links) / optics)) : 0
  const p = Math.min(1, (playhead * hardwareRate) / 0.48)
  const tag = [playhead, track.value, spin.value, compact, Boolean(render), Boolean(fallback)].join('/')
  if (tag === lastPose) {
    solarScene(phase, reduced)
    connectScene(trace, reduced, false, lens > 0.033)
    lensScene(lens, reduced)
    landFocus()
    return
  }
  const resize = lastPose === null
  lastPose = tag
  select(p < 0.42 ? 0 : p < 0.78 ? 1 : 2)
  const pose = assembly(p, +track.value, render ? (+spin.value * Math.PI) / 180 : 0, layout)
  inspectAssembly(pose, layout, playhead, Boolean(render))
  if (render) {
    if (playhead < 0.545) render(pose, p)
    story.classList.add('hardware')
  } else if (fallback && playhead < 0.545) fallback(pose, p)
  if (render || fallback) {
    story.classList.add('live')
    opening.capture(render ? view : $('.projection'),pose)
  }
  const opened = target * hardwareRate > 0.24
  const button = $('#inspect')
  if (button.getAttribute('aria-pressed') !== String(opened)) {
    button.setAttribute('aria-pressed', opened)
    button.textContent = opened ? 'Reassemble' : 'Explode view'
  }
  const fade = Math.max(0, Math.min(1, (p - 0.035) / 0.124))
  const copy = $('.dmain > div')
  copy.style.opacity = 1 - fade
  copy.style.transform = 'translate3d(0,' + -36 * fade + 'px,0)'
  copy.querySelector('.actions').inert = fade >= 0.92
  copy.style.pointerEvents = fade >= 0.92 ? 'none' : ''
  const { x, zoom, open } = pose
  story.style.setProperty('--sunX', (track.value - 12) * 3 + '%')
  // The calibration marks stay registered with the camera during disassembly.
  const field = hero.querySelector('.signal-field')
  field.style.setProperty('--field-x', x + 'px')
  field.style.setProperty('--field-y', pose.y + 'px')
  field.style.setProperty('--field-open', p)
  story.style.setProperty('--shift', (reduced ? 0 : p * 72) + 'px')
  machine.style.setProperty('--shadow-width', Math.min(layout.w, zoom * (1030 + 1900 * open)) + 'px')
  machine.style.setProperty('--shadow-left', x + 'px')
  machine.style.setProperty('--shadow-top', Math.min(layout.h - 14, pose.bottom + 11) + 'px')
  machine.style.setProperty('--caption', Math.max(0, Math.min(1, (p - 0.21) / 0.12)))
  machine.style.setProperty('--caption-top', layout.viewTop + 20 + 'px')
  machine.style.setProperty('--open', playhead)
  $('.to-orbit').inert = playhead < 0.97
  solarScene(phase, reduced, resize)
  connectScene(trace, reduced, resize, lens > 0.033)
  lensScene(lens, reduced, resize)
  landFocus()
}
function landFocus() {
  if (focusTarget && Math.abs(timeline - focusTarget.progress) < 0.001) {
    $(focusTarget.destination).focus({ preventScroll: true })
    focusTarget = null
  }
}
function update(now = performance.now()) {
  raf = 0
  $('.mast').style.setProperty(
    '--scroll',
    String(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)),
  )
  if (story) updateStory(now)
  if (continueStory) continueStory(reduced, now)
  for (const el of parallax) {
    let b = el.getBoundingClientRect()
    if (b.bottom < 0 || b.top > innerHeight) continue
    let t = reduced ? 0 : (innerHeight - b.top) / (innerHeight + b.height)
    el.style.setProperty('--offset', -160 * t + 'px')
    el.style.setProperty('--travel', t.toFixed(3))
  }
}
const continueStory = (story || $('.chapter')) && chapters(story, queue)
const parallax = all('.F,.E,.closing,.ticketSection,.lead').filter((el) => !el.closest('.chapter'))
function queue() {
  if (!raf) raf = requestAnimationFrame(update)
}
addEventListener('scroll', queue, { passive: true })
addEventListener('resize', queue)
if (story) {
  new ResizeObserver(layoutStory).observe(hero)
  new ResizeObserver(layoutStory).observe(machine)
  document.fonts.ready.then(layoutStory)
  addEventListener('resize', layoutStory)
  layoutStory()
  function scrub(p) {
    focusTarget = null
    if (reduced) {
      manual = p
      queue()
      return
    }
    const top = scrollY + story.getBoundingClientRect().top - $('.mast').offsetHeight
    scrollTo({ top: top + p * caseRun.offsetHeight, behavior: 'smooth' })
  }
  all('[data-proof]').forEach((b, i) => (b.onclick = () => scrub([0.1, 0.307, 0.5][i] / hardwareRate)))
  $('#inspect').onclick = () => scrub(target * hardwareRate > 0.24 ? 0 : 0.5 / hardwareRate)
  // Allow the same source inspection without scroll-driven motion.
  function jumpToFrame(progress, destination) {
    scrub(progress)
    if (!reduced) {
      focusTarget = { progress, destination }
      return
    }
    requestAnimationFrame(() => {
      const top =
        scrollY + machine.getBoundingClientRect().top + layout.viewTop - $('.mast').offsetHeight
      scrollTo({ top, behavior: 'instant' })
      $(destination).focus({ preventScroll: true })
    })
  }
  for (const event of ['wheel', 'touchstart', 'pointerdown'])
    addEventListener(
      event,
      () => {
        focusTarget = null
      },
      { passive: true },
    )
  lensScene = documentLens(story, $('.helios'), (stop) => {
    jumpToFrame(
      1 +
        (orbitRun.offsetHeight + linkRun.offsetHeight + stop * lensRun.offsetHeight) /
          caseRun.offsetHeight,
      '.lens-steps button[aria-pressed=true]',
    )
  })
  $('.review-jump').onclick = () => jumpToFrame(sourceStop(0), '.ai-rows button')
  $('.device-jump').onclick = () => jumpToFrame(0.5 / hardwareRate, '#inspect')
  all('.ai-rows button').forEach((row, i) => (row.onclick = () => scrub(sourceStop(i))))
  $('.to-ticket').onclick = () => jumpToFrame(1, '#ticket .btn')
  $('.from-ticket').onclick = () => jumpToFrame(sourceStop(3), '.ai-rows button:last-child')
  $('.to-orbit').onclick = () => {
    if (reduced) {
      $('.helios').scrollIntoView({ block: 'center', behavior: 'instant' })
      $('.planet[aria-pressed=true]').focus({ preventScroll: true })
    } else
      jumpToFrame(
        1 + (0.46 * orbitRun.offsetHeight) / caseRun.offsetHeight,
        '.planet[aria-pressed=true]',
      )
  }
  $('.trace-jump').onclick = () => {
    if (reduced) {
      $('.record-map').scrollIntoView({ block: 'center', behavior: 'instant' })
      $('.trace-open').focus({ preventScroll: true })
    } else
      jumpToFrame(
        1 + (orbitRun.offsetHeight + 0.96 * linkRun.offsetHeight) / caseRun.offsetHeight,
        '.trace-open',
      )
  }
  function openChapter() {
    if (['#solution', '#ai'].includes(location.hash)) {
      if (reduced)
        $(location.hash === '#ai' ? '.lens-story' : '.record-map').scrollIntoView({
          block: 'center',
          behavior: 'instant',
        })
      else
        scrollTo({
          top:
            caseRun.offsetHeight +
            orbitRun.offsetHeight +
            linkRun.offsetHeight +
            (location.hash === '#ai' ? 0.36 : 0) * lensRun.offsetHeight,
          behavior: 'instant',
        })
    }
    if (location.hash === '#solar-tracker') {
      if (reduced) $('.helios').scrollIntoView({ block: 'center', behavior: 'instant' })
      else scrollTo({ top: caseRun.offsetHeight + 0.91 * orbitRun.offsetHeight, behavior: 'instant' })
    }
    if (location.hash === '#test-ticket') {
      if (reduced) jumpToFrame(1, '#ticket .btn')
      else scrollTo({ top: caseRun.offsetHeight, behavior: 'instant' })
    }
  }
  addEventListener('hashchange', openChapter)
  // Resolve deep links once the browser has placed the initial fragment
  // and the sticky scene has its final dimensions.
  if (['#solution', '#ai'].includes(location.hash)) {
    const place = () => document.fonts.ready.then(() => requestAnimationFrame(openChapter))
    if (document.readyState === 'complete') place()
    else addEventListener('load', place, { once: true })
  } else if (location.hash) document.fonts.ready.then(openChapter)
  spin.oninput = queue
  track.oninput = () => {
    let h = +track.value
    $('.solar').title = 'Simulated studio daylight · ' + (h < 12 ? 'East' : h === 12 ? 'Noon' : 'West')
    $('.solar output').textContent = String(Math.floor(h)).padStart(2, '0') + (h % 1 ? ':30' : ':00')
    const t = (h - 6) / 12
    $('#sun').setAttribute('cx', 2 + 96 * t)
    $('#sun').setAttribute('cy', 32 - 112 * t * (1 - t))
    queue()
  }
  view.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    useProjection()
  })
  view.addEventListener('webglcontextrestored', start3d)
  start3d().catch(() => { story.classList.add('posteronly'); opening.stop() })
}
queue()
const observer = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return
      e.target.classList.add('seen')
      observer.unobserve(e.target)
      if (e.target.matches('.stats') && !reduced && !story)
        for (const n of e.target.querySelectorAll('b')) {
          const a = performance.now(),
            end = +n.textContent
          function tick(t) {
            let p = Math.min(1, (t - a) / 900)
            n.textContent = Math.round(end * (1 - (1 - p) ** 3))
            if (p < 1) requestAnimationFrame(tick)
          }
          requestAnimationFrame(tick)
        }
    }),
  { rootMargin: '0px 0px -4% 0px' },
)
all(
  '.block h2,.steps details,.productrow,.stats,.record:not(.ai-shot .record),.reviews article,.analytics,.F,.E,.closing,.capture,.policy,.paneltop',
).forEach((e) => {
  e.classList.add('reveal')
  observer.observe(e)
})
function dashboard(i) {
  const data = [
    [50, 30, 19, [7, 11, 8, 14, 10]],
    [20, 12, 8, [4, 3, 2, 6, 5]],
    [18, 10, 6, [2, 6, 3, 4, 3]],
    [12, 8, 5, [1, 2, 3, 4, 2]],
  ]
  let [n, m, c, series] = data[i]
  all('[data-site]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.site === i))
  $('.donut').style.setProperty('--pct', (m / n) * 360 + 'deg')
  $('.pie').style.setProperty('--pct', (c / n) * 360 + 'deg')
  $('.donut b').textContent = n
  $('#mix').textContent = m + ' monitors · ' + (n - m) + ' pumps'
  $('#changes').textContent = c + ' changed · ' + (n - c) + ' unchanged'
  $('#barset').innerHTML = series
    .map(
      (v, j) =>
        `<span aria-label="Week ${j + 1}, ${v} orders" style="--val:${(v / 14) * 83}%;--delay:${j * 0.07}s">${v}</span>`,
    )
    .join('')
  const counts = series.map((_, j) => series.slice(0, j + 1).reduce((a, b) => a + b, 0))
  const points = counts.map((n, j) => [22 + j * 108, 92 - n * 1.44])
  const d = 'M' + points.map((row) => row.join(' ')).join(' L')
  $('#trendcaption').textContent = counts.join(' → ') + ' orders across five weeks'
  $('.trend svg').innerHTML =
    '<path d="M22 92H454 M22 56H454 M22 20H454" stroke="#d3def4"/><path d="' +
    d +
    ' L454 92H22Z" fill="#3971e21c"/><path d="' +
    d +
    '" fill="none" stroke="#3971e2" stroke-width="3" pathLength="1" class="trendpath"/>' +
    points
      .map(
        ([x, y], j) =>
          '<circle cx="' +
          x +
          '" cy="' +
          y +
          '" fill="#222653" stroke="white" stroke-width="2" r="5"/><text x="' +
          x +
          '" y="' +
          (y - 9) +
          '" text-anchor="middle" font-size="14" fill="#222653">' +
          counts[j] +
          '</text>',
      )
      .join('')
  $('#scope').textContent =
    ['All sites', 'North', 'Central', 'South'][i] + ' · ' + n + ' simulated orders'
  if (story) continueStory.refresh()
  if (!story && !reduced)
    for (let el of all('.donut,.pie'))
      el.animate(
        [
          { opacity: 0.55, transform: 'scale(.93)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: 420 },
      )
}
if ($('#dashboard')) {
  dashboard(0)
  all('[data-site]').forEach((b) => (b.onclick = () => dashboard(+b.dataset.site)))
}
if ($('#ticket')) initTicket($('#ticket'))

const form = $('form[data-kind]')
if (form) {
  let kind = form.dataset.kind,
    key = 'da.requests.' + kind,
    items = []
  try {
    items = JSON.parse(sessionStorage.getItem(key) || '[]')
  } catch {}
  $('.formnote').textContent =
    'Local test only · Use sample details. This tab keeps the request until you clear it or close the tab. Nothing is sent.'
  let submit = $('button[type=submit]')
  submit.textContent = 'Save test request →'
  const records = all('[name=records]')
  function check() {
    if (records.length)
      records[0].setCustomValidity(
        records.some((r) => r.checked) ? '' : 'Choose at least one record type.',
      )
  }
  records.forEach((r) => (r.onchange = check))
  check()
  function list(msg = '') {
    const status = $('.response')
    status.replaceChildren()
    let p = document.createElement('p')
    p.textContent = msg
    status.append(p)
    if (items.length) {
      let wrap = document.createElement('details')
      let sum = document.createElement('summary')
      sum.textContent = 'View local requests (' + items.length + ')'
      wrap.append(sum)
      for (let o of items) {
        let line = document.createElement('p')
        line.textContent = Object.values(o).join(' · ')
        wrap.append(line)
      }
      status.append(wrap)
      let clear = document.createElement('button')
      clear.type = 'button'
      clear.className = 'textlink'
      clear.textContent = 'Clear test requests'
      clear.onclick = () => {
        items = []
        try {
          sessionStorage.removeItem(key)
        } catch {}
        list('Test requests cleared.')
      }
      status.append(clear)
    }
  }
  list()
  form.addEventListener('focusin', () => log(kind + '_start'), { once: true })
  form.onsubmit = (e) => {
    e.preventDefault()
    const fd = new FormData(form)
    let v = Object.fromEntries(fd)
    if (records.length) v.records = fd.getAll('records').join(', ')
    v.permission = 'Follow-up permitted (simulation)'
    items.unshift(v)
    try {
      sessionStorage.setItem(key, JSON.stringify(items))
    } catch {
      items.shift()
      list('Storage unavailable. Nothing was saved.')
      return
    }
    form.reset()
    check()
    log(kind + '_test_saved')
    list('Saved in this tab. Nothing was sent.')
    $('.response').scrollIntoView({ block: 'nearest' })
  }
}
if (location.pathname === '/pilot/') log('pilot_view')

document.addEventListener('click', (e) => {
  const target = e.target.closest('button')
  if (!target) return
  if (target.id === 'reveal') {
    let on = target.getAttribute('aria-pressed') === 'false'
    target.setAttribute('aria-pressed', on)
    target.textContent = on ? 'View form　↩' : 'Find reading　↗'
    $('.file span').textContent = on ? 'MX-041　 /　 Reading RD-41' : 'MX-041　 /　 Signed form G1'
    $('.file b').textContent = on ? 'R7 entry located for review' : 'R7 result missing from this form'
    $('.file').style.borderColor = on ? '#3971E2' : '#EDB441'
  }
  if (target.closest('.map') && target.hasAttribute('data-source')) {
    let i = +target.dataset.source
    document
      .querySelectorAll('[data-source]')
      .forEach((b) => b.setAttribute('aria-pressed', b === target))
    $('.map').dataset.line = i
    let v = [
      [
        'WO-052　 /　 18 May',
        'Monitor MX-052',
        'The repair record lists a module change. The installed option is B2.',
      ],
      [
        'OR-52　 /　 MX-052',
        'B2 confirmed',
        'The option record agrees with the work order. Check the service bulletin next.',
      ],
      [
        'SB-12　 /　 Page 3',
        'Revision C proposed',
        'This bulletin links B2 to entry R7. A reviewer must confirm the match.',
      ],
      [
        'Reading　 /　 MX-025',
        'Serial mismatch',
        'The repair was logged for MX-052. This result belongs to MX-025.',
      ],
    ][i]
    ;['span', 'h3', 'p'].forEach((q, j) => ($('.issue ' + q).textContent = v[j]))
  }
})
