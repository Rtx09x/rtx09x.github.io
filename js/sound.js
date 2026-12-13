import { projectSound } from './project-sound.js'
// All cues share a key so a quick scroll can interrupt one scene with the next.
const pitch = (n) => 440 * 2 ** ((n - 69) / 12)
const clamp = (n) => Math.min(1, Math.max(0, n))
const score = {
  sky: [50, 57, 61, 66, 69, 76],
  crystal: [43, 50, 59, 62, 69, 78],
  devices: [45, 52, 59, 61, 66, 76],
  papers: [47, 54, 57, 62, 66, 73],
  fly: [40, 47, 55, 59, 66, 74],
  robot: [43, 50, 57, 62, 66, 71],
  recursion: [47, 54, 61, 62, 69, 78],
  compression: [45, 52, 59, 62, 66, 76],
  catalyst: [50, 57, 61, 66, 69, 76],
  research: [43, 50, 59, 64, 69, 74],
  life: [50, 57, 62, 66, 69, 76],
  library: [47, 54, 57, 62, 66, 73],
  sunset: [38, 45, 54, 61, 64, 69],
}

function instrument(ctx) {
  const now = () => ctx.currentTime
  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1

  // A short stereo room keeps the point sounds in the same space as the score.
  const room = ctx.createConvolver()
  const impulse = ctx.createBuffer(2, Math.round(ctx.sampleRate * 1.75), ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch)
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 4
  }
  room.buffer = impulse
  const wet = ctx.createGain()
  wet.gain.value = 0.28
  room.connect(wet).connect(master)
  function channel(pan) {
    const out = ctx.createStereoPanner()
    out.pan.value = pan
    out.connect(master)
    out.connect(room)
    return out
  }
  function oscillator(hz, volume) {
    const osc = ctx.createOscillator()
    osc.frequency.value = hz
    const gain = ctx.createGain()
    gain.gain.value = volume
    osc.connect(gain)
    return { osc, gain }
  }
  function tone(hz, length, level, pan = 0, wait = 0, end = hz) {
    const { osc, gain } = oscillator(hz, 0)
    const start = now() + wait
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(level, start + Math.min(0.012, length * 0.12))
    gain.gain.exponentialRampToValueAtTime(0.00001, start + length)
    osc.frequency.setValueAtTime(hz, start)
    osc.frequency.exponentialRampToValueAtTime(end, start + length * 0.74)
    gain.connect(channel(pan))
    osc.start(start)
    osc.stop(start + length + 0.02)
  }
  function breeze(hz) {
    const src = ctx.createBufferSource()
    src.buffer = noise
    src.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = hz
    filter.Q.value = 0.72
    const gain = ctx.createGain()
    gain.gain.value = 0
    src.connect(filter).connect(gain)
    return { src, filter, gain }
  }
  function rustle(hz, time, level, pan, wait = 0) {
    const { src, gain, filter } = breeze(hz)
    const start = now() + wait
    filter.frequency.setValueAtTime(hz, start)
    filter.frequency.exponentialRampToValueAtTime(hz * 0.35, start + time)
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(level, start + time * 0.14)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + time)
    gain.connect(channel(pan))
    src.start(start, Math.random())
    src.stop(start + time)
  }

  const follow = projectSound({ ctx, oscillator, channel, tone, rustle, pitch })
  const wind = breeze(360)
  const air = channel(0)
  wind.gain.connect(air)
  wind.src.start()
  const engine = oscillator(82, 0)
  const blade = oscillator(9, 0)
  blade.gain.connect(engine.gain.gain)
  engine.gain.connect(air)
  engine.osc.start()
  blade.osc.start()
  const pads = score.sky.slice(0, 4).map((key, i) => {
    const { osc, gain } = oscillator(pitch(key), 0)
    const wave = oscillator(0.055 + i * 0.019, 0.0025)
    wave.gain.connect(gain.gain)
    wave.osc.start()
    osc.detune.value = i % 2 ? -3 : 3
    gain.connect(channel(i % 2 ? 0.44 : -0.44))
    osc.start()
    return { osc, gain }
  })
  let active = '',
    lastCue = -1,
    beat = 0,
    next = 0
  function change(name) {
    if (name === active) return
    active = name
    const chord = score[name]
    pads.forEach(({ osc, gain }, i) => {
      gain.gain.cancelScheduledValues(now())
      gain.gain.setTargetAtTime(0, now(), 0.056)
      osc.frequency.setValueAtTime(pitch(chord[i]), now() + 0.19)
      gain.gain.setTargetAtTime([0.016, 0.015, 0.012, 0.01][i], now() + 0.2, 0.7)
    })
    if (now() - lastCue < 0.19) return
    lastCue = now()
    if (name === 'papers' || name === 'library') rustle(2300, 0.5, 0.094, 0.43)
    else if (name === 'crystal' || name === 'research') {
      for (let i = 0; i < 3; i++) {
        const hz = pitch(chord[3 + i])
        tone(hz, 2.05, 0.034, i * 0.52 - 0.52, i * 0.11)
        tone(hz * 2.71, 0.49, 0.007, 0.5 - i * 0.5, i * 0.11)
      }
    } else if (name === 'life' || name === 'sky' || name === 'catalyst' || name === 'sunset') {
      for (let i = 0; i < 3; i++)
        tone(pitch(chord[3 + i]), 2.1, 0.036 - i * 0.006, i * 0.5 - 0.5, i * 0.135)
    }
    next = now() + 2.5
  }
  function move(progress, velocity) {
    const flying = 1 - clamp((progress - 0.38) / 0.55)
    const rush = velocity * 0.15 + flying * 0.07
    wind.gain.gain.setTargetAtTime(rush, now(), 0.15)
    wind.filter.frequency.setTargetAtTime(370 + 900 * velocity + progress * 160, now(), 0.17)
    air.pan.setTargetAtTime(0.68 * Math.cos(progress * Math.PI * 2), now(), 0.15)
    engine.gain.gain.setTargetAtTime(flying * 0.012, now(), 0.14)
    blade.gain.gain.setTargetAtTime(flying * 0.008, now(), 0.14)
    engine.osc.frequency.setTargetAtTime(82 + velocity * 32 - progress * 26, now(), 0.16)
  }
  function accent(event) {
    if (event === 'swat') {
      rustle(950, 0.26, 0.16, 0.22)
      rustle(520, 0.24, 0.11, -0.43, 0.062)
    } else if (event === 'roll') {
      tone(220, 0.8, 0.041, 0.4, 0, 880)
      rustle(820, 1.3, 0.29, -0.3)
      tone(660, 0.8, 0.034, -0.4, 0.7, 330)
    } else if (event === 'page') {
      rustle(3200, 0.32, 0.085, -0.4)
      rustle(1600, 0.24, 0.061, 0.4, 0.07)
    } else if (event === 'photo') {
      rustle(4700, 0.062, 0.16, -0.24)
      rustle(2600, 0.078, 0.145, 0.24, 0.083)
      tone(178, 0.127, 0.06, 0, 0.076, 95)
    } else tone(830, 0.12, 0.028, 0.15, 0, 633)
  }
  // Sparse notes leave room for the scroll and object cues.
  function pulse() {
    if (now() < next || !active) return
    const key = score[active][[3, 5, 4, 2, 4, 3, 2, 5][beat % 8]]
    const pan = 0.58 * Math.sin(beat * 1.82)
    tone(pitch(key), 2.85, 0.024, pan)
    tone(pitch(key) * 2.002, 1.25, 0.004, pan)
    next = now() + [1.6, 2.4, 3.2, 2.4][beat++ % 4]
  }
  return {
    move,
    change,
    pulse,
    accent,
    follow: (sample) => {
      if (active === sample.model) follow(sample)
    },
    fade(on) {
      master.gain.setTargetAtTime(on ? 1.13 : 0, now(), on ? 0.13 : 0.025)
    },
  }
}

export function initSound() {
  const button = document.querySelector('#audio')
  if (!window.AudioContext) {
    button.hidden = true
    return
  }
  let enabled = true,
    ctx,
    voice,
    interval,
    suspendTimer
  function isPlaying() {
    return enabled && ctx?.state === 'running' && !!voice
  }
  function label() {
    const playing = isPlaying()
    button.setAttribute('aria-pressed', String(playing))
    button.querySelector('span').textContent = playing ? 'Sound on' : enabled ? 'Sound ready' : 'Sound off'
    button.title = playing ? 'Mute sound' : 'Play sound'
  }
  const home = document.querySelector('#home')
  const root = document.documentElement
  const launch = document.querySelector('#takeoff')
  const hint = home.querySelector('.start-hint')
  if (matchMedia('(pointer:fine)').matches) hint.textContent = 'Click anywhere to start'
  function enter() {
    if (!root.classList.contains('boarding')) return
    root.classList.remove('boarding')
    if (document.activeElement === launch) home.querySelector('a.explore').focus({ preventScroll: true })
  }
  launch.onclick = () => {
    enter()
    const pilot = home.querySelector('.pilot')
    if (!pilot.disabled) pilot.click()
    else home.querySelector('a.explore').click()
  }
  let y = scrollY,
    last = performance.now(),
    velocity = 0
  function mix() {
    if (!voice || !enabled || document.hidden) return
    const elapsed = performance.now() - last
    if (elapsed > 94) velocity = 0
    const p = clamp(scrollY / Math.max(home.offsetHeight - home.firstElementChild.offsetHeight, 1))
    voice.move(p, velocity)
    const work = document.querySelector('#work')
    const above = (el) => el && el.getBoundingClientRect().top < innerHeight * 0.55
    let scene = 'sky'
    if (above(document.querySelector('#gallery'))) scene = 'sunset'
    else if (above(document.querySelector('#blogs'))) scene = 'library'
    else if (above(document.querySelector('#about'))) scene = 'life'
    else if (above(document.querySelector('#research'))) scene = 'research'
    else if (above(work) && work.dataset.scene) scene = work.dataset.scene
    voice.change(scene)
    voice.pulse()
  }
  function syncPlayback() {
    if (ctx.state === 'running' && enabled && !document.hidden) {
      if (!launch.matches(':active')) enter()
      if (!voice) voice = instrument(ctx)
      if (!interval) {
        voice.fade(true)
        interval = setInterval(mix, 85)
        mix()
      }
    }
    label()
  }
  function play() {
    if (!enabled || document.hidden) return
    clearTimeout(suspendTimer)
    if (!ctx) {
      try {
        ctx = new AudioContext()
      } catch {
        enabled = false
        button.hidden = true
        return
      }
      ctx.onstatechange = syncPlayback
      const atStart = scrollY === 0 && (!location.hash || location.hash === '#home')
      if (ctx.state === 'suspended' && atStart && !navigator.userActivation?.isActive) {
        root.classList.add('boarding')
      }
    }
    if (ctx.state !== 'running') ctx.resume().then(syncPlayback, label)
    syncPlayback()
  }
  function pause() {
    clearInterval(interval)
    interval = null
    if (!ctx) return
    voice?.fade(false)
    clearTimeout(suspendTimer)
    suspendTimer = setTimeout(() => ctx.suspend(), 180)
  }
  button.onclick = () => {
    enabled = !isPlaying()
    label()
    enabled ? play() : pause()
  }
  // A wheel scroll cannot unlock a blocked AudioContext. Only show the
  // launch state on a fresh arrival at the top, never on deep links.
  function unlock(e) {
    if (!e.isTrusted || (launch.contains(e.target) && e.type !== 'click')) return
    if (e.type === 'click' || e.type === 'keydown' || e.type === 'touchend') enter()
    if (enabled && !button.contains(e.target) && ctx?.state !== 'running') play()
  }
  for (const event of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) {
    document.addEventListener(event, unlock, { passive: true, capture: true })
  }
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()))
  addEventListener(
    'scroll',
    () => {
      const now = performance.now()
      velocity = clamp(Math.abs(scrollY - y) / Math.max(now - last, 10) / 3)
      y = scrollY
      last = now
    },
    { passive: true },
  )
  document.addEventListener('projectmotion', (event) => {
    if (isPlaying() && !document.hidden) voice.follow(event.detail)
  })
  document.addEventListener('click', (e) => {
    if (!isPlaying() || button.contains(e.target)) return
    if (e.target.closest('#sweep')) voice.accent('swat')
    else if (e.target.closest('.pilot')) voice.accent('roll')
    else if (e.target.closest('#gallery,#viewer')) voice.accent('photo')
    else if (e.target.closest('.books,.expand,summary')) voice.accent('page')
    else if (e.target.closest('button,a')) voice.accent('tick')
  })
  label()
  play()
}
