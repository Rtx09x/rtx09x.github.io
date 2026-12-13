import { chapters } from './chapters.js'
import { goToProject } from './work.js'
const $ = (s) => document.querySelector(s)
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = (x) => Math.max(0, Math.min(1, x))
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const home = $('#home'),
  vista = $('.vista'),
  model = $('#model')
const intro = $('.intro'),
  pilot = $('.pilot'),
  instruments = $('.instruments')
const sky = $('.sky'),
  cloud = $('.cloud'),
  mist = $('.mist'),
  parts = $('#parts')
const header = $('header')
let previous = -1
function visibility(node, opacity) {
  node.style.opacity = opacity
  node.style.visibility = opacity ? 'visible' : 'hidden'
}
function fly() {
  const h = vista.offsetHeight
  const p = clamp(scrollY / (reduce.matches ? h : Math.max(1, home.offsetHeight - h)))
  if (p === 1 && previous === 1) return
  previous = p
  header.classList.toggle('solid', p > 0.69)
  const lift = ease(p / 0.32)
  const landing = ease((p - 0.84) / 0.16)
  visibility(parts, reduce.matches ? 0 : ease((p - 0.24) / 0.06) * (1 - ease((p - 0.4) / 0.06)))
  const mobile = matchMedia('(max-aspect-ratio:4/5)').matches
  const zoom = reduce.matches
    ? 1
    : 1 +
      0.15 * lift +
      (mobile ? -0.22 : 0.43) * Math.sin(Math.PI * ease((p - 0.38) / 0.29)) -
      0.51 * ease((p - 0.51) / 0.22) -
      0.57 * ease((p - 0.78) / 0.22)
  const dx = mobile ? 0 : -20.5
  const dy = (mobile ? -18 : 0) - 12 * ease((p - 0.54) / 0.16)
  model.style.transform =
    'translate(-50%,-50%) translate(' +
    (dx * lift + 12 * ease((p - 0.78) / 0.22)) +
    'vw,' +
    (dy * lift - 21 * ease((p - 0.78) / 0.22)) +
    'svh) scale(' +
    zoom +
    ')'
  sky.style.transform = 'scale(' + (1 + (reduce.matches ? 0 : p * 0.26)) + ')'
  intro.style.translate = reduce.matches ? 'none' : -p * 50 + 'vw 0'
  visibility(intro, 1 - ease(p / 0.21))
  visibility(pilot, 1 - ease(p / 0.11))
  visibility(instruments, 1 - ease(p / 0.13))
  cloud.style.opacity = ease(p / 0.34)
  cloud.style.transform = 'translateY(' + (100 - 74 * ease(p / 0.73) - 26 * ease((p - 0.85) / 0.15)) + '%)'
  mist.style.opacity = ease((p - 0.77) / 0.23)
  model.style.opacity = 1 - landing
  if (reduce.matches) {
    model.style.transform = 'translate(-50%,-50%)'
    model.style.opacity = 1
    visibility(intro, 1)
    visibility(instruments, 1)
  }
}
addEventListener('scroll', fly, { passive: true })
addEventListener('resize', fly)
reduce.addEventListener('change', fly)
fly()

function navigate(hash, instant = false) {
  const target = document.getElementById(hash.slice(1))
  if (!target) return
  if (target.matches('.projects article')) return goToProject(target, instant)
  if (target.id === 'archive') target.querySelector('details').open = true
  const top =
    target === parts
      ? (home.offsetHeight - vista.offsetHeight) * (reduce.matches ? 0.73 : 0.34)
      : target.getBoundingClientRect().top + scrollY - (target.id === 'archive' ? 100 : 0)
  scrollTo({ top, behavior: instant || reduce.matches ? 'instant' : 'smooth' })
}
const toggle = $('#menuToggle'),
  menu = $('#menu')
function openMenu(open) {
  menu.hidden = !open
  toggle.setAttribute('aria-expanded', String(open))
}
toggle.addEventListener('click', () => openMenu(menu.hidden))
document.addEventListener('click', (e) => {
  if (!toggle.contains(e.target)) openMenu(false)
  const anchor = e.target.closest('a[href^="#"]')
  if (!anchor || e.ctrlKey || e.metaKey || e.shiftKey) return
  e.preventDefault()
  const hash = anchor.hash === '#parts' && (reduce.matches || parts.hidden) ? '#work' : anchor.hash
  if (location.hash !== hash) history.pushState(null, '', hash)
  navigate(hash)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !menu.hidden) {
    openMenu(false)
    toggle.focus()
  }
})
header.addEventListener('focusout', (e) => {
  if (!header.contains(e.relatedTarget)) openMenu(false)
})
addEventListener('popstate', () => navigate(location.hash || '#home', true))
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})
function tick() {
  $('time').textContent = clock.format(Date.now())
}
tick()
setInterval(tick, 1000)

import { initSound } from './sound.js'
initSound()

fetch('content.json')
  .then((r) => r.json())
  .then((data) => {
    menu.innerHTML = data.nav.map((n) => '<a href="#' + n.id + '">' + n.tip + '</a>').join('')
    chapters(data)
    if (location.hash) navigate(location.hash, true)
  })
