import { assembly, parts } from './src/assembly.js'
const shapes = parts.map((p) => p.paths[0].split(' ').map(Number).filter(Number.isFinite))
for (let [w, h, copyBottom, viewTop] of [
  [1343, 626, 0, 0],
  [999, 522, 0, 0],
  [369, 680, 302, 0],
  [302, 632, 354, 262],
  [726, 840, 338, 0],
  [1620, 475, 0, 120],
  [956, 475, 0, 0],
  [845, 515, 315, 180],
  [1030, 510, 0, 0],
]) {
  const layout = { w, h, mobile: w < 900, copyBottom, viewTop, viewHeight: h - viewTop }
  let worst = [Infinity],
    bad = []
  for (let yaw of [0, -Math.PI / 30, Math.PI / 30])
    for (let t = 0; t < 1.001; t += 0.005) {
      const { poses, zoom } = assembly(t, 12, yaw, layout)
      poses.forEach(({ x, y, rx, ry, rz }, i) => {
        const p = parts[i],
          a = shapes[i]
        for (let j = 0; j < a.length; j += 2)
          for (const back of [0, -p.thickness]) {
            const X = a[j] - p.ax,
              Y = p.ay - a[j + 1],
              Z = p.depth(a[j], a[j + 1]) - p.depth(p.ax, p.ay) + back
            const u = X * Math.cos(ry) + Z * Math.sin(ry),
              v = Y * Math.cos(rx) + (X * Math.sin(ry) - Z * Math.cos(ry)) * Math.sin(rx)
            const px = x + (u * Math.cos(rz) - v * Math.sin(rz)) * zoom,
              py = y - (v * Math.cos(rz) + u * Math.sin(rz)) * zoom
            const margin = Math.min(px, w - px, py, h - py)
            if (margin < worst[0]) worst = [margin, t, yaw, i]
            if (margin < -1) bad.push(i)
          }
      })
    }
  console.log(
    w,
    h,
    worst.map((i) => i.toFixed(2)),
    new Set(bad),
  )
}
