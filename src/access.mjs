import { visual, stream } from './scene-art.mjs'
const password = (name, id, title) =>
  `<label for="${id}">${title}</label><div class="credential"><input type="password" id="${id}" name="${name}" maxlength="256" required ${name === 'next' ? 'minlength="15" autocomplete="new-password" disabled' : 'autocomplete="current-password"'}><button type="button" aria-label="Show ${title.toLowerCase()}" aria-pressed="false" data-toggle="${id}"><svg viewBox="0 0 24 24" width="21" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 12Q12-3 22 12Q12 27 2 12Z"/><circle r="3.5" cx="12" cy="12"/><path class="slash" d="M3 3l18 18"/></svg></button></div>`
export const access = `<section class="entry">
<div class="entry-visual" aria-hidden="true">${stream()}${visual('sign-in')}</div>
<div class="account" data-account>
<div class="ey">DeviceAftercare</div>
<h1 tabindex="-1"><span data-view="login">Sign in</span><span hidden data-view="register">Create account</span><span hidden data-view="change">Change password</span><span hidden data-view="account">Your account</span></h1>
<div hidden data-view="account change" class="member"><span>Signed in as</span> <strong data-email></strong></div>
<form method="post" action="/api/account/login" data-mode="login" data-view="login register change">
<div data-view="login register"><label for="email">Email address</label><input id="email" name="email" type="email" placeholder="you@company.com" autocomplete="username" maxlength="254" required></div>
${password('password', 'pass', 'Password')}
<div data-view="change" hidden>${password('next', 'newpass', 'New password')}</div>
<small hidden data-view="register change">Use at least 15 characters for your new password.</small>
<label class="remember" data-view="login register"><input name="remember" type="checkbox">Stay signed in for 7 days</label>
<button type="submit" class="btn"><span>Sign in</span><span aria-hidden="true">→</span></button>
</form>
<div hidden class="account-tools" data-view="account"><a class="btn" href="/products/">Explore products <span aria-hidden="true">→</span></a><button type="button" data-mode="change">Change password</button><button type="button" data-logout>Sign out</button></div>
<div role="status"></div>
<p data-view="login">New to DeviceAftercare? <button type="button" data-mode="register">Create account</button></p>
<p hidden data-view="register">Already registered? <button type="button" data-mode="login">Sign in</button></p>
<p hidden data-view="change"><button type="button" data-mode="account">Cancel</button></p>
<small class="local-note">Accounts are local to this server. Use a unique password. Email recovery is unavailable.</small>
</div></section>`
