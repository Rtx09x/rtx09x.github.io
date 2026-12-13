import * as T from './three.min.js'
import { mount, tube } from './studio.js'

// A small Drosophila with one pair of wings, six legs and banded abdomen.
function drosophila() {
  const body = new T.Group()
  const paint = (color, roughness = 0.32) => new T.MeshStandardMaterial({ color, roughness })
  const ink = paint(0x32212b),
    honey = paint(0xe78913),
    scarlet = paint(0xdc1605, 0.18)
  const globe = new T.SphereGeometry(1, 28, 18)
  function oval(parent, material, x, y, z, w, h, d) {
    const item = mount(parent, new T.Mesh(globe, material), x, y, z)
    item.scale.set(w, h, d)
    return item
  }
  oval(body, ink, 0, 0, 0, 0.32, 0.31, 0.3)
  oval(body, honey, 0.33, 0.04, 0, 0.24, 0.265, 0.29)
  for (let i = 0; i < 6; i++) {
    const r = 0.27 - 0.006 * i * i
    oval(body, i % 2 ? ink : honey, -0.24 - 0.112 * i, -0.07 - 0.018 * i, 0, 0.23 - i * 0.01, r, r)
  }
  const film = new T.MeshStandardMaterial({
    color: 0x9bdcff,
    metalness: 0.36,
    roughness: 0.13,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  })
  const vein = paint(0x62758d)
  const wings = []
  for (const side of [-1, 1]) {
    oval(body, scarlet, 0.404, 0.09, side * 0.193, 0.212, 0.229, 0.15)
    tube(body, ink, 0.014, [
      [0.49, 0.19, 0.066 * side],
      [0.63, 0.33, 0.12 * side],
      [0.76, 0.35, 0.17 * side],
    ])
    for (const leg of [-1, 0, 1]) {
      tube(body, ink, 0.024, [
        [0.12 * leg, -0.12, 0.08 * side],
        [leg * 0.35 - 0.05, -0.18, 0.36 * side],
        [leg * 0.56 - 0.04, -0.55, 0.5 * side],
        [leg * 0.65 + 0.03, -0.56, 0.52 * side],
      ])
    }
    const wing = mount(body, new T.Group(), 0.04, 0.19, 0.12 * side)
    wing.rotation.order = 'YXZ'
    oval(wing, film, -0.54, 0, 0, 0.64, 0.038, 0.237)
    for (const dir of [-1, 1]) {
      tube(wing, vein, 0.009, [
        [0, 0.012, 0],
        [-0.52, 0.023, 0.205 * dir],
        [-1.08, 0.015, 0.1 * dir],
        [-1.14, 0, 0],
      ])
    }
    tube(wing, vein, 0.008, [
      [0, 0.04, 0],
      [-0.54, 0.04, 0.06 * side],
      [-1.1, 0.02, 0],
    ])
    wings.push({ wing, side })
  }
  return {
    body,
    flap(t, speed) {
      for (const { wing, side } of wings)
        wing.rotation.set(
          side * 0.36,
          side * (0.71 + speed * 0.66),
          -0.52 + speed * 0.59 * Math.sin(t * 58),
        )
    },
  }
}

function brain(buffer) {
  // Header, quantized coordinates, motor samples and sparse activity frames.
  const [count, frames, activeCount] = new Uint32Array(buffer, 0, 3)
  const coords = new Uint8Array(buffer, 12, count * 3)
  const motor = new Float32Array(buffer, coords.byteOffset + coords.byteLength, frames * 2)
  const indices = new Uint16Array(buffer, motor.byteOffset + motor.byteLength, activeCount)
  const rates = new Uint8Array(buffer, indices.byteOffset + indices.byteLength)
  const geometry = new T.BufferGeometry()
  const xyz = Float32Array.from(coords, (v, i) => (v / 255 - 0.5) * [3.93, -1.88, 1.34][i % 3])
  const signal = new T.Float32BufferAttribute(new Float32Array(count), 1)
  geometry.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geometry.setAttribute('signal', signal)
  const shader = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { density: { value: 1 } },
    vertexShader: `
      attribute float signal;
      uniform float density;
      varying float impulse, depth;
      void main(){
        vec4 v=modelViewMatrix * vec4(position,1.);
        impulse=signal;
        depth=smoothstep(-7.6,-5.3,v.z);
        gl_Position=projectionMatrix*v;
        gl_PointSize=density*(1.8+1.4*depth+3.*impulse);
      }`,
    fragmentShader: `
      varying float impulse,depth;
      void main(){
        float radius=length(gl_PointCoord-.5);
        if(radius>.5)discard;
        vec3 color=mix(vec3(.11,.19,.52),vec3(.165,.53,.91),depth);
        color=mix(color,vec3(1.,.23,.032),impulse);
        gl_FragColor=vec4(color,(1.-smoothstep(.26,.5,radius))*(.48+.46*depth));
      }`,
  })
  const points = new T.Points(geometry, shader)
  points.position.y = 0.42
  // Integrate the recorded speed once, independent of the display frame rate.
  const distance = new Float32Array(frames)
  for (let i = 1; i < frames; i++) distance[i] = distance[i - 1] + motor[2 * i]
  let last = -1
  function sample(phase, size) {
    shader.uniforms.density.value = size / 540
    const time = phase * (frames - 1)
    const f = Math.floor(time),
      g = Math.min(f + 1, frames - 1)
    if (last !== f) {
      for (let i = 0; i < activeCount; i++) signal.array[indices[i]] = rates[f * activeCount + i] / 255
      signal.needsUpdate = true
      last = f
    }
    const mix = (a, b) => a + (b - a) * (time - f)
    return {
      progress: mix(distance[f], distance[g]) / distance[frames - 1],
      speed: mix(motor[f * 2], motor[g * 2]),
      turn: mix(motor[f * 2 + 1], motor[g * 2 + 1]),
    }
  }
  return { points, sample }
}

export function fly(redraw) {
  const group = new T.Group()
  const { body, flap } = drosophila()
  group.add(body)
  const button = document.querySelector('#sweep')
  const stage = document.querySelector('#objects')
  const still = matchMedia('(prefers-reduced-motion:reduce)')
  let trace,
    start,
    previousTime = -10
  function replay() {
    start = performance.now() * 0.001
    redraw()
  }
  fetch('assets/spectral/fly.bin')
    .then((r) => {
      if (!r.ok) throw new Error('Replay unavailable')
      return r.arrayBuffer()
    })
    .then((buffer) => {
      trace = brain(buffer)
      group.add(trace.points)
      button.parentNode.hidden = still.matches
      still.addEventListener('change', () => {
        button.parentNode.hidden = still.matches
      })
      button.onclick = replay
      stage.addEventListener('pointermove', (e) => {
        if (
          stage.parentNode.dataset.scene !== 'fly' ||
          still.matches ||
          e.buttons ||
          e.target.tagName !== 'CANVAS'
        )
          return
        if (Math.abs(e.movementX) > 12 && performance.now() * 0.001 - start > 2.5) replay()
      })
      redraw()
    })
    .catch(() => {
      button.parentNode.hidden = true
    })
  group.userData.move = (t, rot, size) => {
    group.rotation.set(0, 0, 0)
    if (!trace) {
      body.rotation.set(0.29, rot - 0.48, 0.06)
      body.scale.setScalar(1.36)
      return
    }
    if (start === undefined || t - previousTime > 0.6) start = t
    previousTime = t
    const phase = still.matches ? 0.51 : Math.min(1, Math.max(0, (t - start) / 2.65))
    const { speed, turn, progress } = trace.sample(phase, size)
    trace.points.rotation.set(0.18 * Math.cos(t * 0.6), rot + 0.39 * Math.sin(t * 0.49), -0.06)
    body.scale.setScalar(0.67)
    body.position.set(-0.99 + progress * 1.98, -1.03 + speed * 0.54, 1.02 + speed * 0.34)
    body.rotation.set(0.28, -0.46 + turn * 0.67, speed * 0.23 - 0.055)
    flap(t, speed)
    return { speed, turn, progress }
  }
  return group
}
