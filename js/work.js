const mobile = matchMedia('(max-width:760px)')
const smallMotion = matchMedia('(prefers-reduced-motion: reduce)')

function offset(el, container) {
  const rect = el.getBoundingClientRect()
  if (container.hidden) return rect.top - document.querySelector('header').offsetHeight
  if (mobile.matches) return rect.top - container.offsetHeight
  return rect.top + rect.height / 2 - innerHeight * 0.51
}

export function goToProject(article, instant = false) {
  const top = scrollY + offset(article, document.querySelector('#objects'))
  scrollTo({ top, behavior: instant || smallMotion.matches ? 'instant' : 'smooth' })
}

export function mountWork() {
  const work = document.querySelector('#work')
  const container = work.querySelector('#objects')
  const articles = [...work.querySelectorAll('article')]
  const index = work.querySelector('.project-index')
  const [prev, nextButton] = index.querySelectorAll('button')
  const select = index.querySelector('select')
  let current = -1
  function go(i) {
    if (articles[i]) goToProject(articles[i])
  }
  prev.onclick = () => go(current - 1)
  nextButton.onclick = () => go(current + 1)
  select.onchange = () => {
    go(Number(select.value))
    select.value = ''
  }
  function progress() {
    const rect = work.getBoundingClientRect()
    if (rect.bottom < 0 || rect.top > innerHeight) return
    const centers = articles.map((el) => offset(el, container))
    const next = centers.findIndex((y) => y > 0)
    const position =
      next === -1
        ? articles.length - 1
        : next === 0
          ? 0
          : next - 1 - centers[next - 1] / (centers[next] - centers[next - 1])
    container.dataset.position = position
    container.dispatchEvent(new Event('position'))
    const active = Math.round(position)
    if (active === current) return
    current = active
    work.dataset.scene = articles[active].dataset.model
    prev.disabled = active === 0
    nextButton.disabled = active === articles.length - 1
    prev.title = articles[active - 1]?.querySelector('h3').textContent || ''
    nextButton.title = articles[active + 1]?.querySelector('h3').textContent || ''
  }
  addEventListener('scroll', progress, { passive: true })
  addEventListener('resize', progress)
  progress()
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      observer.disconnect()
      import('./flight/objects.js')
        .then(({ exhibit }) => exhibit(container))
        .catch(() => (container.hidden = true))
        .finally(() => {
          const target = articles.find((a) => '#' + a.id === location.hash)
          if (container.hidden && target) goToProject(target, true)
          progress()
        })
    },
    { rootMargin: '90% 0px' },
  )
  observer.observe(container)
}
