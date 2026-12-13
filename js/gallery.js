// Draw six distinct prints. A shuffle changes every slot, keeping a stable
// position for each picture in the full gallery.
export function contactSheet(items, show) {
  const prints = document.querySelector('.prints')
  const reduce = matchMedia('(prefers-reduced-motion:reduce)')
  const slots = [...prints.querySelectorAll('button')]
  let visible = [],
    generation = 0
  function shuffle() {
    const id = ++generation
    const pool = items.map((_, i) => i).filter((i) => !visible.includes(i))
    const picked = slots.map(() => pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
    visible = picked
    slots.forEach((button, index) => {
      const i = picked[index]
      const img = new Image()
      img.alt = items[i].caption
      img.src = items[i].src
      img
        .decode()
        .then(() => {
          if (generation !== id) return
          button.replaceChildren(img)
          button.onclick = () => show(i)
          if (!reduce.matches)
            button.animate(
              [
                { opacity: 0, transform: 'translateY(-18px) rotateY(60deg)' },
                { opacity: 1, transform: 'translateY(0) rotateY(0)' },
              ],
              { duration: 465, delay: index * 55, fill: 'backwards' },
            )
        })
        .catch(() => (button.textContent = 'View photo'))
    })
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      shuffle()
    },
    { rootMargin: '100% 0px' },
  )
  observer.observe(prints)
  document.querySelector('#shuffle').onclick = shuffle
  document.querySelector('#browse').onclick = () => show(0)
}
