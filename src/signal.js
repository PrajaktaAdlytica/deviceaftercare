// Signal · the opening is drawn in the coordinate system of the live hero.
export function signalOpening(reduced, redraw) {
  const root = document.documentElement
  const layer = document.createElement('div')
  layer.className = 'signal-film'
  layer.hidden = true
  layer.innerHTML =
    '<canvas aria-hidden="true"></canvas><canvas aria-hidden="true"></canvas><button type="button">Skip intro <span aria-hidden="true">↗</span></button>'
  document.body.append(layer)
  const [sky, model] = layer.querySelectorAll('canvas')
  const g = sky.getContext('2d')
  const skip = layer.querySelector('button')
  const replay = document.querySelector('#show-signal')
  let active = false,
    frame,
    started,
    cloud = [],
    anchor,
    events,
    timeout,
    hasFrame = false
  const navy = '#0a1435',
    ice = '#a7cbff',
    cream = '#fff9ed',
    gold = '#ffdb4b'
  const PI = Math.PI,
    TAU = PI * 2,
    mix = (a, b, t) => a + (b - a) * t,
    cl = (t) => Math.max(0, Math.min(1, t))
  function s(a, b, t) {
    let k = cl((t - a) / (b - a))
    return k * k * (3 - 2 * k)
  }
  function e(a, b, t) {
    let k = cl((t - a) / (b - a))
    return k * k * k * (k * (k * 6 - 15) + 10)
  }
  function out(a, b, t) {
    return 1 - (1 - cl((t - a) / (b - a))) ** 4
  }
  let seed = 43077
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  function place(x, y, angle, scale, fn) {
    g.save()
    g.translate(x, y)
    g.rotate(angle)
    g.scale(scale, scale)
    fn()
    g.restore()
  }
  function fade(a, fn) {
    if (a <= 0) return
    g.save()
    g.globalAlpha *= Math.min(1, a)
    fn()
    g.restore()
  }
  function rect(x, y, w, h, col, r = 0) {
    g.fillStyle = col
    if (!r) g.fillRect(x, y, w, h)
    else {
      g.beginPath()
      g.roundRect(x, y, w, h, r)
      g.fill()
    }
  }
  function line(x, y, u, v, col, w = 1) {
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(u, v)
    g.strokeStyle = col
    g.lineWidth = w
    g.stroke()
  }
  function ring(x, y, r, col, w = 1, start = 0, end = TAU) {
    g.beginPath()
    g.arc(x, y, Math.max(0.1, r), start, end)
    g.strokeStyle = col
    g.lineWidth = w
    g.stroke()
  }
  function dot(x, y, r, col) {
    g.beginPath()
    g.arc(x, y, r, 0, TAU)
    g.fillStyle = col
    g.fill()
  }
  function txt(str, x, y, sz, color, wt = 700, align = 'left', face = 'M', sp = -0.052) {
    g.font = wt + ' ' + sz + 'px ' + face
    g.textAlign = align
    g.fillStyle = color
    g.letterSpacing = sp * sz + 'px'
    g.fillText(str, x, y)
    g.letterSpacing = '0px'
  }
  function micro(str, x, y, col, sz = 18, align = 'left') {
    txt(str, x, y, sz, col, 600, align, 'monospace', 0.075)
  }
  function glow(x, y, w, h, color) {
    place(x, y, 0, 1, () => {
      g.scale(1, h / w)
      let z = g.createRadialGradient(0, 0, 0, 0, 0, w)
      z.addColorStop(0, color)
      z.addColorStop(1, color.slice(0, 7) + '00')
      rect(-w, -w, 2 * w, 2 * w, z)
    })
  }
  function shiftClock(t) {
    g.save()
    g.beginPath()
    g.arc(0, 0, 299, 0, TAU)
    g.clip()
    const sky = g.createLinearGradient(0, -296, 0, 168)
    sky.addColorStop(0, '#0c1e5b')
    sky.addColorStop(0.56, '#4a7fe9')
    sky.addColorStop(0.83, '#efbbbb')
    sky.addColorStop(1, '#ffdc77')
    rect(-320, -300, 640, 610, sky)
    const u = s(-0.36, 2.33, t)
    let sx = mix(-228, 220, u),
      sy = 205 - 105 * Math.sin(PI * u)
    glow(sx, sy, 155, 155, '#ffcd59a6')
    dot(sx, sy, 49, '#fff6c6')
    for (let i = 0; i < 78; i++) {
      const xx = Math.sin(i * 235.81) * 281,
        yy = -264 + ((i * 14.138) % 290)
      dot(xx, yy, 1.1 + Math.cos(i * 12.12) * 0.6, '#e7fbffb5')
    }
    for (let i = 0; i < 15; i++) {
      const x = -320 + 46 * i
      const roof = 147 + Math.sin(i * 455) * 32
      rect(x, roof, 47, 201, '#5669a5')
      rect(x + 10, roof - 7, 23, 10, '#5669a5')
    }
    for (let j = 0; j < 12; j++) {
      const bx = -319 + j * 55,
        by = 128 + Math.sin(j * 58) * 28
      rect(bx, by, 47, 140, '#324b90')
      for (let i = 0; i < 3; i++)
        for (let h = 0; h < 5; h++)
          rect(bx + 7 + i * 12, by + 10 + h * 14, 6, 6, (j + i + h) % 4 ? '#7087bc' : '#ffdf94')
    }
    rect(-325, 192, 650, 118, '#112255')
    for (let n of [-1, 1]) {
      rect(n === -1 ? -244 : 90, 139, 154, 136, '#142b64')
      rect(n === -1 ? -250 : 90, 138, 160, 5, '#93bdff')
      for (let j = 0; j < 5; j++)
        for (let h = 0; h < 4; h++)
          rect(n * (110 + j * 25) - 7, 161 + h * 26, 14, 9, (j + h) % 4 ? '#6998cb' : '#ffdb87')
    }
    rect(-97, 109, 194, 196, '#0e214b')
    rect(-111, 97, 222, 14, '#223f7c')
    rect(-40, 58, 80, 88, '#0e214b')
    rect(-8, 69, 16, 51, cream)
    rect(-25, 87, 50, 15, cream)
    for (let i = -2; i <= 2; i++)
      for (let j = 0; j < 4; j++)
        rect(i * 33 - 12, 145 + j * 24, 24, 10, (i + j) % 4 ? '#779edc' : '#ffdf94')
    rect(-24, 243, 48, 67, '#445694')
    rect(-2, 244, 4, 63, navy)
    glow(-64, 80, 295, 140, '#ffbf6530')
    ring(0, 0, 269, '#0a1c53cb', 60)
    ring(0, 0, 238, '#c1dcff7a', 1.2)
    ring(0, 0, 298, '#c1dcff88', 1.8)
    g.restore()
  }
  // Sample the exact rendered silhouette after a draw, before WebGL clears it.
  // This also works with the non-WebGL projection and rotated or relit poses.
  function capture(source, pose) {
    if (!hasFrame) {
      hasFrame = true
      replay.hidden = false
    }
    if (!active || reduced() || pose.t > 0) return
    const box = source.getBoundingClientRect()
    if (!box.width || !box.height) return
    const ratio = source.width / box.width
    const cx = pose.x,
      cy = pose.y,
      unit = pose.zoom / 0.681
    const half = 392 * unit
    const side = Math.ceil(half * 2 * ratio)
    model.width = model.height = side
    const ctx = model.getContext('2d')
    ctx.drawImage(source, -(cx - half) * ratio, -(cy - half) * ratio)
    const size = side / ratio
    model.style.width = model.style.height = size + 'px'
    anchor = { x: box.left + cx, y: box.top + cy, unit, size }
    const sample = document.createElement('canvas')
    sample.width = sample.height = 480
    const d = sample.getContext('2d')
    d.drawImage(model, 0, 0, 480, 480)
    const data = d.getImageData(0, 0, 480, 480).data
    cloud = []
    seed = 43077
    for (let y = 1; y < 477; y += 2)
      for (let x = 1; x < 477; x += 2) {
        const i = 4 * (y * 480 + x)
        if (data[i + 3] < 150) continue
        const edge =
          Math.abs(data[i] - data[i + 12]) + Math.abs(data[i] - data[i + 5760]) > 28 ||
          data[i + 15] < 100 ||
          data[i + 5763] < 100
        if (!edge && rand() > 0.134) continue
        cloud.push({
          x: ((x - 240) * 784) / 480,
          y: ((y - 240) * 784) / 480,
          z: rand() * 60 + data[i + 2] * 0.45,
          angle: rand() * TAU,
          r: rand() * 2.15 + 1,
          speed: 0.45 + rand(),
          id: rand(),
          yellow: x > 360 && data[i] > 170 && data[i + 2] < 142,
          edge,
        })
      }
  }
  function particles(t, form, beam) {
    g.save()
    g.globalCompositeOperation = 'lighter'
    const spin = (1 - form) * 1.4,
      cs = Math.cos(spin),
      sn = Math.sin(spin)
    for (const a of cloud) {
      const f = s(0.85 + a.id * 0.68, 2.19 + a.id * 0.68, t),
        beta = a.angle + t * a.speed * 1.52
      const arc = Math.sin(f * PI),
        r = (327 + (a.id - 0.5) * 18) * (1 + 0.52 * arc)
      const depth = mix(282 * Math.sin(a.angle * 2), a.z, f) * arc
      const k = 1060 / (1060 - depth)
      const x = mix(r * Math.cos(beta), a.x * cs + a.z * sn, f) * k,
        y = mix(r * Math.sin(beta), a.y, f) * k
      if (x < beam - 8) continue
      g.globalAlpha = (a.edge ? 0.95 : 0.29) * (0.48 + 0.52 * f)
      g.fillStyle = a.yellow ? '#ffbf2b' : a.edge ? '#95cfff' : '#509dff'
      const size = a.r * k * (0.67 + f * 0.74)
      g.fillRect(x, y, size, size)
    }
    g.restore()
  }
  function scene(t) {
    const w = innerWidth,
      h = innerHeight
    sky.style.background = 'transparent'
    const ratio = Math.min(2, devicePixelRatio, Math.sqrt(2300000 / (w * h)))
    if (sky.width !== Math.round(w * ratio) || sky.height !== Math.round(h * ratio)) {
      sky.width = Math.round(w * ratio)
      sky.height = Math.round(h * ratio)
    }
    const form = e(0.9, 2.87, t),
      scan = e(3, 4.39, t),
      land = e(4.34, 5.96, t)
    const beam = -399 + 798 * scan
    const scale = mix(
      Math.min(w / 905, h / 957) * (1 + 0.96 * (1 - out(0, 1.63, t)) + 0.11 * Math.sin(form * PI)),
      anchor?.unit || 1,
      land,
    )
    const x = mix(w / 2, anchor?.x || w / 2, land),
      y = mix(h / 2, anchor?.y || h / 2, land)
    const phase = -PI * 0.52 + TAU * (out(0, 3.47, t) * 1.24 + t * 0.045) + land * 1.8
    const r = 329 + 46 * form
    g.setTransform(ratio, 0, 0, ratio, 0, 0)
    g.clearRect(0, 0, w, h)
    g.globalAlpha = 1 - s(4.45, 5.83, t)
    rect(0, 0, w, h, '#040a1d')
    glow(x, y, w * 0.8, h * 0.96, '#142e65')
    glow(x, y, 560 * scale, 550 * scale, '#1656bdcc')
    for (let i = 0; i < 240; i++) {
      const z = 1 + (i % 17) * 0.06
      const dx = Math.sin(i * 126.81) * w * 0.43,
        dy = Math.cos(i * 234.77) * h * 0.42
      const drift = 1 + 0.13 * Math.sin(i * 0.71 + t * 0.47) + 0.19 * form
      rect(x + dx * z * drift, y + dy * z * drift, z * 0.82, z * 0.82, i % 5 ? '#81b6ff62' : '#fce399ac')
    }
    g.save()
    g.translate(x, y)
    g.scale(scale, scale)
    g.rotate(-0.19 * (1 - out(0, 1.86, t)))
    fade(1 - s(0.95, 1.94, t), () => shiftClock(t))
    for (let i = 0; i < 4; i++) {
      const a = phase - i * 0.15
      ring(0, 0, r + 13 * i, '#96bff65c', 1.25)
      ring(0, 0, r + 13 * i, i === 1 ? gold : ice, i === 1 ? 3.2 : 1, a - 0.26 - i * 0.04, a)
    }
    for (let j = 0; j < 120; j++) {
      const a = (j * TAU) / 120,
        h = j % 10 === 0 ? 27 : j % 5 === 0 ? 15 : 6
      line(
        (r - 7) * Math.cos(a),
        (r - 7) * Math.sin(a),
        (r - 7 - h) * Math.cos(a),
        (r - 7 - h) * Math.sin(a),
        j % 10 === 0 ? ice : '#87b5fc80',
        1.6,
      )
    }
    fade(1 - s(1.02, 1.82, t), () => {
      for (let i = 0; i < 12; i++) {
        let a = (i * TAU) / 12 - PI * 0.5
        txt(String(i || 12), 269 * Math.cos(a), 269 * Math.sin(a) + 9, 27, '#ffffff', 650, 'center')
      }
      g.shadowColor = navy
      g.shadowBlur = 9
      line(0, 0, 161 * Math.cos(phase * 0.19), 161 * Math.sin(phase * 0.19), '#fff', 7)
      line(0, 0, r * Math.cos(phase), r * Math.sin(phase), gold, 5)
      dot(0, 0, 13, gold)
    })
    const sx = (r + 13) * Math.cos(phase),
      sy = (r + 13) * Math.sin(phase)
    dot(sx, sy, 7, gold)
    glow(sx, sy, 70, 70, '#ffe790ad')
    glow(sx, sy, 148, 6, '#ffe7abaf')
    if (t < 4.4) particles(t, form, beam)
    if (w * 0.5 > scale * 641)
      fade(s(1.82, 2.58, t) * (1 - s(4, 4.42, t)), () => {
        micro('MX-041', -485, 7, ice, 24, 'right')
        line(-470, 0, -401, 0, ice, 1)
        dot(-401, 0, 4, ice)
        line(401, 0, 470, 0, gold, 1)
        dot(401, 0, 4, gold)
        micro('B2', 485, 7, gold, 24)
      })
    g.restore()
    g.globalAlpha = 1
    if (anchor) {
      const zoom = scale / anchor.unit
      model.style.transform =
        'translate3d(' +
        (x - anchor.size / 2) +
        'px,' +
        (y - anchor.size / 2) +
        'px,0) scale(' +
        zoom +
        ')'
      model.style.clipPath = 'inset(0 ' + 100 * (1 - scan) + '% 0 0)'
    }
    const edge = x + beam * scale
    fade(s(2.96, 3.23, t) * (1 - s(4.08, 4.42, t)), () => {
      glow(edge, y, 112 * scale, 456 * scale, '#6ee4ffae')
      glow(edge, y, 16 * scale, 377 * scale, '#92f4ffdd')
      line(edge, y - 366 * scale, edge, y + 366 * scale, '#efffff', 2)
      glow(edge, y - 102 * scale, 203 * scale, 5 * scale, '#affaffcf')
    })
    layer.style.setProperty('--played', cl(t / 6.12))
    skip.style.opacity = 1 - s(4.4, 4.9, t)
    root.style.setProperty('--arrival', s(4.95, 6.08, t))
    root.style.setProperty('--buttons-in', s(w <= 900 ? 5.59 : 5.28, 6.09, t))
  }
  function stop() {
    if (!active) {
      root.classList.remove('signal-start')
      return
    }
    active = false
    events.abort()
    clearTimeout(timeout)
    cancelAnimationFrame(frame)
    layer.hidden = true
    root.classList.remove('signal-start')
    root.style.removeProperty('--arrival')
    root.style.removeProperty('--buttons-in')
    cloud = []
    anchor = null
    sky.width = model.width = 1
  }
  function tick(now) {
    if (!active) return
    try {
      if (reduced() || scrollY > 1 || !root.classList.contains('signal-start')) return stop()
      started ??= now
      const t = (now - started) / 1000
      if (t >= 6.12) return stop()
      if (!anchor && t > 0.8) started = now - 800
      scene(Math.min(t, anchor ? 7 : 0.8))
      frame = requestAnimationFrame(tick)
    } catch (error) {
      stop()
      console.warn('Opening skipped', error)
    }
  }
  function start() {
    if (active || reduced() || scrollY > 1) return stop()
    active = true
    started = null
    events = new AbortController()
    const opts = { signal: events.signal, passive: true }
    addEventListener(
      'scroll',
      () => {
        if (scrollY > 1) stop()
      },
      opts,
    )
    for (const event of ['wheel', 'touchmove', 'pagehide']) addEventListener(event, stop, opts)
    addEventListener(
      'keydown',
      (event) => {
        if (['Escape', 'Tab', ' ', 'Enter', 'ArrowDown', 'PageDown', 'End'].includes(event.key)) stop()
      },
      opts,
    )
    skip.onclick = stop
    timeout = setTimeout(stop, 8900)
    try {
      sessionStorage.setItem('da.signal', 'seen')
    } catch {}
    root.classList.add('signal-start')
    layer.hidden = false
    sky.style.background = '#040a1d'
    model.style.clipPath = 'inset(0 100% 0 0)'
    frame = requestAnimationFrame(tick)
  }
  clearTimeout(window.signalGuard)
  if (root.classList.contains('signal-start')) start()
  replay.onclick = () => {
    if (reduced()) return
    if (scrollY > 1) scrollTo({ top: 0, behavior: 'instant' })
    requestAnimationFrame(() => {
      start()
      redraw()
    })
  }
  return { capture, stop }
}
