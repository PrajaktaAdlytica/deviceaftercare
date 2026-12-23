import { decide, load, log } from './records.js'

// Leave the paper mounted when a decision changes. Only the ink should
// animate on review, and a stored decision should never replay the impact.
export function initTicket(ticket) {
  const host = ticket.closest('.ai-shot, .ticketSection')
  const sheet = host.querySelector('.reading-sheet')
  const close = sheet.querySelector('.reading-close')
  const title = sheet.querySelector('h3')
  const intro = host.querySelector('.ticket-copy p, .two > div:first-child p')
  const prompt = intro.textContent
  let record = load(41)
  let expanded = false

  function draw() {
    ticket.dispatchEvent(new CustomEvent('ticketchange', { bubbles: true, detail: record.status }))
    const done = record.status !== 'pending'
    const reviewed = record.status === 'reviewed'
    const status = reviewed
      ? 'Reviewed by J. Park · RD-41 linked.'
      : done
        ? 'Unresolved · Assigned to M. Rao.'
        : expanded
          ? 'RD-41 records R7 for MX-041, option B2, revision C.'
          : 'R7 is unproven on the signed form.'
    const buttons = done
      ? '<a class="btn" href="/demo/#return">View record →</a><button class="btn minor" data-act="reset">Reset</button>'
      : expanded
        ? '<button class="btn" data-act="reviewed">Mark reviewed</button><button class="btn minor" data-act="open">Keep unresolved</button>'
        : '<button class="btn" data-act="read" aria-controls="reading-41">Inspect reading RD-41 →</button>'
    const reopen =
      done && !expanded
        ? '<button class="reading-reopen" aria-controls="reading-41" data-act="read">Show RD-41</button>'
        : ''
    host.classList.toggle('reading-out', expanded)
    sheet.inert = !expanded
    sheet.dataset.status = record.status
    intro.textContent = done
      ? status
      : expanded
        ? 'Check the highlighted entry against the serial, option and revision before deciding.'
        : prompt
    ticket.innerHTML = `
      <span class="tag">Demo · Simulated data</span>
      <div class="row"><h3>Test ticket 041</h3><b>MX-041</b></div>
      <div class="row">Installed option<b>B2 · 14 May 2026</b></div>
      <div class="row">Proposed checklist<b>SB-12 · Rev C</b></div>
      <div class="row">Generic form G1<b>Signed · R7 absent</b></div>
      <div class="${reviewed || (expanded && !done) ? 'good' : 'warn'}">${status} ${reopen}</div>
      <div class="actions">${buttons}</div>`
  }

  function fold() {
    expanded = false
    sheet.classList.remove('stamp-impact')
    draw()
    ticket.querySelector('[data-act="read"]').focus({ preventScroll: true })
  }
  sheet.addEventListener('animationend', (e) => {
    if (e.animationName === 'press-ink') sheet.classList.remove('stamp-impact')
  })
  close.onclick = fold
  host.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && expanded && !ticket.inert) {
      e.preventDefault()
      fold()
    }
  })
  ticket.addEventListener('click', (e) => {
    const action = e.target.closest('button')?.dataset.act
    if (!action) return
    if (action === 'read') {
      expanded = true
      log('source_open')
    } else if (action === 'reset') {
      try {
        localStorage.removeItem('da.case.41')
      } catch {}
      record = load(41)
      expanded = false
      sheet.classList.remove('stamp-impact')
    } else if (expanded && record.status === 'pending' && ['open', 'reviewed'].includes(action)) {
      decide(41, record, action)
      if (action === 'reviewed' && !document.documentElement.classList.contains('still'))
        sheet.classList.add('stamp-impact')
    } else return
    draw()
    const focus = action === 'read' ? title : ticket.querySelector('.btn')
    focus.focus({ preventScroll: true })
    if (action === 'read' && host.classList.contains('ticketSection')) {
      const rect = ticket.getBoundingClientRect()
      if (rect.top < document.querySelector('.mast').offsetHeight || rect.bottom > innerHeight)
        ticket.scrollIntoView({
          block: 'center',
          behavior: document.documentElement.classList.contains('still') ? 'instant' : 'smooth',
        })
    }
  })
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return
    record = load(41)
    sheet.classList.remove('stamp-impact')
    draw()
  })
  draw()
}
