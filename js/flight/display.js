// The desktop, phone and travelling print share a continuous mountain landscape.
export function landscape(ctx, h, device) {
  const w = ctx.canvas.width
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  const portrait = device === 'phone'
  for (const [stop, color] of [
    [0, '#252f7d'],
    [0.26, '#886ab0'],
    [0.5, '#ff8766'],
    [0.68, '#ffe49d'],
    [1, '#ee8b5c'],
  ])
    sky.addColorStop(stop, color)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#ffedb9'
  ctx.beginPath()
  ctx.arc(w * 0.69, h * 0.46, Math.min(w, h) * 0.124, 0, Math.PI * 2)
  ctx.fill()
  for (let i = 0; i < 66; i++) {
    ctx.fillStyle = 'rgba(255,249,220,.67)'
    ctx.beginPath()
    ctx.arc(
      w * (Math.cos(i * 3.69) * 0.5 + 0.5),
      h * 0.305 * (0.5 + 0.49 * Math.sin(i * 1.97)),
      w * (0.00065 + (i % 4) * 0.00025),
      0,
      Math.PI * 2,
    )
    ctx.fill()
  }
  const slopes = ['#cd6779', '#a94862', '#703c65', '#49315f', '#232950', '#111d45']
  slopes.forEach((color, k) => {
    ctx.beginPath()
    ctx.moveTo(0, h)
    for (let i = 0; i <= 512; i++) {
      const x = i / 512
      const ridges =
        Math.sin(x * 10 + 1.5 * k) * 0.057 +
        Math.sin(6 * x + k * 7) * 0.044 +
        Math.cos(x * 25 + k * 8) * 0.018 +
        Math.sin(x * 41 + k * 16) * 0.008
      ctx.lineTo(w * x, h * (0.52 + k * 0.073 + ridges + 0.004 * Math.sin(i * k + 0.16)))
    }
    ctx.lineTo(w, h)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
  })
  if (!device) return
  const panel = (x, y, width, height, r, color) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(x, y, width, height, r)
    ctx.fill()
  }
  if (portrait) {
    ctx.textAlign = 'center'
    ctx.font = '500 210px Arial'
    ctx.fillStyle = '#fff9ea'
    ctx.fillText('09:41', w / 2, 0.24 * h)
    ctx.font = '500 46px Arial'
    ctx.fillText('Sunday, 13 December', w / 2, 0.28 * h)
    panel(332, h - 76, 360, 16, 8, 'white')
    return
  }
  panel(285, -16, 454, 113, 35, '#070815')
  panel(315, 17, 63, 63, 10, '#fa7354')
  panel(334, 34, 26, 26, 13, '#ffeba7')
  ctx.fillStyle = 'white'
  ctx.font = '600 25px Arial'
  ctx.fillText('If Only You Knew', 400, 44)
  ctx.fillStyle = '#aab2ce'
  ctx.font = '19px Arial'
  ctx.fillText('RTX', 400, 71)
  for (let i = 0; i < 8; i++) {
    const height = [11, 28, 20, 40, 31, 9, 18, 13][i]
    panel(647 + i * 8, 49 - height / 2, 4, height, 2, '#fe815b')
  }
  panel(269, h - 81, 486, 65, 16, '#e8eeff47')
  for (let j = 0; j < 9; j++) {
    panel(
      282 + 52 * j,
      h - 70,
      43,
      43,
      11,
      ['#45a9ff', '#fa7441', '#212645', '#e22e49', '#31be87', '#f3ac2c', '#5545a2', '#faf8ed', '#72a2c7'][
        j
      ],
    )
    panel(294 + 52 * j, h - 58, 19, 19, j % 2 ? 9 : 4, j === 7 ? '#e13a33' : '#fff9')
  }
}
