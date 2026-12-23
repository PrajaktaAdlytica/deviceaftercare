const paths = {
  config: 'M3 5h18v13H3zM9 21h6m-3-3v3M6 12h3l2-4 2 7 2-3h3',
  scan: 'M3 8V4h5m8 0h5v4m0 8v4h-5m-8 0H3v-4m4-8h10M2 12h20M7 16h7',
  queue: 'M4 5h16v15H4zM4 9h16M8 13h4m-4 3h3m5-3v1m0 3h.01',
  archive: 'M3 4h18v5H3zm2 5v11h14V9m-10 5 2 2 4-4',
  layers: 'm12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
  network: 'M3 3h6v6H3zm12 0h6v6h-6zM9 15h6v6H9zM6 9v3h12V9m-6 3v3',
  route:
    'M5 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm14 14a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8 5h8a3.5 3.5 0 0 1 0 7H8a3.5 3.5 0 1 0 0 7h8',
  shield: 'M12 2 3 5v6q0 7 9 11 9-4 9-11V5zM8 12l3 3 5-6',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  check: 'M3 12l6 6L21 5',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-1a8 7 0 0 1 16 0v1',
  office: 'M3 21h18M6 21V3h12v18M10 7h.1m4 0h.1M10 11h.1m4 0h.1M10 21v-6h4v6',
  demo: 'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2Zm6 4 6 4-6 4z',
  mail: 'M2 5h20v14H2zM2 6l10 7L22 6',
  price: 'M3 3h9l10 10-9 9L3 12zM9 8a1 1 0 1 0-2 0 1 1 0 1 0 2 0Z',
  book: 'M3 4h5q4 0 4 3 0-3 4-3h5v15h-5q-4 0-4 2 0-2-4-2H3zM12 7v14',
  file: 'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h4',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2',
  flag: 'M5 22V4q3-2 7 0t8 0v10q-4 2-8 0t-7 0',
  pulse: 'M2 13h5l3-9 4 16 3-9 2 2h3',
  down: 'm6 9 6 6 6-6',
  up: 'M12 20V4m-7 7 7-7 7 7',
  lock: 'M5 10h14v11H5zm3 0V7a4 4 0 1 1 8 0v3m-4 4v3',
  calendar: 'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4m-8 9 2 2 5-5',
  chart: 'M4 3v18h17M9 16v-5m5 5V5m5 11V9',
  lens: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
}
export const icon = (name) =>
  `<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
export const productIcons = ['config', 'scan', 'queue', 'archive']
const anchors = (rows) =>
  rows.map(([url, label, g]) => `<a href="/${url}/">${icon(g)}${label}</a>`).join('')
const explore = [
  ['platform', 'How it works', 'route'],
  ['solutions', 'Solutions', 'network'],
  ['pricing', 'Pricing', 'price'],
]
const company = [
  ['about', 'About us', 'office'],
  ['trust', 'Trust & data', 'shield'],
  ['contact', 'Contact', 'mail'],
  ['request-demo', 'Guided demo', 'calendar'],
]
const dropdown = (url, label, rows) =>
  `<div class="nav-group"><a href="/${url}/">${label}</a><details class="dropdown"><summary aria-label="Show ${label.toLowerCase()} links">${icon('down')}</summary><div>${anchors(rows)}</div></details></div>`
const links = (products) => products.map((p, i) => [p.url.slice(1, -1), p.name, productIcons[i]])
export function navbar(logo, products) {
  return `<a class="skip" href="#content">Skip to content</a><div class="mast"><header class="wrap">${logo}<button id="menu" aria-expanded="false" aria-controls="navigation">Menu　☰</button><nav id="navigation" aria-label="Main">${dropdown('products', 'Products', [['products', 'All products', 'layers'], ...links(products)])}${anchors(explore)}${dropdown('about', 'Company', company)}<a class="mobileonly" href="/sign-in/">Sign in</a></nav><div class="navcta"><a class="signin" href="/sign-in/">Sign in</a><a href="/pilot/" class="btn sm">Request a paid pilot <span>↗</span></a></div></header></div>`
}
const ribbon = `<svg class="signal-ribbon" viewBox="0 0 800 178" aria-hidden="true" fill="none" preserveAspectRatio="none">${Array.from({ length: 21 }, (_, i) => `<path d="M0 ${115 + i * 2} C192 ${110 + i * 3} 210 ${12 + i * 6} 344 ${75 + i * 3} S499 ${182 - i * 6} 585 ${87 - i * 3} S733 ${48 + i * 3} 800 ${60 + i * 5}" stroke="${i === 13 ? '#ffdc51' : '#6ca5ff'}" stroke-width="${i === 13 ? 3 : 1}" opacity="${i === 13 ? 1 : 0.33 + i * 0.019}"/>`).join('')}</svg>`
export function endboard(logo, products) {
  return `<footer class="endboard"><div class="wrap"><div class="signoff">${logo.replace('DeviceAftercare', '<span>DeviceAftercare</span>')}${ribbon}</div>
 <div class="footgrid"><div><p>Post-repair evidence review for clinical engineering teams.</p><a href="/demo/" class="start-demo">${icon('demo')}Explore the demo</a></div>
 <div><b>Products</b>${anchors(links(products))}</div><div><b>Platform</b>${anchors([...explore, ['pilot', 'Paid pilot', 'flag'], ['pilot/#scorecard', 'Scorecard', 'chart']]).replace('#scorecard/', '#scorecard')}</div>
 <div><b>Company</b>${anchors(company)}<a href="/sign-in/">Sign in</a></div></div>
 <div class="fine"><span>© 2026 DeviceAftercare</span><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><button id="motion" aria-pressed="false">Reduce motion</button><a href="#top" class="to-top">Back to top ${icon('up')}</a></div></div></footer>`
}
