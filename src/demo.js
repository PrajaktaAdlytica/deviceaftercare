import { labels, sources, demoLabel, load, decide, log, save } from './records.js'
const desk = document.querySelector('#desk')
const names = { pending: 'Needs review', reviewed: 'Reviewed', open: 'Unresolved' }
let cases = { 41: load(41), 52: load(52) },
  id = 41,
  src = 3,
  inspected = false
const esc = (v) => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
function route() {
  const h = location.hash.slice(1)
  id = h === 'case-052' ? 52 : 41
  src = { configuration: 1, reading: 4, return: 5 }[h] ?? 3
  inspected = src === 4
  render()
}
function render(focus) {
  const v = cases[id],
    rows = sources(id),
    s = rows[src],
    ready = id === 41 && v.status === 'reviewed',
    open = v.status === 'open'
  const history = v.history.map((h) => '<li>' + esc(h) + '</li>').join('')
  desk.innerHTML = `<div class="deskgrid"><aside><span class="tag">Review queue</span>${[41, 52].map((n) => `<a id="case-0${n}" class="case" href="#case-0${n}" ${n === id ? 'aria-current="true"' : ''}><b>MX-0${n}</b><small>${names[cases[n].status]}</small></a>`).join('')}<button class="textlink" data-do="reset">Reset both cases</button></aside>
 <article><div class="row"><h3>Test ticket 0${id}</h3><span class="badge">${names[v.status]}</span></div>
 <p class="small">Monitor MX-0${id}　/　Owner · ${open ? 'M. Rao' : 'J. Park'}</p>
 <div class="finding"><span class="tag">AI suggestion · Simulated</span><h3>Check R7 against revision C</h3><p>The replacement is B2. The signed form has no version-specific entry.</p><button data-source="2" class="textlink">SB-12 · p. 3 ↗</button></div>
 <div class="sourcebar">${[...labels, 'History'].map((l, n) => `<button data-source="${n}" aria-pressed="${n === src}">${l}</button>`).join('')}</div>
 <div class="${ready ? 'good' : 'warn'}" role="status">${ready ? 'Reviewed · RD-41 linked to R7. No release decision.' : open ? 'Kept open · ' + (id === 52 ? 'Serial mismatch' : 'Source confirmation requested') + ' · M. Rao' : !inspected ? 'Inspect the reading before marking this evidence reviewed.' : id === 41 ? 'RD-41 contains an R7 entry for MX-041. Check the source before you decide.' : 'Serial mismatch. MX-025 cannot support this case. Only an unresolved decision is available.'}</div>
 <div class="actions">${v.status === 'pending' ? `${!inspected ? '<button class="btn" data-source="4">Inspect reading →</button>' : ''}<button class="btn" data-do="review" ${!inspected || id === 52 ? 'disabled' : ''}>Mark reviewed</button><button class="btn minor" data-do="open">Keep unresolved</button>` : `<button class="btn minor" data-do="again">Reopen review</button>`}</div></article>
 <section class="sourceview"><span class="tag">${s ? 'Source panel' : 'Decision history'}</span>${s ? `<h3>${s[0]}</h3><p class="small">${s[1]}</p><p class="excerpt">${s[2]}</p><button class="textlink" data-source="5">View decision history →</button>` : `<ol>${history}</ol><button class="textlink" data-source="4">Inspect reading ↗</button>`}<div class="export"><p>${ready ? (v.exported ? 'Export generated' : 'Ready for export') : 'Reviewed export unavailable'}</p><button class="btn" data-do="export" ${ready ? '' : 'disabled'}>Export record ↓</button></div></section></div>`
  if (focus) desk.querySelector(focus)?.focus({ preventScroll: true })
}
desk.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!b) return
  if (b.hasAttribute('data-source')) {
    src = Number(b.dataset.source)
    if (src === 4) inspected = true
    log('source_open')
    render('.sourcebar [aria-pressed=true]')
    if (innerWidth < 901) desk.querySelector('.sourceview').scrollIntoView({ block: 'nearest' })
    return
  }
  const v = cases[id],
    a = b.dataset.do
  if (a === 'reset') {
    for (const n of [41, 52]) {
      try {
        localStorage.removeItem('da.case.' + n)
      } catch {}
      cases[n] = load(n)
    }
    src = 3
    inspected = false
  }
  if ((a === 'review' && inspected && id === 41) || a === 'open') {
    decide(id, v, a === 'review' ? 'reviewed' : 'open')
    src = 5
  }
  if (a === 'again') {
    v.status = 'pending'
    v.exported = false
    v.history.push(new Date().toLocaleString() + ' · J. Park · Reopened')
    save(id, v)
    src = 3
    inspected = false
  }
  if (a === 'export' && v.status === 'reviewed' && id === 41) {
    v.exported = true
    v.history.push(new Date().toLocaleString() + ' · Reviewed export generated')
    save(id, v)
    let body = [
      demoLabel,
      'DeviceAftercare / Return Record / MX-041',
      'Reviewer J. Park · Reviewed evidence only. No clearance for use.',
      'R7 linked to RD-41',
      '',
      ...sources(id).map((s) => s.join(' | ')),
      '',
      ...v.history,
      demoLabel,
    ].join('\n')
    let link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' }))
    link.download = 'DEMO-SIMULATED-DATA-MX-041.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    log('demo_export_generated')
    src = 5
  }
  render('.sourcebar [aria-pressed=true]')
})
addEventListener('hashchange', route)
route()
log('demo_open')
