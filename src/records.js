export const labels = ['Work order', 'Option record', 'Bulletin', 'Checklist', 'Reading']
export function sources(i) {
  const id = '0' + i,
    day = i === 41 ? 14 : 18
  return [
    [
      'WO-' + id,
      day + ' May 2026',
      'Monitor MX-' + id + ' received a replacement module. The work order records option B2.',
    ],
    [
      'OR-' + i,
      day + ' May 2026',
      'Approved change for MX-' + id + ' from A1 to B2. The serial number stayed the same.',
    ],
    [
      'SB-12 · Revision C',
      'Effective 1 May 2026 · Page 3',
      'The supplied guidance associates option B2 with checklist entry R7. The reviewer must confirm the revision.',
    ],
    [
      'G1 · Signed',
      day + ' May 2026',
      'Generic checklist for MX-' + id + '. Signature present. This form has no R7 entry.',
    ],
    i === 41
      ? [
          'RD-41',
          '14 May 2026',
          'Serial MX-041 · B2 · Revision C. An R7 result is recorded in this supplement.',
        ]
      : [
          'RD-25',
          '18 May 2026',
          'Serial MX-025 · B2 · Revision C. The R7 entry refers to a different monitor.',
        ],
  ]
}
export const demoLabel = 'DEMO · SIMULATED DATA'
export function log(e) {
  try {
    let k = 'da.metric.' + e
    sessionStorage.setItem(k, String(Number(sessionStorage.getItem(k) || 0) + 1))
  } catch {}
}
export function load(i) {
  try {
    const v = JSON.parse(localStorage.getItem('da.case.' + i))
    if (
      v &&
      Array.isArray(v.history) &&
      ['pending', 'open', 'reviewed'].includes(v.status) &&
      !(i === 52 && v.status === 'reviewed')
    )
      return v
  } catch {}
  return {
    status: 'pending',
    history: ['Proposed revision C · R7 entry unproven on G1'],
    exported: false,
  }
}
export function save(i, v) {
  try {
    localStorage.setItem('da.case.' + i, JSON.stringify(v))
  } catch {}
}
export function decide(i, v, action) {
  if (i === 52 && action === 'reviewed') return
  v.status = action
  v.exported = false
  const reason =
    action === 'reviewed'
      ? 'Reviewed · RD-41 linked to R7'
      : 'Unresolved · ' +
        (i === 52 ? 'Serial mismatch' : 'Source confirmation requested') +
        ' · Assigned to M. Rao'
  v.history.push(new Date().toLocaleString() + ' · J. Park · ' + reason)
  save(i, v)
  log('decision_recorded')
}
