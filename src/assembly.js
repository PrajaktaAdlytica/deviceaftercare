// Option D is the texture atlas. Coordinates describe the silhouettes and through-holes
// in its original 1448 × 1086 studio projection. All parts share the same units.
import { internals } from './interior.js'
const original = [
  {
    name: 'Mounting frame',
    tint: 0x8d8b8a,
    thickness: 18,
    paths: [
      'M 925 430 Q 925 420 935 418 L 939 394 Q 941 379 953 376 L 1038 355 Q 1051 353 1051 363 L 1047 706 Q 1046 721 1039 727 L 973 755 Q 939 758 938 740 L 935 723 Q 925 722 925 715 L 925 668 Q 925 658 933 656 L 934 478 Q 925 472 925 467 Z',
      'M 979 425 Q 979 417 988 415 L 1019 407 L 1019 576 Q 1020 583 1012 585 L 987 594 Q 978 597 978 612 L 978 655 Q 977 666 967 668 L 965 668 L 966 478 Q 966 468 972 466 Q 979 465 979 455 Z',
      'M 1001 640 L 1027 630 Q 1035 628 1038 633 Q 1037 642 1031 644 L 1006 655 Q 999 657 1001 640 Z',
    ],
    depth(x) {
      return -72 - 2.42 * (x - 924)
    },
  },
  {
    name: 'B2 board',
    tint: 0x152645,
    thickness: 13,
    paths: [
      'M 1060 454 L 1069 451 L 1069 421 Q 1070 415 1077 413 L 1094 408 Q 1103 405 1104 382 Q 1104 373 1111 371 L 1182 352 Q 1195 349 1196 362 L 1193 705 Q 1192 720 1184 723 L 1098 757 Q 1082 759 1081 747 L 1081 716 Q 1081 711 1070 710 L 1069 687 L 1060 684 Z',
    ],
    depth(x) {
      return -20 - 2.32 * (x - 1059)
    },
  },
  {
    name: 'B2 cover',
    tint: 0xeaa411,
    thickness: 24,
    paths: [
      'M 1208 465 Q 1209 458 1221 458 L 1221 439 Q 1212 439 1212 435 L 1212 412 Q 1213 405 1223 401 Q 1228 383 1242 379 L 1370 341 L 1413 344 Q 1426 344 1425 367 L 1423 700 Q 1423 724 1411 733 L 1286 786 L 1230 782 Q 1225 782 1222 777 Q 1211 778 1211 764 L 1211 743 Q 1212 739 1220 738 L 1220 735 L 1208 732 L 1208 693 L 1220 688 L 1220 505 L 1208 505 Z',
    ],
    depth(x) {
      return 17 - Math.max(0, x - 1274) * 2.16
    },
  },
]
// The front rim carries the controls. The glass nests inside its opening.
// A slightly oversized undercut on each shell conceals antialiasing seams.
export const display =
  'M 54 690 L 85 301 Q 89 261 125 262 L 682 299 Q 724 301 722 342 L 694 746 Q 692 789 651 786 L 88 725 Q 53 723 54 690 Z'
const glassHole =
  'M 57 690 L 88 301 Q 92 264 125 265 L 682 302 Q 721 304 719 342 L 691 746 Q 689 786 651 783 L 88 722 Q 56 720 57 690 Z'
const shell =
  'M 25 694 L 57 305 Q 61 239 123 220 L 690 250 Q 781 259 770 355 L 738 867 Q 732 948 671 956 L 121 900 Q 31 894 29 801 Z'
const rear =
  'M 108 265 L 125 233 L 143 220 L 235 195 L 339 192 L 376 196 L 717 218 L 843 227 Q 929 235 923 315 L 910 801 Q 908 860 835 886 Q 820 910 779 911 L 691 950 Q 681 978 614 968 L 600 952 L 216 909 Q 201 924 146 916 L 134 900 L 139 857 L 694 881 L 749 319 L 148 273 Z'
const grip =
  'M 235 195 C 300 104 316 70 420 64 Q 511 64 670 81 C 780 92 786 162 844 226 L 769 236 Q 744 238 728 217 L 717 217 Q 709 134 645 132 L 424 113 Q 360 126 355 181 Q 359 195 376 196 L 343 192 Z'
const inner =
  'M 60 766 L 90 301 Q 94 222 161 224 L 693 254 Q 774 255 764 352 L 730 869 Q 721 950 637 937 L 135 884 Q 54 879 60 766 Z'
const shield =
  'M 97 765 L 125 328 Q 128 267 187 270 L 648 300 Q 707 303 699 361 L 672 805 Q 670 854 617 849 L 146 806 Q 95 802 97 765 Z'
const logic =
  'M 100 773 L 126 312 Q 128 282 160 284 L 650 310 Q 695 311 692 354 L 664 807 Q 663 838 625 835 L 142 798 Q 99 796 100 773 Z'
const depth = (x, y) => (x + 0.065 * (y - 520) - 390) * 0.275
const body = (x, y) =>
  depth(x, y) - Math.max(0, (x + 0.065 * (y - 520) - 726) * 2.48, (208 + 0.06 * x - y) * 4.9)
function layer(name, path, tint, thickness, ax = 400, ay = 560, material = 'art', depthFn = depth) {
  return { name, paths: [path], tint, thickness, ax, ay, material, depth: depthFn }
}
export const parts = [
  layer('rear', rear, 0xbfb9b0, 32, 400, 560, 'art', body),
  layer('housing', inner, 0xb6afa3, 14, 400, 560, 'housing'),
  layer('handle', grip, 0xd3cbbf, 41, 525, 155, 'art', (x, y) => depth(x, y) - 180),
  layer('shield', shield, 0x87909c, 24, 400, 560, 'shield'),
  layer('logic', logic, 0x052032, 16, 400, 560, 'logic'),
  { ...layer('fascia', shell, 0xd3cbc3, 49), paths: [shell, glassHole] },
  layer('screen', display, 0x15234b, 20, 389, 524),
  ...original.map((part, i) => ({ ...part, ax: [924, 1059, 1207][i], ay: 550, material: 'art' })),
]
export function materials(img) {
  const { maps, relief } = internals()
  return { maps: { ...maps, art: img }, relief }
}
const smooth = (a, b, t) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
const mix = (a, b, k) => a + (b - a) * k
// Units are calibrated to the original studio artwork. The turn is a common
// camera movement with a small, rigid counter-rotation on each side component.
export function assembly(t, hour, yaw, { w, h, mobile, viewTop, viewHeight, copyBottom }) {
  const portrait = mobile && w / viewHeight < 1.22
  const center = smooth(0.07, 0.36, t),
    open = smooth(0.15, 0.975, t)
  const release = smooth(0.12, 0.82, t),
    rim = smooth(0.19, 0.85, t),
    logic = smooth(0.27, 0.88, t)
  const shield = smooth(0.41, 0.92, t),
    handle = smooth(0.31, 0.78, t)
  const bracket = smooth(0.47, 0.9, t),
    board = smooth(0.39, 0.87, t),
    shell = smooth(0.255, 0.785, t)
  const angle = smooth(0.09, 0.84, t),
    arc = Math.sin(angle * Math.PI)
  // A gentle push into the display opens into a wider inspection angle.
  const fromX = mobile ? w * 0.5 : w * 0.727
  const fromY = mobile ? (copyBottom + h) / 2 : h * 0.501
  const initial = mobile ? Math.min((h - copyBottom) / 971, w / 1040) : Math.min(h / 1015, w / 1930)
  const final = portrait
    ? Math.min(w / 1650, viewHeight / 2690)
    : Math.min(w / 3210, viewHeight / 1330)
  let zoom =
    mix(initial, final, smooth(0.285, 0.955, t)) *
    (1 + 0.03 * Math.sin(Math.PI * smooth(0.04, 0.34, t))) *
    (1 - 0.35 * Math.abs(yaw))
  const x = mix(fromX, w * 0.5, center),
    y = mix(fromY, viewTop + viewHeight * 0.5, center)
  const turn = yaw - (portrait ? 0.25 : 0.62) * angle - 0.052 * arc
  const pitch = (portrait ? 0.685 : 0.157) * angle + 0.04 * arc
  const roll = (portrait ? 0.115 : -0.028) * angle
  // Separation is measured from the rear shell. The bracket, module and
  // mounting posts inherit that translation before they leave their sockets.
  const housingX = portrait ? -188 * open : 302 * open,
    housingY = portrait ? -660 * open : -100 * open
  const baseX = -100 * (1 - open),
    baseY = 36 * (1 - open)
  function pose(i, dx, dy, z, ry = 0, rx = 0, rz = 0) {
    const part = parts[i]
    return {
      x: x + (baseX + part.ax - 400 + dx) * zoom,
      y: y + (baseY + part.ay - 560 + dy) * zoom,
      z,
      ry: turn + ry,
      rx: pitch + rx,
      rz: roll + rz,
    }
  }
  const poses = [
    pose(0, housingX, housingY, -380 * open),
    pose(1, housingX, housingY, -380 * open),
    pose(
      2,
      housingX + (portrait ? -20 : 55) * handle,
      housingY - (portrait ? 180 : 103) * handle,
      -380 * open,
      0,
      -0.1 * handle,
    ),
    pose(
      3,
      housingX - (portrait ? -70 : 449) * shield,
      housingY + (portrait ? 572 : 104) * shield,
      -155 * open,
    ),
    pose(
      4,
      housingX - (portrait ? -158 : 875) * logic,
      housingY + (portrait ? 1050 : 211) * logic,
      105 * open,
    ),
    pose(
      5,
      housingX - (portrait ? -260 : 1395) * rim,
      housingY + (portrait ? 1570 : 314) * rim,
      360 * open,
    ),
    pose(
      6,
      housingX - (portrait ? -388 : 1920) * release,
      housingY + (portrait ? 2190 : 421) * release,
      655 * open,
      -0.02 * release,
      -0.035 * release,
    ),
  ]
  for (let j = 0; j < 3; j++) {
    const slide = [bracket, board, shell][j],
      originalX = [-114, -249, -404][j]
    const ex = portrait ? [101, 143, 174][j] : [151, 232, 320][j]
    const ey = portrait ? [-150, 108, 374][j] : [-31, -62, -96][j]
    poses.push(
      pose(
        7 + j,
        housingX + mix(originalX, ex, slide),
        housingY + mix([-5, -8, -12][j], ey, slide),
        -200 * open,
        (portrait ? 0.2 : 0.48) * angle + [0.039, 0.018, 0.104][j] * (1 - slide),
        -pitch * 0.8 * angle,
      ),
    )
  }
  const frame = fit(poses, zoom, w, viewTop, viewHeight, smooth(0.07, 0.325, t))
  return { w, h, poses, ...frame, hour, t, open, center, portrait }
}

// Fixed-angle canvas fallback shares the same part contours, camera framing and timing.
export function projection(canvas, { maps }) {
  const context = canvas.getContext('2d')
  const masks = parts.map((p) => new Path2D(p.paths.join(' ')))
  return ({ poses, zoom, hour, w, h }) => {
    const scale = Math.min(2, devicePixelRatio)
    const width = Math.round(w * scale),
      height = Math.round(h * scale)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    context.setTransform(scale, 0, 0, scale, 0, 0)
    context.clearRect(0, 0, w, h)
    masks.forEach((path, i) => {
      if (poses[i].hidden) return
      const { x, y, rx, ry, rz } = poses[i],
        part = parts[i]
      context.save()
      context.translate(x, y)
      context.rotate(-rz)
      const slope = i > 6 ? (i === 9 ? 1.45 : 2.2) : -0.275
      context.transform(
        zoom * (Math.cos(ry) - slope * Math.sin(ry)),
        zoom * (-Math.sin(rx) * (slope * Math.cos(ry) + Math.sin(ry))),
        0,
        zoom * Math.cos(rx),
        0,
        0,
      )
      context.translate(-part.ax, -part.ay)
      context.clip(path, 'evenodd')
      const source = maps[part.material]
      const factor = part.material === 'art' ? 1 : 1.32
      context.drawImage(
        source,
        0,
        0,
        (source.naturalWidth || source.width) / factor,
        (source.naturalHeight || source.height) / factor,
      )
      context.restore()
    })
    canvas.style.filter =
      hour === 12
        ? 'none'
        : 'sepia(' +
          Math.abs(hour - 12) * 0.068 +
          ') brightness(' +
          (1 - Math.abs(hour - 12) * 0.027) +
          ')'
  }
}

// Compute the active shot from the projected hulls, including the back edges.
// Soft minima anticipate the frame boundary, avoiding a hard stop on resize.
const hulls = parts.map((part) => {
  const c = part.paths[0].split(' ').map(Number).filter(Number.isFinite)
  const points = []
  for (let i = 0; i < c.length; i += 2) {
    const a = c[i],
      b = c[i + 1],
      z = part.depth(a, b) - part.depth(part.ax, part.ay)
    for (const offset of [0, -part.thickness]) points.push([a - part.ax, part.ay - b, z + offset])
  }
  return points
})
const softMin = (a, b, k) =>
  Math.min(a, b) - Math.pow(Math.max(0, k - Math.abs(a - b)), 2) / (4 * k)
function fit(poses, zoom, w, top, h, follow) {
  let left = Infinity,
    right = -Infinity,
    up = Infinity,
    down = -Infinity
  poses.forEach((p, i) => {
    const cx = Math.cos(p.rx),
      sx = Math.sin(p.rx),
      cy = Math.cos(p.ry),
      sy = Math.sin(p.ry),
      cz = Math.cos(p.rz),
      sz = Math.sin(p.rz)
    for (const [u, v, d] of hulls[i]) {
      const x1 = u * cy + d * sy,
        y1 = v * cx - (d * cy - u * sy) * sx
      const px = p.x + (x1 * cz - y1 * sz) * zoom,
        py = p.y - (x1 * sz + y1 * cz) * zoom
      left = Math.min(left, px)
      right = Math.max(right, px)
      up = Math.min(up, py)
      down = Math.max(down, py)
    }
  })
  const scale = mix(
    1,
    softMin(1, softMin((w * 0.964) / (right - left), (h * 0.92) / (down - up), 0.09), 0.115),
    follow,
  )
  const dx = mix(0, w * 0.5 - (left + right) * 0.5, follow),
    dy = mix(0, top + h * 0.5 - (up + down) * 0.5, follow)
  const frameX = (v) => w / 2 + scale * (v + dx - w / 2)
  const frameY = (v) => top + h / 2 + scale * (v + dy - top - h / 2)
  for (const p of poses) {
    p.x = frameX(p.x)
    p.y = frameY(p.y)
  }
  return {
    zoom: zoom * scale,
    x: frameX((left + right) * 0.5),
    y: frameY((up + down) * 0.5),
    bottom: frameY(down),
  }
}
