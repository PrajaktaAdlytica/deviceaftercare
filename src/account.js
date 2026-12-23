const box = document.querySelector('[data-account]')
const status = box?.querySelector('[role=status]')
async function request(action, data) {
  const response = await fetch(
    '/api/account/' + action,
    data
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }
      : { cache: 'no-store' },
  )
  if (!response.headers.get('content-type')?.includes('application/json'))
    throw new Error('The local account server is unavailable.')
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'Please try again.')
  return result
}
function show(mode, email = '') {
  if (!box) return
  document.querySelector('.entry').classList.toggle('unlocked', mode === 'account' || mode === 'change')
  for (const node of box.querySelectorAll('[data-view]'))
    node.hidden = !node.dataset.view.split(' ').includes(mode)
  box.querySelector('[data-email]').textContent = email
  const form = box.querySelector('form')
  form.reset()
  form.querySelector('[name=password]').minLength = mode === 'register' ? 15 : 1
  form.dataset.mode = mode
  for (const input of form.querySelectorAll('input')) input.disabled = !!input.closest('[hidden]')
  box.querySelector('[name=password]').autocomplete =
    mode === 'register' ? 'new-password' : 'current-password'
  for (const toggle of box.querySelectorAll('[data-toggle]')) {
    box.querySelector('#' + toggle.dataset.toggle).type = 'password'
    toggle.setAttribute('aria-pressed', 'false')
  }
  box.querySelector('[type=submit] span').textContent =
    { register: 'Create account', login: 'Sign in', change: 'Update password' }[mode] || ''
  status.textContent = ''
}
function sync(email) {
  document
    .querySelectorAll('a[href="/sign-in/"]')
    .forEach((el) => (el.textContent = email ? 'Account' : 'Sign in'))
  show(email ? 'account' : location.hash === '#create' ? 'register' : 'login', email)
}
async function refresh() {
  try {
    const result = await request('session')
    sync(result.email)
  } catch {
    if (box) status.textContent = 'Start the local account server to sign in.'
  }
}
if (box || document.cookie.includes('da_member=1')) refresh()
window.addEventListener('pageshow', (event) => {
  if (event.persisted) refresh()
})
if (box) {
  const form = box.querySelector('form')
  const busy = (state) => box.querySelectorAll('button').forEach((btn) => (btn.disabled = state))
  box.addEventListener('click', async (event) => {
    const btn = event.target.closest('button')
    if (!btn) return
    if (btn.dataset.toggle) {
      const input = box.querySelector('#' + btn.dataset.toggle)
      input.type = input.type === 'password' ? 'text' : 'password'
      btn.setAttribute('aria-pressed', input.type === 'text')
    }
    if (btn.dataset.mode) {
      history.replaceState(null, '', btn.dataset.mode === 'register' ? '#create' : location.pathname)
      show(btn.dataset.mode, box.querySelector('[data-email]').textContent)
      form.querySelector('input:enabled')?.focus({ preventScroll: true })
    }
    if (btn.hasAttribute('data-logout')) {
      busy(true)
      try {
        await request('logout', {})
        document.cookie = 'da_member=; Max-Age=0; Path=/; SameSite=Strict'
        sync()
        status.textContent = 'Signed out.'
      } catch {
        status.textContent = 'Unable to sign out. Check the local server and retry.'
      } finally {
        busy(false)
      }
    }
  })
  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const mode = form.dataset.mode
    const data = Object.fromEntries(new FormData(form))
    data.remember = !!data.remember
    busy(true)
    status.textContent = mode === 'login' ? 'Signing in…' : 'Saving…'
    try {
      const result = await request(mode, data)
      document.cookie =
        'da_member=1; Path=/; SameSite=Strict; Max-Age=' + (data.remember ? 604800 : 28800)
      history.replaceState(null, '', location.pathname)
      sync(result.email)
      if (mode === 'change') status.textContent = 'Password updated.'
      box.querySelector('h1:not([hidden])')?.focus({ preventScroll: true })
    } catch (error) {
      status.textContent =
        error instanceof TypeError ? 'Check the local server and try again.' : error.message
    } finally {
      busy(false)
    }
  })
}
