import { fly } from './fly.js'
import { robot, devices, papers } from './studio.js'
import * as T from './three.min.js'
const pi = Math.PI
const blue = 0x164fee,
  red = 0xff3c14,
  gold = 0xffb212,
  midnight = 0x101527,
  white = 0xfff9e6
const paint = (color) => new T.MeshStandardMaterial({ color, roughness: 0.245, metalness: 0.32 })
function mesh(p, geometry, material, x = 0, y = 0, z = 0) {
  const item = new T.Mesh(geometry, material)
  p.add(item)
  item.position.set(x, y, z)
  return item
}

// A ball-and-stick cubic lattice, echoing Catalyst’s structure inspector.
function crystal() {
  const group = new T.Group()
  const colors = [paint(blue), paint(red)],
    stick = paint(0xb5bdc9)
  const ball = new T.SphereGeometry(1, 36, 24)
  const bar = new T.CylinderGeometry(0.042, 0.042, 1, 12)
  for (let i = 0; i < 27; i++) {
    const coords = [(i % 3) - 1, (Math.floor(i / 3) % 3) - 1, Math.floor(i / 9) - 1]
    const type = Math.abs(coords.reduce((n, x) => n + x, 0)) % 2
    mesh(group, ball, colors[type], ...coords).scale.setScalar(type ? 0.235 : 0.35)
    coords.forEach((value, d) => {
      if (value === 1) return
      const mid = coords.slice()
      mid[d] += 0.5
      const bond = mesh(group, bar, stick, ...mid)
      if (d === 0) bond.rotation.z = pi / 2
      if (d === 2) bond.rotation.x = pi / 2
    })
  }
  return group
}

// Recursively subdivide a tetrahedron, keeping only its four corner cells.
function recursion() {
  const group = new T.Group()
  const corners = [
    [1, 1, 1],
    [-1, -1, 1],
    [-1, 1, -1],
    [1, -1, -1],
  ]
  const points = []
  for (let i = 0; i < 4; i++) {
    const face = corners.filter((_, j) => j !== i)
    points.push(...face.flat())
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geometry.computeVertexNormals()
  const tones = [red, gold, red, blue].map(paint)
  tones.forEach((m) => (m.side = T.DoubleSide))
  function split(v, r, depth, tone) {
    if (!depth) {
      mesh(group, geometry, tone, ...v).scale.setScalar(r * 0.96)
      return
    }
    corners.forEach((corner, i) =>
      split(
        v.map((n, j) => n + (corner[j] * r) / 2),
        r / 2,
        depth - 1,
        tone || tones[i],
      ),
    )
  }
  split([0, 0, 0], 1.19, 3, null)
  group.userData.move = (t) => {
    const phase = t * 3.3
    const step = Math.floor(phase)
    tones.forEach((material, i) => {
      material.emissive.setHex(0xffc163)
      material.emissiveIntensity = step % 4 === i ? 0.69 * Math.exp(-4 * (phase - step)) : 0
    })
    return step
  }
  return group
}

// Three interlocking rings based on the Catalyst mark.
function catalyst() {
  const group = new T.Group()
  for (let i = 0; i < 3; i++) {
    const a = (2 * pi * i) / 3
    const ring = mesh(
      group,
      new T.TorusGeometry(0.88, 0.18, 32, 96),
      paint([blue, gold, red][i]),
      Math.sin(a) * 0.705,
      Math.cos(a) * 0.705,
      0,
    )
    ring.rotation.order = 'ZXY'
    ring.rotation.set(0.43, 0.47, -a)
  }
  return group
}

function compression() {
  const group = new T.Group()
  const block = new T.RoundedBoxGeometry(0.53, 0.53, 0.53, 2, 0.056)
  const paints = [blue, midnight, gold, red].map(paint)
  for (let i = 0; i < 64; i++) {
    const pos = [(i % 4) - 1.5, (Math.floor(i / 4) % 4) - 1.5, Math.floor(i / 16) - 1.5]
    const cube = mesh(group, block, paints[(i * 17 + Math.floor(i / 4)) % 4])
    cube.userData.pos = pos
  }
  return group
}

export function exhibit(container) {
  const articles = [...document.querySelectorAll('.projects article')]
  const still = matchMedia('(prefers-reduced-motion:reduce)')

  let renderer
  try {
    renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  } catch {
    container.hidden = true
    return
  }
  container.append(renderer.domElement)
  const camera = new T.PerspectiveCamera(39, 1, 0.1, 30)
  camera.position.z = 6.6
  const scene = new T.Scene()
  const room = new T.RoomEnvironment()
  const pmrem = new T.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(room, 0.06, 0.1, 100, { size: 128 }).texture
  scene.environmentIntensity = 0.78
  room.dispose()
  pmrem.dispose()
  const light = new T.DirectionalLight(0xfff3df, 1.45)
  light.position.set(4, 6, 5)
  const edge = new T.DirectionalLight(0xbeddff, 2)
  edge.position.set(-4, 3, -4)
  scene.add(light, edge, new T.HemisphereLight(0xffffff, 0xabc0fe, 0.44))
  const build = { crystal, recursion, compression, catalyst, robot, devices, fly, papers }
  const objects = articles.map((el) => build[el.dataset.model](request))
  scene.add(...objects)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  light.castShadow = true
  light.shadow.mapSize.set(1024, 1024)
  light.shadow.normalBias = 0.015
  light.shadow.bias = -0.00015
  Object.assign(light.shadow.camera, { left: -2.8, right: 2.8, top: 2.8, bottom: -2.8, near: 1, far: 16 })
  light.shadow.camera.updateProjectionMatrix()
  for (const root of objects)
    root.traverse((obj) => {
      if (obj.isMesh && !obj.material.transparent) {
        obj.castShadow = true
        obj.receiveShadow = true
      }
    })
  let lastSample = 0
  let active = false,
    frame,
    lastX,
    angle = 0,
    drag = false
  container.onpointerdown = (e) => {
    if (still.matches || e.target.closest('.project-index')) return
    drag = true
    lastX = e.clientX
    container.setPointerCapture(e.pointerId)
  }
  container.onlostpointercapture = () => {
    drag = false
  }
  container.onpointermove = (e) => {
    if (drag) {
      angle += (e.clientX - lastX) * 0.012
      lastX = e.clientX
    }
  }
  function request() {
    if (active && !frame) frame = requestAnimationFrame(draw)
  }
  function draw(now) {
    frame = 0
    const t = still.matches ? 0 : now * 0.001
    const position = Number(container.dataset.position || 0)
    const focus = still.matches ? Math.round(position) : position
    const size = renderer.domElement.width
    objects.forEach((obj, i) => {
      const delta = i - focus,
        distance = Math.abs(delta)
      obj.visible = distance < 0.74
      if (!obj.visible) return
      obj.position.y = delta * 3.7
      obj.scale.setScalar(1 - Math.min(1, distance * 1.34) ** 2)
      obj.rotation.set(0.33 + 0.13 * Math.sin(t), angle + 0.63 + t * 0.27 + delta * 1.8, -0.28)
      const model = articles[i].dataset.model
      let motion = obj.userData.move?.(t, angle + delta * 1.8, size)
      if (model === 'compression') {
        motion = Math.floor((t * 2 + 3.33) / (2 * Math.PI))
        obj.children.forEach((cube, j) => {
          cube.position
            .fromArray(cube.userData.pos)
            .multiplyScalar(0.63 + 0.074 * Math.sin(t * 2 + j * 0.043))
        })
      }
      if (!still.matches && motion !== undefined && distance < 0.42 && now - lastSample >= 32) {
        lastSample = now
        container.dispatchEvent(
          new CustomEvent('projectmotion', { bubbles: true, detail: { model, t, motion } }),
        )
      }
    })
    renderer.render(scene, camera)
    if (!still.matches) request()
  }
  function resize() {
    const side = Math.min(1250, renderer.domElement.clientWidth * devicePixelRatio)
    renderer.setSize(side, side, false)
    request()
  }
  addEventListener('resize', resize)
  container.addEventListener('position', request)
  still.addEventListener('change', request)
  resize()
  new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting
    request()
  }).observe(container)
}
