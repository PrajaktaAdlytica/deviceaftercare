// Two projections of the signal field. The narrow layout keeps the crest
// below the copy, at the height of the installed module.
export function signalField(portrait) {
  const [start, end] = portrait
    ? [
        [-40, 210, 205, 370, 330, 110, 540, 310, 705, 460, 870, 60, 1040, 84],
        [-40, 430, 165, -110, 263, 580, 530, 315, 710, 105, 882, 400, 1040, 223],
      ]
    : [
        [-40, 484, 190, 647, 274, 683, 470, 403, 620, 200, 856, 460, 1040, 42],
        [-40, 658, 155, 457, 320, 828, 490, 215, 584, -110, 860, 645, 1040, 203],
      ]
  const lines = []
  for (let i = 0; i <= 48; i++) {
    const t = i / 48
    const [x, y, ...bezier] = start.map((n, j) => Math.round(n + (end[j] - n) * t))
    lines.push(`M${x} ${y}C${bezier.join(' ')}`)
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 640" preserveAspectRatio="none" fill="none">
    <linearGradient id="ink" x2="1">
      <stop stop-color="#5caeff" stop-opacity="${portrait ? 0.67 : 0.24}"/>
      <stop offset=".25" stop-color="#3e8bff" stop-opacity="${portrait ? 0.25 : 0.14}"/>
      <stop offset=".42" stop-color="#3e8bff" stop-opacity="${portrait ? 0.35 : 0.09}"/>
      <stop offset=".54" stop-color="#55a4ff" stop-opacity=".74"/>
      <stop offset=".78" stop-color="#e6ffff" stop-opacity=".8"/>
      <stop offset="1" stop-color="#75cdff" stop-opacity=".68"/>
    </linearGradient>
    <path d="${lines.join('')}" stroke="url(#ink)" stroke-width=".52"/>
    <path d="${lines[0] + lines[20] + lines[48]}" stroke="#b4eeff" stroke-width=".95" opacity=".64"/>
  </svg>`
}

export const dial = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-400 -400 800 800" fill="none">
  <radialGradient id="rim">
    <stop offset=".62" stop-color="#092470" stop-opacity="0"/>
    <stop offset=".967" stop-color="#4a9aff" stop-opacity=".18"/>
    <stop offset="1" stop-color="#77cfff" stop-opacity=".5"/>
  </radialGradient>
  <g stroke="#76baff" stroke-opacity=".38">
    <circle r="346" stroke="white" stroke-opacity=".43" stroke-width="1.25" fill="url(#rim)"/>
    <circle r="351"/>
    <circle r="378" stroke-dasharray="2 7"/>
    <circle r="310" stroke="white" stroke-opacity=".22"/>
    <circle r="341" stroke-dasharray="2 4"/>
    <circle r="360" stroke-width="8" stroke-dasharray="1 6.85398"/>
    <circle r="364" stroke-width="16" stroke-dasharray="2 45.64749" stroke-opacity=".7"/>
  </g>
  <g stroke-linecap="round" stroke-width="3">
    <circle r="351" stroke="#fff" stroke-dasharray="126 525 35 470 207 1000"/>
    <circle r="351" stroke="#60c3ff" stroke-dasharray="37 145 62 760 16 280 75 900"/>
  </g>
  <g stroke="white" stroke-width="3" fill="#3168d9">
    <circle cx="-351" r="5"/>
    <circle cx="351" r="5"/>
    <circle transform="rotate(-37)" cx="351" r="7" fill="#ffcb33"/>
    <circle transform="rotate(134)" cx="351" r="7" fill="#ffcb33"/>
  </g>
</svg>`
