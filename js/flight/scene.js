import * as T from './three.min.js'
import { aircraft } from './aircraft.js'

const model = document.querySelector('#model'),
  pilot = document.querySelector('.pilot')
const vista = document.querySelector('.vista')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = (x) => Math.min(1, Math.max(0, x))
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))

function takeOff() {
  const stillImage = model.querySelector('img')
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  model.append(renderer.domElement)
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(37, 1, 0.1, 60)
  camera.position.set(6.4, 5.7, 7.7)
  camera.lookAt(0, 0, 0)
  const { plane, update } = aircraft()
  scene.add(plane)
  const sun = new T.DirectionalLight(0xffebc4, 3.05)
  sun.position.set(3, 7, -1)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = 0.017
  const rim = new T.DirectionalLight(0xfff8ed, 2)
  rim.position.set(-3, 2, 4)
  scene.add(sun, rim, new T.HemisphereLight(0xfffaff, 0x90bfff, 1.83))

  let x = 0,
    y = 0,
    mx = 0,
    my = 0,
    start = -10,
    time = 0,
    last = 0,
    frame
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    mx = e.clientX / innerWidth - 0.5
    my = e.clientY / innerHeight - 0.5
  })
  function roll() {
    if (time - start > 1.55) start = time
    draw()
  }
  pilot.addEventListener('click', roll)
  function setMotion() {
    pilot.disabled = reduce.matches
  }
  setMotion()
  reduce.addEventListener('change', setMotion)
  function draw() {
    if (frame || scrollY > vista.parentNode.offsetHeight - vista.offsetHeight) return
    frame = requestAnimationFrame(render)
  }
  function resize() {
    const size = Math.min(1500, Math.round(model.clientWidth * devicePixelRatio))
    renderer.setSize(size, size, false)
    draw()
  }
  function render(now) {
    frame = 0
    const dt = Math.min(0.05, (now - last) * 0.001)
    last = now
    const still = reduce.matches
    time += dt
    const t = still ? 1 : time
    x += ((still ? 0 : mx) - x) * dt * 4
    y += ((still ? 0 : my) - y) * dt * 4
    const p = still ? 0 : clamp(scrollY / (vista.parentNode.offsetHeight - vista.offsetHeight))
    const spread = smooth((p - 0.09) / 0.22) * (1 - smooth((p - 0.39) / 0.15))
    const turn = smooth((p - 0.4) / 0.34)
    const exit = smooth((p - 0.78) / 0.21)
    const spin = smooth((time - start) / 1.55)
    plane.rotation.order = 'YXZ'
    plane.rotation.set(
      -0.018 + 0.038 * Math.sin(t * 1.7) + y * 0.24 + 0.36 * spread - 0.26 * turn + 0.22 * exit,
      0.015 + 0.045 * Math.sin(t * 0.75) + x * 0.37 + 3.54 * turn - 0.18 * spread + 0.34 * exit,
      -0.122 +
        0.05 * Math.cos(t * 1.35) -
        x * 0.22 +
        0.79 * Math.sin(turn * 6.28) -
        0.28 * spread +
        (still ? 0 : spin * 2 * Math.PI),
    )
    plane.position.y = 0.08 * Math.sin(t * 1.46)
    plane.scale.setScalar(1 - 0.23 * spread)
    update(t, 0.14 * Math.cos(t * 1.35) - x * 0.35 + 0.24 * Math.sin(spin * 6.28), x * 0.63, spread)
    renderer.render(scene, camera)
    stillImage.hidden = true
    if (!still) draw()
  }
  addEventListener('resize', resize)
  addEventListener('scroll', draw, { passive: true })
  reduce.addEventListener('change', draw)
  resize()
}
try {
  takeOff()
} catch (error) {
  console.warn('Using static aircraft', error)
  model.querySelector('img').hidden = false
  pilot.disabled = true
  document.querySelector('#parts').hidden = true
}
