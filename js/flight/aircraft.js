import * as T from './three.min.js'

const pi = Math.PI
const paint = (color, metalness = 0, roughness = 0.55) =>
  new T.MeshStandardMaterial({ color, metalness, roughness })
const ivory = paint(0xfff5d9),
  red = paint(0xf52d13),
  ink = paint(0x121722)
const alloy = paint(0xa0abbe, 0.6, 0.28),
  gold = paint(0xff9b13, 0.42, 0.28)
const rubber = paint(0x22212a),
  seam = paint(0x827562)
function mount(parent, object, x, y, z) {
  parent.add(object)
  object.position.set(x, y, z)
  return object
}
function part(parent, geometry, material, x, y, z) {
  const mesh = new T.Mesh(geometry, material)
  mesh.castShadow = mesh.receiveShadow = true
  return mount(parent, mesh, x, y, z)
}
const box = (p, m, x, y, z, w, h, l, r = 0.012) =>
  part(p, new T.RoundedBoxGeometry(w, h, l, 2, r), m, x, y, z)
function oval(p, m, x, y, z, w, h, l) {
  const mesh = part(p, new T.SphereGeometry(1, 40, 24), m, x, y, z)
  mesh.scale.set(w, h, l)
  return mesh
}
function shaft(p, m, x, y, z, r, l, end = r) {
  const mesh = part(p, new T.CylinderGeometry(end, r, l, 40), m, x, y, z)
  mesh.rotation.x = pi / 2
  return mesh
}
function wire(p, m, r, ...path) {
  const curve = new T.CatmullRomCurve3(path.map((v) => new T.Vector3(...v)))
  return part(p, new T.TubeGeometry(curve, 32, r, 8), m, 0, 0, 0)
}
function label(p, txt, x, y, z, w, h, color) {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 256
  const ctx = c.getContext('2d')
  ctx.font = 'italic 1000 206px Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillStyle = color
  ctx.fillText(txt, 512, 204, 1000)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const decal = part(
    p,
    new T.PlaneGeometry(w, h),
    new T.MeshStandardMaterial({ map, transparent: true, depthWrite: false }),
    x,
    y,
    z,
  )
  decal.castShadow = false
  return decal
}

// Rings of clipped corners give the fuselage its folded foam-board cross section.
function fuselage(p, engine) {
  const rings = [
    [-2.68, 0.052, 0.12, 0.04],
    [-1.7, 0.117, 0.18, 0.03],
    [-0.45, 0.292, 0.286, 0],
    [0.6, 0.33, 0.32, 0],
    [1.26, 0.29, 0.28, 0],
    [1.47, 0.255, 0.244, 0],
  ]
  const positions = [],
    indices = []
  rings.forEach(([z, w, h, y], i) => {
    const section = [
      [-0.75, 1],
      [0.75, 1],
      [1, 0.69],
      [1, -0.72],
      [0.75, -1],
      [-0.75, -1],
      [-1, -0.72],
      [-1, 0.69],
    ]
    section.forEach(([u, v], j) => {
      positions.push(u * w, v * h + y, z)
      if (!i) return
      const k = i * 8 + j,
        n = i * 8 + ((j + 1) % 8)
      indices.push(k - 8, k, n, n, n - 8, k - 8)
    })
  })
  const hull = new T.BufferGeometry()
  hull.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  hull.setIndex(indices)
  hull.computeVertexNormals()
  part(p, hull, ivory, 0, 0, 0)
  for (const s of [-1, 1]) {
    wire(
      p,
      red,
      0.025,
      [s * 0.062, 0.059, -2.61],
      [s * 0.128, 0.045, -1.7],
      [s * 0.299, 0.01, -0.45],
      [s * 0.331, 0, 0.59],
      [s * 0.28, 0, 1.39],
    )
    wire(
      p,
      ink,
      0.009,
      [s * 0.062, -0.002, -2.61],
      [s * 0.128, -0.019, -1.7],
      [s * 0.299, -0.054, -0.45],
      [s * 0.331, -0.064, 0.59],
    )
  }
  box(p, red, 0, 0, 1.31, 0.582, 0.56, 0.34, 0.108)
  box(p, ink, 0, 0, 1.48, 0.49, 0.46, 0.06, 0.095)
  for (let i = 0; i < 4; i++)
    box(p, ink, 0.294, 0.04, 1.2 + i * 0.056, 0.012, 0.159, 0.03).rotation.x = -0.24
  p = engine
  for (const [z, r, l, m] of [
    [1.56, 0.158, 0.14, alloy],
    [1.65, 0.17, 0.18, gold],
    [1.76, 0.14, 0.04, ink],
    [1.8, 0.06, 0.12, alloy],
  ]) {
    shaft(p, m, 0, 0, z, r, l)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6
    shaft(p, ink, 0.162 * Math.cos(a), 0.162 * Math.sin(a), 1.65, 0.013, 0.119)
  }
  wire(p, red, 0.018, [0, 0.136, 1.53], [0.22, 0.24, 1.54], [0.12, 0.31, 1.35], [0.04, 0.29, 1])
  wire(p, ink, 0.018, [0.04, 0.136, 1.53], [0.24, 0.25, 1.54], [0.14, 0.32, 1.35], [0.07, 0.29, 1])
}

function wings(p, s) {
  const wing = mount(p, new T.Group(), s * 0.21, -0.128, 0.354)
  wing.rotation.z = s * 0.07
  const panel = (x, w, m) => box(wing, m, s * x, 0, 0, w, 0.134, 1.11, 0.057)
  panel(1.255, 2.51, ivory)
  panel(2.58, 0.14, red)
  panel(2.717, 0.135, ivory)
  panel(2.99, 0.42, red)
  box(wing, ink, s * 1.34, 0.063, -0.325, 2.35, 0.008, 0.014)
  for (let i = 0; i < 7; i++) {
    box(wing, seam, s * (0.52 + i * 0.31), 0.066, -0.43, 0.008, 0.004, 0.19)
  }
  const flap = mount(wing, new T.Group(), s * 1.56, 0, -0.556)
  box(flap, ivory, 0, 0, -0.094, 2.47, 0.084, 0.182)
  box(wing, ivory, s * 0.19, 0, -0.65, 0.37, 0.084, 0.19)
  box(wing, red, s * 2.99, 0, -0.65, 0.42, 0.084, 0.19)
  if (s === 1) {
    const id = label(wing, 'rtx09x', 1.48, 0.07, 0.052, 1.59, 0.45, '#17253a')
    id.rotation.set(-pi / 2, 0, 0)
  } else {
    for (const [r, m, h] of [
      [0.357, ink, 0.069],
      [0.275, ivory, 0.072],
      [0.2, red, 0.075],
    ]) {
      const disc = shaft(wing, m, -1.86, h, 0.05, r, 0.006)
      disc.rotation.x = 0
    }
  }
  // Visible control linkage and undercarriage
  box(wing, ink, s * 0.65, 0.092, -0.21, 0.152, 0.046, 0.13)
  wire(wing, alloy, 0.012, [s * 0.65, 0.121, -0.22], [s * 0.65, 0.166, -0.325], [s * 0.65, 0.105, -0.61])
  wire(p, ink, 0.029, [s * 0.13, -0.23, 0.78], [s * 0.44, -0.69, 0.86], [s * 0.55, -0.715, 0.86])
  const wheel = mount(p, new T.Group(), s * 0.53, -0.71, 0.86)
  wheel.rotation.y = pi / 2
  shaft(wheel, rubber, 0, 0, 0, 0.171, 0.102)
  shaft(wheel, alloy, 0, 0, 0, 0.105, 0.109)
  shaft(wheel, red, 0, 0, 0, 0.061, 0.128)
  box(p, ivory, s * 0.536, 0.051, -2.32, 1.072, 0.071, 0.601, 0.035)
  box(p, red, s * 1.083, 0.051, -2.32, 0.154, 0.072, 0.603, 0.036)
  return { wing, flap, wheel }
}

function tail(p) {
  const fin = new T.Shape()
  fin.moveTo(-0.02, -1.68)
  fin.lineTo(0.91, -2.33)
  fin.lineTo(0.91, -2.68)
  fin.lineTo(-0.04, -2.68)
  fin.closePath()
  const mesh = part(
    p,
    new T.ExtrudeGeometry(fin, { depth: 0.053, bevelSegments: 2, bevelThickness: 0.012, bevelSize: 0.018 }),
    red,
    -0.026,
    0,
    0,
  )
  mesh.quaternion.set(0.5, 0.5, 0.5, 0.5)
  label(p, '09', 0.044, 0.39, -2.406, 0.48, 0.27, 'white').rotation.y = pi / 2
  wire(p, alloy, 0.014, [0, -0.06, -2.42], [0, -0.265, -2.57])
  oval(p, rubber, 0, -0.262, -2.57, 0.041, 0.084, 0.084)
}

function pilot(p) {
  oval(p, ink, 0, 0.3, 0.28, 0.315, 0.095, 0.428)
  const head = mount(p, new T.Group(), 0, 0.649, 0.251)
  const body = oval(head, paint(0x12131b, 0.08, 0.34), 0, 0, 0, 0.418, 0.437, 0.407)
  body.rotation.z = 0.24
  const white = new T.MeshBasicMaterial({ color: 0xfff8db })
  const eyes = [-1, 1].map((s) => oval(head, white, s * 0.133, 0.056, 0.387, 0.045, 0.105, 0.024))
  const phones = paint(0xe54613, 0.25)
  const path = Array.from({ length: 13 }, (_, i) => [
    0.45 * Math.cos((i * pi) / 12),
    0.49 * Math.sin((i * pi) / 12),
    -0.025,
  ])
  wire(head, ink, 0.047, ...path)
  for (const s of [-1, 1]) {
    const ear = mount(head, new T.Group(), s * 0.418, 0, 0)
    ear.rotation.y = (s * pi) / 2
    shaft(ear, ink, 0, 0, 0, 0.174, 0.112)
    shaft(ear, phones, 0, 0, 0.074, 0.15, 0.082)
    shaft(ear, gold, 0, 0, 0.12, 0.109, 0.012)
    shaft(ear, ink, 0, 0, 0.13, 0.072, 0.019)
  }
  oval(p, red, 0, 0.375, 0.21, 0.345, 0.122, 0.378)
  const scarf = new T.PlaneGeometry(1.55, 0.143, 32, 1)
  const cloth = part(
    p,
    scarf,
    new T.MeshStandardMaterial({ color: 0xf72d12, side: T.DoubleSide }),
    -0.17,
    0.404,
    -0.79,
  )
  cloth.rotation.y = pi / 2
  return (t, yaw) => {
    head.rotation.set(-0.06 + 0.064 * Math.sin(t * 1.8), 0.48 + yaw, -0.14 + 0.07 * Math.sin(t * 2))
    for (const eye of eyes)
      eye.scale.y = 0.103 * (1 - 0.94 * Math.pow(Math.max(0, Math.cos(1.92 * t)), 140))
    const a = scarf.attributes.position
    for (let i = 0; i < a.count; i++) {
      const u = a.getX(i) + 0.775
      a.setY(i, (i < 33 ? 0.075 : -0.075) + u * (0.39 + 0.09 * Math.sin(u * 8 - t * 8)))
      a.setZ(i, 0.09 * u * Math.sin(6 * u - t * 6))
    }
    a.needsUpdate = true
    scarf.computeVertexNormals()
  }
}

export function aircraft() {
  const plane = new T.Group()
  const engine = mount(plane, new T.Group(), 0, 0, 0)
  fuselage(plane, engine)
  const left = wings(plane, -1),
    right = wings(plane, 1)
  tail(plane)
  const animatePilot = pilot(plane)
  const rotor = mount(plane, new T.Group(), 0, 0, 1.885)
  const blade = new T.MeshStandardMaterial({ color: 0x161526, transparent: true, opacity: 0.79 })
  for (const s of [-1, 1]) {
    const prop = oval(rotor, blade, 0, s * 0.441, 0, 0.091, 0.47, 0.03)
    prop.rotation.y = 0.32
    prop.castShadow = false
    oval(rotor, gold, 0, s * 0.86, 0, 0.044, 0.053, 0.016)
  }
  oval(rotor, red, 0, 0, 0.071, 0.153, 0.153, 0.22)
  shaft(rotor, alloy, 0, 0, 0.28, 0.036, 0.049)
  let propAngle = 1.42
  let previous = 0
  return {
    plane,
    update(t, bank, yaw, spread) {
      animatePilot(t, yaw)
      propAngle = spread === 1 ? 1.19 : propAngle + Math.min(0.05, t - previous) * 21
      previous = t
      const phase = propAngle % (pi * 2)
      rotor.rotation.z = phase
      engine.position.z = 0.58 * spread
      rotor.position.z = 1.885 + spread * 1.47
      for (const side of [left, right]) {
        const sign = side === left ? -1 : 1
        side.flap.rotation.x = -sign * bank
        side.wing.position.x = sign * (0.21 + spread * 0.77)
        side.wing.position.y = -0.128 + spread * 0.32
        side.wing.rotation.z = sign * (0.07 + spread * 0.16)
        side.wheel.position.y = -0.71 - spread * 0.66
        side.wheel.position.x = sign * (0.53 + spread * 0.23)
      }
    },
  }
}
