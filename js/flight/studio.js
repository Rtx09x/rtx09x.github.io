import { landscape } from './display.js'
import * as T from './three.min.js'

const tau = Math.PI * 2
const plastic = (color) => new T.MeshStandardMaterial({ color, roughness: 0.36 })
const ink = plastic(0x111828),
  cream = plastic(0xfff9e8),
  blue = plastic(0x144ba9)
const metal = new T.MeshStandardMaterial({ color: 0xaebad2, metalness: 0.48, roughness: 0.26 })
const wireMetal = plastic(0x2a3655)
export function mount(p, obj, x = 0, y = 0, z = 0) {
  p.add(obj)
  obj.position.set(x, y, z)
  return obj
}
function box(p, m, x, y, z, w, h, d, r = 0.015) {
  return mount(p, new T.Mesh(new T.RoundedBoxGeometry(w, h, d, 2, r), m), x, y, z)
}
function rod(p, m, x, y, z, r, h) {
  return mount(p, new T.Mesh(new T.CylinderGeometry(r, r, h, 20), m), x, y, z)
}
export function tube(p, m, r, coords) {
  const curve = new T.CatmullRomCurve3(coords.map((v) => new T.Vector3(...v)))
  return mount(p, new T.Mesh(new T.TubeGeometry(curve, 32, r, 8), m))
}
function artwork(p, w, h, x, y, z, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = Math.round((canvas.width * h) / w)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  const ctx = canvas.getContext('2d')
  draw(ctx, canvas.height)
  const material = new T.MeshBasicMaterial({ map: texture, transparent: true })
  return mount(p, new T.Mesh(new T.PlaneGeometry(w, h), material), x, y, z)
}

// DevDay's Makada assembly: two side servos and a middle rocking shaft.
export function robot() {
  const group = new T.Group()
  const frame = mount(group, new T.Group())
  const yellow = plastic(0xffae22),
    red = plastic(0xea330d),
    board = plastic(0x1a4251)
  box(frame, ink, 0, 0, 0, 1.08, 0.18, 1.53)
  const legs = []
  // Faceplate and the registration number from the aircraft.
  box(frame, ink, 0, 0.175, 0.671, 0.885, 0.316, 0.098, 0.04)
  for (const x of [-0.216, 0.216]) {
    rod(frame, metal, x, 0.18, 0.735, 0.143, 0.07).rotation.x = Math.PI / 2
    rod(frame, ink, x, 0.18, 0.782, 0.119, 0.04).rotation.x = Math.PI / 2
    rod(frame, new T.MeshBasicMaterial({ color: 0xffdb72 }), x, 0.18, 0.807, 0.059, 0.023).rotation.x =
      Math.PI / 2
  }
  artwork(frame, 0.53, 0.094, 0, -0.017, 0.775, (c, h) => {
    c.fillStyle = '#ffe03a'
    c.fillRect(0, 0, 1024, h)
    c.font = 'bold 150px monospace'
    c.textAlign = 'center'
    c.fillStyle = '#071a50'
    c.fillText('SPIDEY 09', 512, h * 0.79)
  })
  for (const side of [-1, 1]) {
    box(frame, blue, side * 0.33, 0.085, 0, 0.42, 0.57, 1.19, 0.06)
    box(frame, blue, side * 0.33, 0.31, 0, 0.46, 0.08, 1.34)
    for (const z of [-0.615, 0.615]) rod(frame, metal, side * 0.33, 0.364, z, 0.042, 0.04)
    box(frame, yellow, side * 0.33, 0.08, 0.605, 0.33, 0.25, 0.016)
    for (let i = 0; i < 3; i++)
      box(frame, ink, side * 0.33, 0.14 - i * 0.06, 0.617, 0.24 - 0.025 * i, 0.022, 0.01)
    for (const [i, z] of [-0.46, 0, 0.46].entries()) {
      const pivot = mount(frame, new T.Group(), side * 0.36, 0, z)
      const front = i - 1
      const reach = front === 0 ? 1.5 : 1.13
      const Z = front * 1.02
      rod(pivot, cream, side * 0.18, 0.02, 0, 0.126, 0.11)
      box(pivot, cream, side * 0.31, 0, 0, 0.34, 0.055, 0.105)
      rod(pivot, metal, side * 0.19, 0.092, 0, 0.047, 0.05)
      const bend = side * reach * 0.75
      tube(pivot, wireMetal, 0.025, [
        [side * 0.42, 0.04, 0],
        [side * 0.72, 0.45, Z * 0.46],
        [bend, 0.54, Z * 0.75],
        [side * reach, -0.65, Z],
      ])
      rod(pivot, ink, side * reach, -0.65, Z, 0.047, 0.122)
      legs.push({ pivot, side, front })
    }
    for (const [i, m] of [yellow, red, ink].entries()) {
      const shift = i * 0.08
      tube(frame, m, 0.022, [
        [side * 0.34, 0.19, -0.59],
        [side * (0.65 + shift), 0.38, -0.74],
        [side * 0.58, 0.66, -0.17 + shift],
        [side * 0.23, 0.55, 0.1 + shift],
      ])
    }
  }
  box(frame, board, 0, 0.408, 0, 0.61, 0.081, 1.02)
  box(frame, metal, 0, 0.48, -0.21, 0.334, 0.084, 0.35)
  box(frame, ink, 0, 0.49, 0.21, 0.18, 0.08, 0.23)
  box(frame, metal, 0, 0.5, 0.48, 0.2, 0.12, 0.15)
  for (let i = 0; i < 12; i++) {
    for (const x of [-0.251, 0.251]) rod(frame, metal, x, 0.5, i * 0.074 - 0.4, 0.014, 0.13)
  }
  rod(frame, new T.MeshBasicMaterial({ color: 0x36ffbb }), 0.124, 0.506, 0.342, 0.035, 0.031)
  group.userData.move = (t, rot) => {
    const phase = t * 5
    group.rotation.set(0.45, rot - 0.58 + 0.21 * Math.cos(t * 0.86), 0)
    frame.scale.setScalar(0.87)
    frame.position.set(
      0.13 * Math.cos(t * 0.86),
      0.135 + 0.037 * Math.sin(phase * 2),
      0.07 * Math.sin(t * 0.86),
    )
    frame.rotation.z = 0.063 * Math.sin(phase)
    for (const { pivot, side, front } of legs) {
      const s = side * (front === 0 ? -1 : 1)
      pivot.rotation.y = side * s * 0.15 * Math.sin(phase)
      pivot.rotation.z = side * 0.143 * Math.max(0, s * Math.cos(phase))
    }
    return Math.floor((phase + 0.61 - Math.PI / 2) / Math.PI)
  }
  return group
}

export function devices() {
  const group = new T.Group()
  const laptop = mount(group, new T.Group(), -0.29, -0.84, -0.19)
  box(laptop, metal, 0, 0, 0, 3, 0.11, 1.93, 0.054)
  box(laptop, ink, 0, 0.055, -0.334, 2.51, 0.01, 1.016)
  const key = plastic(0x394456)
  const cap = new T.RoundedBoxGeometry(0.178, 0.021, 0.14, 1, 0.009)
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 12; c++)
      mount(laptop, new T.Mesh(cap, key), -0.19 * 5.5 + 0.19 * c, 0.073, -0.73 + 0.16 * r)
  box(laptop, plastic(0x8e99ac), 0, 0.056, 0.552, 1.02, 0.008, 0.66)
  const lid = mount(laptop, new T.Group(), 0, 0.036, -0.917)
  box(lid, metal, 0, 0.984, 0, 3, 1.96, 0.066, 0.045)
  box(lid, ink, 0, 0.984, 0.034, 2.992, 1.951, 0.018)
  artwork(lid, 2.87, 1.816, 0, 1, 0.046, (ctx, h) => landscape(ctx, h, 'desktop'))
  const phone = mount(group, new T.Group(), 1.08, -0.09, 0.938)
  box(phone, metal, 0, 0, 0, 0.798, 1.582, 0.112, 0.055)
  box(phone, ink, 0, 0, 0.009, 0.776, 1.56, 0.116, 0.055)
  artwork(phone, 0.716, 1.48, 0, 0, 0.069, (ctx, h) => landscape(ctx, h, 'phone'))
  rod(phone, ink, 0, 0.674, 0.072, 0.023, 0.014).rotation.x = Math.PI / 2
  box(phone, metal, 0.4, 0.32, 0, 0.018, 0.23, 0.044)
  box(phone, metal, 0.4, 0.005, 0, 0.018, 0.115, 0.044)
  const file = mount(group, new T.Group())
  box(file, cream, 0, 0, 0, 0.49, 0.61, 0.048, 0.024)
  artwork(file, 0.42, 0.39, 0, 0.068, 0.027, landscape)
  box(file, ink, 0, -0.213, 0.027, 0.24, 0.014, 0.01)
  group.userData.move = (t, rot) => {
    group.rotation.set(0.174 + 0.07 * Math.sin(t), rot - 0.31 + 0.22 * Math.sin(t * 0.6), -0.08)
    phone.rotation.set(0, -0.21, 0.16)
    phone.position.y = 0.13 * Math.cos(t)
    lid.rotation.x = -0.21 + 0.075 * Math.sin(t)
    const a = 0.5 + 0.5 * Math.sin(t * 1.4)
    file.position.set(
      -0.58 + a * 1.65,
      0.24 + 0.23 * Math.sin(a * Math.PI),
      -0.67 + a * 1.69 + 0.48 * Math.sin(a * Math.PI),
    )
    file.rotation.z = 0.13 - 0.43 * a
    return Math.floor((t * 1.4 - 0.79) / Math.PI)
  }
  return group
}

export function papers() {
  const group = new T.Group()
  const leaves = []
  for (let i = 0; i < 6; i++) {
    const leaf = mount(group, new T.Group())
    const scheme = ['#f6bd38', '#2960c9', '#fa6a49', '#317260', '#7c334e', '#143db7'][i]
    box(leaf, cream, 0, 0, 0, 1.94, 2.57, 0.032)
    artwork(leaf, 1.9, 2.52, 0, 0, 0.018, (ctx, h) => {
      ctx.fillStyle = '#fffaf1'
      ctx.fillRect(0, 0, 1024, h)
      ctx.fillStyle = scheme
      ctx.fillRect(0, 0, 1024, 49)
      ctx.font = '45px monospace'
      ctx.fillText('R. TIWARI                  2026', 70, 153)
      ctx.font = 'bold 154px Georgia'
      ctx.fillText('Open', 66, 370)
      ctx.fillText('Research', 66, 515)
      for (let n = 0; n < 33; n++) {
        ctx.beginPath()
        ctx.strokeStyle = scheme
        ctx.lineWidth = 4
        ctx.ellipse(512, 931, 379, 112, n * 0.059 + i, 0, tau)
        ctx.stroke()
      }
    })
    leaves.push(leaf)
  }
  group.userData.move = (t, rot) => {
    group.rotation.set(0.04 * Math.cos(t), rot - 0.29 + 0.17 * Math.sin(t * 0.71), -0.035)
    leaves.forEach((leaf, i) => {
      const a = (i - 2.5) * (0.21 + 0.047 * Math.sin(t))
      leaf.rotation.z = -a
      leaf.position.set(Math.sin(a) * 0.62, 0.29 * Math.cos(a) - 0.27, i * 0.094 - 0.18)
    })
  }
  return group
}
