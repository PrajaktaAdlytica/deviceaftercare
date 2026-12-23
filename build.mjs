import { signalField, dial } from './src/field.mjs'
import { exhibit, exhibitCapture, legalVisual } from './src/exhibits.mjs'
import { navbar, endboard, icon, productIcons } from './src/chrome.mjs'
import { visual, stream } from './src/scene-art.mjs'
import { access } from './src/access.mjs'
import { chapters, scene } from './src/chapters.mjs'
import { lens } from './src/lens.mjs'
import { connections } from './src/connections.mjs'
import { orbit } from './src/orbit.mjs'
import { dossier, readingSheet } from './src/dossier.mjs'
import fs from 'node:fs'
import { build } from 'esbuild'
for (const name of fs.existsSync('dist') ? fs.readdirSync('dist') : [])
  if (/^(monitor|chunk)(-[A-Za-z0-9_]+)?\.js$/.test(name)) fs.unlinkSync('dist/' + name)
const read = (name) => fs.readFileSync('src/' + name + '.html', 'utf8')
const out = (path, data) => {
  fs.mkdirSync('dist/' + path.split('/').slice(0, -1).join('/'), { recursive: true })
  fs.writeFileSync('dist/' + path, data)
}
fs.cpSync('assets', 'dist/assets', { recursive: true })
for (const file of ['favicon.svg','favicon.ico','site.webmanifest']) out(file, fs.readFileSync('assets/brand/'+file))
out('assets/field.svg', signalField(false))
out('assets/field-portrait.svg', signalField(true))
out('assets/dial.svg', dial)
await build({
  entryPoints: ['src/site.js', 'src/demo.js', 'src/site.css'],
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  outdir: 'dist',
  external: ['/assets/*'],
  legalComments: 'eof',
})
const products = [
  [
    'Device Configuration',
    'Know which option was installed.',
    'Reconstruct a device’s configuration on the service date. Match the serial and approved replacement with the guidance in force at the time.',
    'Option record OR-41|Work order WO-041|Approved bulletin SB-12',
    'A records lead checks whether option B2 replaced A1 before the signed checklist was filed. Conflicting dates stay open until a reviewer confirms the source.',
    'Confirm the option',
    'Open the configuration',
  ],
  [
    'Service Evidence Review',
    'Find the test behind the signature.',
    'Compare the repaired configuration with the recorded results. Document AI proposes a checklist revision and shows the references behind it.',
    'Configuration history|Signed checklist G1|Supplemental reading RD-41',
    'A biomedical engineer finds a signature but no R7 entry on the generic form. A supplemental reading references the same serial, option and revision. The engineer decides whether it supports the finding.',
    'Check the evidence',
    'Inspect the reading',
  ],
  [
    'Exception Queue',
    'Give each open question an owner.',
    'Separate missing results, conflicting serials and uncertain document versions. Keep the reason beside the assigned reviewer.',
    'Open findings|Source conflicts|Reviewer assignment',
    'The reading attached to MX-052 belongs to MX-025. An engineer routes the discrepancy to M. Rao and keeps the evidence gap open.',
    'Assign the exception',
    'Inspect case 052',
  ],
  [
    'Return Record',
    'Keep the source behind each decision.',
    'Retain the document versions, supplied approvals and review history. Export a readable summary of a reviewed case.',
    'Source index|Reviewer decision|Timestamped history',
    'A service provider traces a reviewed finding back to RD-41. The record describes the evidence reviewed. Only the authorized team can decide whether a device returns to service.',
    'Retain the decision',
    'Review and export',
  ],
].map(([name, line, copy, inputs, use, short, action], i) => ({
  name,
  line,
  copy,
  inputs,
  use,
  short,
  action,
  i,
  url: '/products/' + name.toLowerCase().replaceAll(' ', '-') + '/',
  demo: '/demo/' + ['#configuration', '#reading', '#case-052', '#return'][i],
}))
const logo = read('logo'),
  link = (url, name, style = '') => `<a class="${style}" href="${url}">${name}</a>`,
  btn = (url, name, style = '') => link(url, name + ' <span aria-hidden="true">→</span>', 'btn ' + style)
const header = navbar(logo, products)
const cta = `<section class="closing"><div class="wrap"><div class="ey">Service Evidence Review</div><h2>Which repair would you<br> look at twice?</h2><p>Start with a closed case. Compare the evidence with your current review.</p><div class="actions">${btn('/pilot/', 'Request a paid pilot')}${link('/request-demo/', 'Book a walkthrough', 'btn minor')}</div></div></section>`
const foot = endboard(logo, products)
const pages = []
function page(
  path,
  title,
  body,
  desc = 'Check post-repair test evidence against the installed device configuration. Explore a fictional clinical engineering review.',
  close = true,
) {
  let slug = path.replace(/^\//, '')
  const key =
    ['configuration', 'review', 'queue', 'return'][products.findIndex((p) => p.url === path)] ||
    path.split('/')[1]
  const footer = key === 'sign-in' ? foot : scene('brand', foot)
  if (body.includes('__PAGE_ART__'))
    body = body
      .replace('__PAGE_ART__', visual(key))
      .replace('__FIELD__', stream(key))
      .replace(
        '__PAGE_ICON__',
        icon(
          {
            products: 'layers',
            configuration: 'config',
            review: 'scan',
            queue: 'queue',
            return: 'archive',
            solutions: 'network',
            about: 'office',
            pricing: 'price',
            pilot: 'flag',
            platform: 'route',
            trust: 'shield',
            terms: 'book',
            privacy: 'lock',
          }[key] || 'lens',
        ),
      )
  const opening = path === '/' ? `<script>
    try {
      const replay = new URLSearchParams(location.search).has('intro')
      if (!location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches &&
          localStorage.getItem('da.reduce') !== 'true' &&
          (replay || !sessionStorage.getItem('da.signal') || performance.getEntriesByType('navigation')[0]?.type === 'reload')) {
        document.documentElement.classList.add('signal-start')
        window.signalGuard=setTimeout(()=>document.documentElement.classList.remove('signal-start'), 10000)
      }
    } catch {}
  </script>` : ''
  let html = `<!doctype html><html lang="en" id="top"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#222653"><title>${title} · DeviceAftercare</title><meta name="description" content="${desc}"><meta property="og:title" content="${title} · DeviceAftercare"><meta property="og:image" content="/assets/D.webp"><meta property="og:description" content="${desc}"><link rel="apple-touch-icon" href="/assets/icon-180.png"><link rel="icon" sizes="32x32" href="/assets/icon-32.png"><link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48"><link rel="icon" type="image/svg+xml" sizes="any" href="/favicon.svg"><link rel="manifest" href="/site.webmanifest"><link rel="preload" href="/assets/manrope.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/site.css">${opening}<script type="module" src="/site.js"></script></head><body${key ? ` class="interior" data-edition="${key}"` : ''}>${header.replaceAll('href="' + path + '"', 'href="' + path + '" aria-current="page"')}<main id="content">${body}${close ? scene('invitation', cta) : ''}</main>${footer}</body></html>`
  const accents = {
    'Medical device service review': 'pulse',
    'For clinical engineering teams': 'config',
    'Case 052': 'queue',
    'Use cases': 'network',
    'Pilot statistics': 'chart',
    'Evaluation dashboard': 'chart',
    Pricing: 'price',
    'Company　': 'office',
    'Trust & responsibilities': 'shield',
    Questions: 'book',
    'Service Evidence Review': 'scan',
    'Product suite': 'layers',
    'The solution': 'layers',
    'Scope and responsibilities': 'book',
    'DEMO · SIMULATED DATA': 'demo',
  }
  html = html.replace(/<div class="ey">([^<]+)<\/div>/g, (original, txt) => {
    const name = Object.keys(accents).find((part) => txt.startsWith(part))
    return name ? '<div class="ey adorned">' + icon(accents[name]) + txt + '</div>' : original
  })
  out(slug === '404' ? '404.html' : slug + 'index.html', html)
  pages.push(path)
}
const section = (title, heading, content, style = '') =>
  `<section class="block ${style}"><div class="wrap"><div class="ey">${title}</div><h2>${heading}</h2>${content}</div></section>`
const lead = (ey, title, text, actions = btn('/contact/', 'Contact us')) => {
  const words = title.split(' '),
    count = words.length > 4 ? 2 : 1
  const end = words.splice(-count).join(' ')
  return scene(
    'intro',
    `<section class="page-hero">__FIELD__<div class="wrap"><div class="page-copy"><div class="ey">__PAGE_ICON__${ey}</div><h1>${words.join(' ')} <em>${end}</em></h1><p>${text}</p><div class="actions">${actions}</div></div>__PAGE_ART__</div></section>`,
  )
}
const faq = (pairs) =>
  `<div class="steps">${pairs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`
const faqs = section(
  'Questions',
  'Before you begin.',
  faq([
    [
      'Does missing evidence mean a test failed?',
      'No. A required entry may be recorded elsewhere. The reviewer checks the sources before deciding whether the evidence supports the finding.',
    ],
    [
      'Who provides the applicable guidance?',
      'The buyer supplies authorized manufacturer guidance and a qualified reviewer. Unknown revisions and uncertain configurations stay open.',
    ],
    [
      'Is the demonstration using live AI?',
      'The public walkthrough uses fixed, fictional source records and suggestions. It demonstrates the proposed review logic without running a live model or ingesting real files.',
    ],
    [
      'Can this approve a return to service?',
      'No. DeviceAftercare provides evidence review only. The responsible organization retains all operating, service and release decisions.',
    ],
    [
      'How much does a pilot cost?',
      'A pilot is quoted after agreeing on scope, access and scoring. The proposed annual subscription is separate.',
    ],
    [
      'Can I send a service record?',
      'Please leave all device, patient and service records out of public forms. A data owner must authorize any transfer and agree on a secure channel first.',
    ],
  ]),
  'faq',
)
const solution = read('solution')
  .replace('The proposed AI', 'In the proposed workflow, AI')
  .replace('How document AI helps', 'Check the reasoning')
const ai = `<section class="F" id="trace"><div class="hero"><div class="wrap">${read('F').replaceAll('h1>', 'h2>').replaceAll('href="/platform/"', 'href="#solution"')}</div></div></section>`
const engineer = `<section class="E"><div class="hero"><div class="wrap">${read('E').replaceAll('h1>', 'h2>')}</div></div></section>`
const hero = `<section class="D" id="story"><div class="hero"><div class="wrap">${read('D')}${dossier}<button class="to-orbit" inert>Explore products ↓</button></div></div><div class="case-run"></div><div class="orbit-run" aria-hidden="true"></div><div class="link-run" aria-hidden="true"></div><div class="lens-run" aria-hidden="true"><i id="solution"></i><i id="ai"></i></div></section>${orbit(products)}${connections}${lens}`
const suite = section(
  'Product suite',
  'From option change to review record.',
  `<div class="portfolio">${products.map((p) => `<a class="productrow" href="${p.url}"><span class="num">${icon(productIcons[p.i])}</span><h3>${p.name}</h3><p>${p.copy.split('.')[0]}.</p><span class="jump">↗</span></a>`).join('')}</div>`,
)
const uses = section(
  'Use cases',
  'Who needs the evidence?',
  `<div class="reviews">${[
    [
      'Clinical engineering directors',
      'Compare the current process with a second review on the same closed work orders.',
      '/pilot/#scorecard',
      'Explore scoring',
    ],
    [
      'Independent service teams',
      'Reconstruct a repair for a client from versioned records, including the open questions.',
      '/products/return-record/',
      'See the record',
    ],
    [
      'Biomedical engineers',
      'Follow a proposed match to the cited page and inspect a conflicting reading.',
      '/demo/#case-052',
      'Inspect a mismatch',
    ],
  ]
    .map(
      ([n, t, u, l], i) =>
        `<article><span class="tag">0${i + 1}　/　Workflow</span><h3>${n}</h3><p>${t}</p>${link(u, l + ' →')}</article>`,
    )
    .join('')}</div>`,
)
const trust = section(
  'Trust & responsibilities',
  'The engineer makes the decision.',
  `<div class="two"><p>The buyer supplies approved guidance and controls who can provide, review and export each record. A proposed match is always open to challenge.</p><p>The preview uses invented data. It gives no repair advice, operating instructions or permission to return a device to service. <a class="textlink" href="/trust/">Review the boundaries →</a></p></div>`,
  'shade',
)
const stats = read('statistics')
const prices = read('pricing')
  .replace('Indicative pricing', 'Research-stage estimate')
  .replace('The pilot is quoted separately.', 'The pilot is quoted separately.')
  .replace('before sharing authorized records.', 'before sharing authorized records.')
  .replace(
    '</div></div></section>',
    '<a class="textlink" href="/contact/">Discuss annual terms →</a></div></div></section>',
  )
const ticket = `<section class="block ticketSection"><div class="wrap two"><div><div class="ey">${icon('scan')}Interactive test ticket</div><h2>One signature. One missing entry.</h2><p>The generic form is signed. Inspect the supplemental reading before recording your decision.</p><div class="actions">${btn('/demo/', 'Full workbench')}${link('/demo/#case-052', 'Try the conflict ↗', 'textlink')}</div></div><div class="ticket-holder">${readingSheet}<div id="ticket" class="record" aria-live="polite"></div></div></div></section>`
const dash = read('dashboard')
page(
  '/',
  'Post-repair test evidence',
  hero +
    chapters({ ai, engineer, uses, stats, dash, prices, reviews: read('reviews'), trust, faqs, cta }),
  undefined,
  false,
)
page(
  '/products/',
  'Products',
  lead(
    'Product overview',
    'A shared record for every handoff.',
    'Start with the installed configuration. Trace every proposed match to its source, route unresolved evidence and keep the decision history.',
    btn('/demo/', 'Explore the workbench'),
  ) +
    scene('suite', suite) +
    scene('ticket', ticket),
)
page(
  '/platform/',
  'How it works',
  lead(
    'The platform',
    'What did the records actually prove?',
    'See how the proposed document review brings four sources together. The reviewer can inspect and challenge every suggestion.',
    btn('/demo/', 'Explore a case'),
  ) +
    exhibit('match') +
    scene('solution', solution) +
    scene('conflict', ai) +
    scene('ticket', ticket),
  undefined,
  false,
)
page(
  '/solutions/',
  'Solutions',
  lead(
    'Solutions',
    'Follow the case across the team.',
    'A hospital network and an independent service provider may use different systems. Both need to explain which result belongs to the device that came back from service.',
    btn('/request-demo/', 'Book a walkthrough'),
  ) +
    exhibit('network') +
    scene('roles', uses) +
    scene('engineer', engineer),
  undefined,
  false,
)
page(
  '/pricing/',
  'Pricing',
  lead(
    'Engagement options',
    'Evaluate one device family first.',
    'Start with Service Evidence Review. Set the comparison, roles and access boundaries before deciding on an annual subscription.',
    btn('/pilot/', 'Scope a paid pilot') + link('#pricing', 'Compare options ↓', 'textlink'),
  ) +
    scene('offer', prices) +
    exhibit('budget') +
    scene('questions', faqs),
)
page(
  '/about/',
  'About',
  lead(
    'About DeviceAftercare',
    'One question after every repair.',
    'Do the recorded tests cover the device as it was repaired? We’re exploring that question with clinical engineers and independent service teams.',
    btn('/contact/', 'Talk to us'),
  ) +
    exhibit('origin') +
    scene('engineer', engineer) +
    scene('company', read('reviews')) +
    scene('trust', trust),
)
page(
  '/demo/',
  'Service Evidence Review',
  scene(
    'desk',
    `<section id="workbench" class="workspace">${stream('demo')}<div class="wrap"><div class="ey">DEMO · SIMULATED DATA</div><h1>Service Evidence Review</h1><p>Compare the proposed checklist with the recorded result. All decisions stay in this browser.</p><div id="desk"></div></div></section>`,
  ) +
    '<script type="module" src="/demo.js"></script>' +
    exhibit('handoff'),
  undefined,
  false,
)

for (const p of products) {
  const shot = fs.existsSync('assets/product' + p.i + '.webp')
    ? `<figure class="capture"><a href="${p.demo}" aria-label="${p.action}"><picture><source media="(max-width:700px)" srcset="/assets/mobile-product${p.i}.webp"><img loading="lazy" width="1360" height="770" src="/assets/product${p.i}.webp" alt="Simulated ${p.name} workflow in the review workbench"></picture></a><figcaption>DEMO · SIMULATED DATA　 /　 ${p.short} ↗</figcaption></figure>`
    : ''
  page(
    p.url,
    p.name,
    lead(
      'Products　/　0' + (p.i + 1),
      p.name,
      p.copy,
      btn(p.demo, p.action) + link('/pilot/', 'Request a paid pilot', 'btn minor'),
    ) +
      exhibit(p.i) +
      (shot ? exhibitCapture(p, shot, products[(p.i + 1) % products.length]) : ''),
    p.copy,
    false,
  )
}
const options = [
  'Service Evidence Review',
  'Device Configuration',
  'Exception Queue',
  'Return Record',
  'Full platform',
]
const select = (label, name, choices) =>
  `<label>${label}<select name="${name}" required><option value="">Choose one</option>${choices.map((t) => '<option>' + t + '</option>').join('')}</select></label>`
function intake(type) {
  let pilot = type === 'pilot',
    title = pilot ? 'Request a paid pilot' : type === 'contact' ? 'Contact us' : 'Request a demo'
  return `<section class="block shade" id="intake">${stream()}<div class="wrap two"><div><div class="ey">${icon(pilot ? 'flag' : type === 'contact' ? 'mail' : 'calendar')}${pilot ? 'Pilot intake' : 'Contact'}</div>${pilot ? '<h2>' + title + '</h2>' : '<h1>' + title + '</h1>'}<p>${pilot ? 'Choose a family of devices, a data owner and an authorized reviewer. We’ll discuss the sample, scope and price before any records change hands.' : 'Tell us which part of the review you’d like to discuss. A guided demo uses fictional records only.'}</p><p class="small">Keep patient information, device identifiers and service records out of this form.</p>${pilot ? '' : visual(type)}</div><form class="record" data-kind="${type}"><p class="formnote">Preview mode · Prepare a local request. No information is sent.</p>
<label>Work email<input name="email" autocomplete="email" type="email" maxlength="120" required></label><label>Organization<input autocomplete="organization" name="org" required maxlength="100" pattern=".*[^ ]+.*"></label>${select('Role', 'role', ['Clinical engineering director', 'Biomedical engineer', 'Maintenance records lead', 'Independent service provider', 'Other'])}
${pilot ? `<fieldset><legend>Available records · Choose at least one</legend>${['Service bulletins', 'Option records', 'Work orders', 'Readings', 'Unsure'].map((s) => `<label class="choice"><input name="records" type="checkbox" value="${s}">${s}</label>`).join('')}</fieldset>` : select('Product', 'product', options)}
${type === 'contact' ? select('Topic', 'topic', ['General inquiry', 'Pricing', 'Partnership', 'Privacy', 'Pilot access']) : ''}
<label class="choice"><input required type="checkbox" name="permission">I agree to follow-up about this request.</label><a href="/privacy/" class="textlink">Privacy notice</a><button class="btn" type="submit">Prepare request →</button><div class="response" role="status"></div></form></div></section>`
}
const score = `<section class="block" id="scorecard"><div class="wrap"><div class="ey">${icon('chart')}Evaluation scorecard</div><h2>Define a miss before measuring it.</h2><p class="measure">Use the same 50 authorized orders, including changed and unchanged options. Agree on the baseline, scoring rules and false flag tolerance before review. An authorized engineer adjudicates the full sample, including unflagged cases.</p><div class="tablewrap"><table><thead><tr><th>Measure</th><th>Current</th><th>Assisted</th></tr></thead><tbody>${['Missed gaps / all confirmed gaps', 'Median engineering minutes per order', 'False flags / all flags', 'Cases with insufficient evidence'].map((s) => `<tr><td>${s}</td><td>Pending</td><td>Pending</td></tr>`).join('')}</tbody></table></div><p class="small">Report setup time separately and mark empty denominators as unavailable. Only expand after funding, data authorization and reviewer agreement.</p></div></section>`
page(
  '/pilot/',
  'Paid pilot',
  lead(
    'Paid evaluation',
    'Replay 50 closed work orders.',
    'Compare your strongest current review with an assisted review of exactly the same records. Agree on a separate pilot quote before starting.',
    btn('#intake', 'Request a paid pilot') + link('#scorecard', 'See scoring', 'btn minor'),
  ) +
    exhibit('split') +
    scene(
      'score',
      score.replace(
        '</div></section>',
        faq([
          [
            'Juniper Vale Clinical Engineering · Fictional account',
            'Budget owner A. Sen leads the evaluation. R. Cole controls the sample, and J. Park reviews the results. The baseline uses work order exports and specialist review. The next step is to authorize 50 closed cases and agree on scoring and fees.',
          ],
        ]) + '</div></section>',
      ),
    ) +
    scene('intake', intake('pilot')) +
    scene('questions', faqs),
  undefined,
  false,
)
for (let [url, title] of [
  ['contact', 'Contact'],
  ['request-demo', 'Guided demo'],
])
  page(
    '/' + url + '/',
    title,
    scene('intake', intake(url)) +
      exhibit(url === 'contact' ? 'contact' : 'tour') +
      (url === 'contact' ? '' : scene('questions', faqs)),
    undefined,
    false,
  )
const policies = {
  trust: [
    'Trust & data',
    'Who decides what the evidence supports?',
    [
      [
        'Record access',
        'The data owner chooses the authorized sample and approves who can provide, inspect and export it. The buyer supplies the relevant manufacturer guidance. Do not upload records through this site.',
      ],
      [
        'Human decision',
        'The proposed software highlights source matches and missing results. An authorized engineer decides how to handle each case. The software provides no service instructions or release authorization.',
      ],
      [
        'Pilot boundaries',
        'Before exchanging records, agree on secure transfer, retention, deletion, site permissions and error thresholds. No named integration, security certification or regulatory approval is claimed.',
      ],
    ],
  ],
  privacy: [
    'Privacy',
    'How this preview uses data.',
    [
      [
        'Local accounts',
        'Accounts are only available in the local build. The local server stores your email, a salted password hash and expiring sessions. Signing out removes the current session. Ask the server owner to delete your local account.',
      ],
      [
        'Browser-only demonstration',
        'All device records are invented. Review choices, simulation history and motion preferences stay in your browser. Reset the cases from the demo or clear site storage. Downloaded files stay on your device until you remove them.',
      ],
      [
        'Requests',
        'When the form shows preview mode, test requests stay in this browser tab until cleared in the form or the tab closes. No inquiry service is connected. Do not include patient or device data.',
      ],
      [
        'Measurement',
        'The preview counts a limited set of site interactions in session storage. No source text, case IDs, form values or decisions enter analytics. No external analytics service runs. Hosting providers may process ordinary access logs.',
      ],
      [
        'Questions',
        'Use the Contact page to prepare a privacy question. This research-stage notice must be reviewed before collecting live inquiries.',
      ],
    ],
  ],
  terms: [
    'Terms',
    'Using this research preview.',
    [
      [
        'Illustrative content',
        'This demonstration uses invented cases and simulated decisions. It offers no repair, testing, clinical or operating instructions. Never use it to decide whether to release equipment.',
      ],
      [
        'Commercial terms',
        'All prices and pilot details are proposals for discussion. A request does not create a contract. Any evaluation needs a separate written agreement.',
      ],
      [
        'Allowed data',
        'Use only the supplied sample records. Do not enter patient data or proprietary service documentation. Illustrations are fictional and do not represent endorsements.',
      ],
    ],
  ],
}
for (let [key, [title, h, items]] of Object.entries(policies))
  page(
    '/' + key + '/',
    title,
    lead(title, h, 'DeviceAftercare is a research-stage concept for clinical engineering teams.') +
      scene(
        'policies',
        section(
          'Scope and responsibilities',
          title,
          legalVisual(key) +
            '<div class="policy-list">' +
            items
              .map(
                ([t, p], i) =>
                  `<article class="policy"><h3>${icon(['lock', 'user', 'file', 'chart', 'mail'][i])}${t}</h3><p>${p}</p></article>`,
              )
              .join('') +
            btn('/contact/', 'Contact us') +
            '</div>',
        ),
      ),
    undefined,
    false,
  )
const hostedAccess = access.slice(0, access.indexOf('<div class="account"')) +
  `<div class="account"><div class="ey">DeviceAftercare</div><h1>Sign in</h1><p>Sign-in is available in the local build only. You can explore the demo without an account.</p><br>${btn('/demo/', 'Explore the demo')}</div></section>`
page('/sign-in/', 'Sign in', process.env.VERCEL ? hostedAccess : access, 'Access the DeviceAftercare workbench.', false)
page(
  '/404',
  'Page not found',
  lead(
    '404',
    'This page is unavailable.',
    'Return to the homepage or pick up the sample case.',
    btn('/', 'Back home') + link('/demo/', 'Open demo', 'btn minor'),
  ),
  undefined,
  false,
)
out('robots.txt', 'User-agent: *\nDisallow: /demo/\nDisallow: /sign-in/\n')
console.log('Built', pages.length, 'pages')
