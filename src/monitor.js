import * as T from 'three'
import { parts } from './assembly.js'

// Each texture patch sits on a separate solid. Project UVs once, before
// displacing the surface into the depths of the glass, rim and recesses.
function outline(data) {
  const path = new T.Shape(),
    tokens = data.split(' ')
  for (let i = 0; i < tokens.length;) {
    const read = () => Number(tokens[i++])
    switch (tokens[i++]) {
      case 'M':
        path.moveTo(read(), read())
        break
      case 'L':
        path.lineTo(read(), read())
        break
      case 'Q':
        path.quadraticCurveTo(read(), read(), read(), read())
        break
      case 'C':
        path.bezierCurveTo(read(), read(), read(), read(), read(), read())
        break
      case 'Z':
        path.closePath()
        break
    }
  }
  return path
}
function solid(part, source, relief) {
  const [shape, ...holes] = part.paths.map(outline)
  shape.holes = holes
  const original = new T.ExtrudeGeometry(shape, {
    depth: part.thickness,
    curveSegments: 12,
    bevelEnabled: false,
  })
  // Split the mesh wherever the surface changes direction. This keeps the
  // front and right wall continuous, including the rim on the B2 cover.
  const cuts =
    part === parts[0]
      ? [
          (v) => v.x + 0.065 * (v.y - 520) - 726,
          (v) => v.y - 208 - 0.06 * v.x,
          (v) => (v.x + 0.065 * (v.y - 520) - 726) * 2.48 - (208 + 0.06 * v.x - v.y) * 4.9,
        ]
      : part.name === 'B2 cover'
        ? [(v) => v.x - 1274]
        : []
  const coords = [],
    uv = [],
    edges = []
  let elevation = 0,
    tint = new T.Color(part.tint)
  const colors = []
  function add(poly, side, level = 0) {
    if (poly.length < 3) return
    if (level < cuts.length) {
      const cut = cuts[level],
        lo = [],
        hi = []
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i],
          b = poly[(i + 1) % poly.length]
        const d = cut(a),
          e = cut(b)
        if (d <= 0) lo.push(a)
        if (d >= 0) hi.push(a)
        if (d * e < 0) {
          const crossing = a.clone().lerp(b, d / (d - e))
          lo.push(crossing)
          hi.push(crossing)
        }
      }
      add(lo, side, level + 1)
      add(hi, side, level + 1)
      return
    }
    for (let i = 2; i < poly.length; i++)
      for (const v of [poly[0], poly[i - 1], poly[i]]) {
        coords.push(v.x, -v.y, part.depth(v.x, v.y) + v.z - part.thickness + elevation)
        const f = part.material === 'art' ? 1 : 1.32
        uv.push(
          (v.x * f) / (source.naturalWidth || source.width),
          1 - (v.y * f) / (source.naturalHeight || source.height),
        )
        colors.push(tint.r, tint.g, tint.b)
        edges.push(side ? 1 : 0)
      }
  }
  const attr = original.attributes.position
  for (let i = 0; i < attr.count; i += 3) {
    const tri = [0, 1, 2].map((j) => new T.Vector3().fromBufferAttribute(attr, i + j))
    add(
      tri,
      tri.some((v) => v.z === 0),
    )
  }
  original.dispose()
  // Package geometry is batched with the carrier PCB in a single draw call.
  for (const item of relief.filter((r) => r.name === part.name)) {
    const { x, y, w, h, r, thickness, color } = item
    const box = new T.Shape()
    box.moveTo(x + r, y)
    box.lineTo(x + w - r, y)
    box.quadraticCurveTo(x + w, y, x + w, y + r)
    box.lineTo(x + w, y + h - r)
    box.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
    box.lineTo(x + r, y + h)
    box.quadraticCurveTo(x, y + h, x, y + h - r)
    box.lineTo(x, y + r)
    box.quadraticCurveTo(x, y, x + r, y)
    const volume = new T.ExtrudeGeometry(box, {
      depth: thickness,
      curveSegments: 5,
      bevelEnabled: false,
    })
    const attr = volume.attributes.position
    elevation = part.thickness
    tint = new T.Color(color)
    for (let j = 0; j < attr.count; j += 3) {
      const tri = [0, 1, 2].map((k) => new T.Vector3().fromBufferAttribute(attr, j + k))
      add(
        tri,
        tri.some((v) => v.z === 0),
      )
    }
    volume.dispose()
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('sideTint', new T.Float32BufferAttribute(colors, 3))
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('edge', new T.Float32BufferAttribute(edges, 1))
  return geo
}

function material(atlas, part, index) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      art: { value: atlas },

      id: { value: index },
      progress: { value: 0 },
      gap: { value: 0 },
      sunlight: { value: 0 },
    },
    vertexShader: `
      varying vec2 imageUV;
      varying float rim;
      attribute float edge;
      attribute vec3 sideTint;
      varying vec3 sideColor;
      uniform float id;
      void main(){
        imageUV=uv;
        rim=edge; sideColor=sideTint;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_Position.z=gl_Position.z*.115+.8-.18*id;
      }`,
    fragmentShader: `
      varying vec2 imageUV;
      varying float rim;
      uniform sampler2D art;
      varying vec3 sideColor;
      uniform float sunlight, progress, gap, id;
      void main(){
        vec2 xy = vec2(imageUV.x,1.-imageUV.y)*vec2(1448.,1086.);
        vec3 edgeLight=sideColor*(.56+.34*imageUV.y+.14*cos(14.*imageUV.y));
        vec3 color=mix(texture2D(art,imageUV).rgb,edgeLight,rim);
        float lamp=(imageUV.x-.45)*sunlight;
        color *= 1.+lamp*.58-abs(sunlight)*vec3(.11,.24,.41);
        // Short contact shadows recede as the board and bracket clear the socket.
        float port=smoothstep(758.,824.,xy.x)*(1.-smoothstep(192.,255.,abs(xy.y-548.)));
        float ao=id<.5?port*.38:(id>8.5?0.:(id>6.5?.4:(id==1.||id==3.||id==4.?.33:0.)));
        color *= 1.-ao*(1.-smoothstep(0.,.4,gap));
        // A soft studio reflection traverses the glass during the camera move.
        float d=(xy.x+.44*xy.y- mix(95.,1940.,progress) - sunlight*165.)/160.;
        float reflection=exp(-d*d)*sin(3.14159*progress);
        color+=vec3(.048,.065,.102)*reflection*(1.-rim);
        if(id==6.)color+=vec3(.08,.13,.2)*exp(-d*d*8.)*sin(progress*3.14159);
        if(id==1.||id==3.||id==4.)color*=.82+.25*imageUV.y;
        if(id==1.){
          float interiorShade=1.-smoothstep(.03,.49,imageUV.x);
          color*=1.-interiorShade*.45;
        }
        if(id==3.||id==4.){
          // Narrow honey-coloured edge light across the shielding and chip tops.
          float sweep=(imageUV.x-.26*imageUV.y+1.25-2.27*progress)*7.;
          color+=vec3(.155,.13,.092)*exp(-sweep*sweep)*(.4+.6*rim);
        }
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  })
}
export function studio(canvas, { maps, relief }) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-724, 724, 543, -543, 1, 4800)
  camera.position.z = 2500
  const textures = {}
  for (const [id, source] of Object.entries(maps)) {
    const texture = new T.Texture(source)
    texture.colorSpace = T.SRGBColorSpace
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
    texture.needsUpdate = true
    textures[id] = texture
  }
  const objects = parts.map((part, i) => {
    const { ax, ay } = part
    const geo = solid(part, maps[part.material], relief)
    geo.translate(-ax, ay, -part.depth(ax, ay))
    const mesh = new T.Mesh(geo, material(textures[part.material], part, i))
    mesh.material.side = T.BackSide
    scene.add(mesh)
    return mesh
  })
  let width = 0,
    height = 0
  return ({ poses, zoom, hour, t, open, w, h }) => {
    if (!w || !h) return
    if (w !== width || h !== height) {
      const ratio = Math.min(2, Math.max(1.3, devicePixelRatio), Math.sqrt(2550000 / (w * h)))
      renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false)
      Object.assign(camera, { left: 0, right: w, top: 0, bottom: -h })
      camera.updateProjectionMatrix()
      width = w
      height = h
    }
    objects.forEach((mesh, i) => {
      const { x, y, z, ry, rx, rz } = poses[i]
      mesh.visible = !poses[i].hidden
      mesh.position.set(x, -y, z * zoom)
      mesh.rotation.set(rx, ry, rz, 'ZXY')
      mesh.scale.setScalar(zoom)
      const u = mesh.material.uniforms
      u.progress.value = t
      u.sunlight.value = (hour - 12) / 6
      u.gap.value = open
    })
    renderer.render(scene, camera)
  }
}
