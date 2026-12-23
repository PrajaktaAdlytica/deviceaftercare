// Original vector diagrams for the four offers
const rules = (x, y, w, count) =>
  Array.from(
    { length: count },
    (_, i) => `<path d="M${x} ${y + 18 * i}h${i === count - 1 ? w * 0.6 : w}"/>`,
  ).join('')
function sheet(x, y, name, angle = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${angle} 78 95)">
 <rect width="155" height="197" rx="10" fill="#ccdcff" transform="translate(4 7)"/><rect width="155" height="197" rx="9" fill="#fff"/>
 <text x="20" y="38">${name}</text><g stroke="#a4c1fd" stroke-width="6">${rules(20, 61, 114, 3)}${rules(20, 155, 116, 2)}</g>
 <rect x="18" y="111" width="119" height="25" rx="4" fill="#f7dd55" stroke="none"/><path d="M29 123h83"/></g>`
}
const devices = `<g transform="translate(44 54) skewY(-6)"><rect x="66" y="-19" width="117" height="46" rx="15" fill="none" stroke-width="9"/>
<rect width="272" height="212" rx="22" fill="#a4c1fd"/><rect y="7" width="250" height="211" rx="22" fill="white"/><rect x="15" y="22" width="218" height="148" rx="10" fill="#222653"/>
<g stroke="#7f9eeb" opacity=".4">${rules(20, 38, 207, 7)}</g><text x="42" y="67" fill="#a4c1fd">MX-041</text><text x="40" y="131" style="font:700 40px M" fill="#fff">A1 → B2</text><circle cx="210" cy="192" r="14" fill="#3971e2"/>
<path class="draw" d="M272 63h61M272 151h61" stroke-dasharray="4 5"/>
<g class="drift"><rect x="321" y="37" width="66" height="132" rx="10" fill="#edb441"/><rect x="331" y="42" width="66" height="132" rx="10" fill="#f7dd55"/><text x="349" y="106">B2</text><circle cx="365" cy="145" r="10" fill="#222653"/></g></g>`
const review =
  sheet(65, 40, 'G1', -10) +
  sheet(231, 63, 'REV C', 8) +
  `<g class="drift"><circle cx="221" cy="166" r="63" fill="#fff" stroke="#222653" stroke-width="11"/><path d="M265 213l47 51" stroke-width="17"/><text x="193" y="177" style="font:800 35px M">R7</text><path d="M185 189h71" stroke="#edb441" stroke-width="8"/></g>`
const queue = `<path d="M148 106h85q25 0 25-28t25-28h70 M149 106h72q36 0 36 46v51q0 30 46 30h60" fill="none" stroke="#3971e2" stroke-width="4" stroke-dasharray="8 6" class="draw"/>
${sheet(45, 56, 'MX-052')}<circle cx="366" cy="54" r="38" fill="white"/><text x="351" y="61">JP</text><circle cx="366" cy="234" r="38" fill="#f7dd55"/><text x="351" y="240">MR</text><g class="drift"><rect x="159" y="120" width="199" height="61" rx="12" fill="#222653"/><circle cx="187" cy="151" r="9" fill="#edb441" stroke="none"/><text x="207" y="157" fill="white">Unresolved</text></g>`
const record =
  sheet(101, 38, 'RD-41', -12) +
  sheet(164, 41, 'MX-041', 6) +
  `<path d="M80 165l48 15h170l22-16h69l-33 123H103Z" fill="#3971e2"/><text x="143" y="239" fill="white">Return Record</text><g class="drift"><circle cx="349" cy="185" r="42" fill="#f7dd55"/><path d="M349 166v36m-14-14 14 14 14-14" stroke-width="5" fill="none"/></g>`
export function art(i) {
  return `<svg class="art" viewBox="0 0 470 310" aria-hidden="true" stroke="#222653" stroke-width="2.5" fill="#222653" stroke-linejoin="round" stroke-linecap="round">${[devices, review, queue, record][i]}</svg>`
}
