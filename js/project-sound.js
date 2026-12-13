// Motion samples come from the visible model. Short envelopes decay on
// their own when the scene leaves the viewport or rendering stops.
export function projectSound({ ctx, oscillator, channel, tone, rustle, pitch }) {
  const buzz = oscillator(200, 0)
  const pan = channel(0)
  // A few harmonics keep the wingbeat audible on a phone speaker.
  const wave = ctx.createPeriodicWave(
    new Float32Array(9),
    Float32Array.from([0, 1, 0.6, 0.42, 0.21, 0.13, 0.075, 0.05, 0.02]),
  )
  buzz.osc.setPeriodicWave(wave)
  const flutter = oscillator(29, 7)
  flutter.gain.connect(buzz.osc.frequency)
  flutter.osc.start()
  buzz.gain.connect(pan)
  buzz.osc.start()
  function wingbeat({ speed, turn, progress }) {
    const now = ctx.currentTime
    buzz.osc.frequency.setTargetAtTime(184 + 77 * speed - 27 * turn, now, 0.035)
    pan.pan.setTargetAtTime((progress - 0.5) * 1.5, now, 0.045)
    const level = buzz.gain.gain
    level.cancelScheduledValues(now)
    level.setTargetAtTime(0.044 * speed, now, 0.025)
    level.setTargetAtTime(0, now + 0.12, 0.042)
  }

  function transfer(direction) {
    // A soft stereo sweep follows the file. A two-note confirmation resolves on arrival.
    for (let i = 0; i < 4; i++) {
      const p = direction * (i / 3 - 0.5)
      rustle(670 + i * 290, 0.32, 0.057, p, i * 0.064)
    }
    const destination = direction * 0.52
    const note = direction > 0 ? 659.25 : 493.88
    tone(note * 0.52, 0.22, 0.025, -destination, 0, note)
    tone(note, 0.73, 0.035, destination, 0.38)
    tone(note * 1.5, 0.48, 0.019, destination, 0.45)
  }
  function servo(side) {
    const pan = 0.39 * side
    const hz = side < 0 ? 466 : 523
    tone(hz, 0.154, 0.014, pan, 0, hz * 1.64)
    tone(hz * 2.01, 0.121, 0.006, pan, 0, hz * 3.26)
    rustle(1850, 0.18, 0.038, pan)
    rustle(3300, 0.074, 0.061, pan, 0.114)
    tone(270, 0.087, 0.024, pan, 0.114, 95)
  }
  function neuron(step) {
    const note = pitch([59, 66, 73, 78, 59, 66, 74, 81][step % 8])
    const pan = [-0.5, 0.29, -0.22, 0.48][step % 4]
    tone(note, 0.52, 0.028, pan)
    tone(note * 2, 0.18, 0.009, pan, 0.026, note * 2.1)
    tone(note * 0.5, 0.31, 0.011, -pan, 0.097)
  }

  let scene = '',
    previous,
    lastTime = 0
  return ({ model, t, motion }) => {
    if (model === 'fly') {
      wingbeat(motion)
      return
    }
    const fresh = scene !== model || t - lastTime > 0.32
    lastTime = t
    scene = model
    if (!fresh && previous !== motion) {
      if (model === 'devices') transfer(motion % 2 === 0 ? 1 : -1)
      if (model === 'robot') servo(motion % 2 === 0 ? 1 : -1)
      if (model === 'recursion') neuron(motion)
      if (model === 'compression') {
        for (let i = 0; i < 4; i++) {
          const pan = 0.55 - 0.36 * i
          rustle(1100 + i * 260, 0.095, 0.042, pan, i * 0.047)
          tone(145 + i * 43, 0.14, 0.025, pan, i * 0.047, 70)
        }
      }
    }
    previous = motion
  }
}
