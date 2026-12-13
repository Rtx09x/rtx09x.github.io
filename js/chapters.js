import { cover } from './covers.js'
import { contactSheet } from './gallery.js'
import { notebook, paperControls } from './research.js'
import { mountWork } from './work.js'
const arrow = '<svg aria-hidden="true"><use href="#arrow"/></svg>'
const link = (url, title) =>
  url.startsWith('#')
    ? `<a href="${url}">${title} ↓</a>`
    : `<a href="${url}" target="_blank" rel="noopener">${title} ${arrow}</a>`
const links = (items) =>
  `<div class="links">${items.map((l) => link(l.url, l.label || l.name)).join('')}</div>`
const number = (n) => String(n + 1).padStart(2, '0')
function list(items) {
  return items
    .map((item) => {
      const title = item.title || item.name
      const tag = item.role || item.date || item.year
      const body = `<div>${tag ? '<small class="micro">' + tag + '</small>' : ''}<h3>${title}</h3>
      <p>${item.desc || item.sub}</p></div>`
      return item.url ? link(item.url, body) : '<article>' + body + '</article>'
    })
    .join('')
}
function archive(title, items) {
  return `<details><summary>${title}<span class="micro">${items.length}</span></summary><div class="rows">${list(items)}</div></details>`
}
function section(id, title, body) {
  return `<section id="${id}" class="chapter"><h2>${title}</h2>${body}</section>`
}

function projects(work) {
  return `<section id="work">
    <h2 class="micro">Selected work</h2>
    <div id="objects">
      <div class="project-index" role="group" aria-label="Browse projects">
        <button aria-label="Previous project">↑</button>
        <label>All projects <svg viewBox="0 0 12 8" aria-hidden="true"><path d="m1 1 5 5 5-5" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>
          <select aria-label="Jump to project">
            <option value="" disabled selected>All projects</option>
            ${work.featured.map((p, i) => `<option value="${i}">${p.name}</option>`).join('')}
          </select>
        </label>
        <button aria-label="Next project">↓</button>
      </div>
    </div>
    <div class="projects">${work.featured
      .map(
        (item) => `
      <article id="${item.name.toLowerCase().replaceAll(' ', '-')}" data-model="${item.model}">
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
        ${item.aside ? `<aside>${item.aside}</aside>` : ''}
        ${links(item.links)}
        ${item.model === 'fly' ? '<div class="data-note" hidden><button id="sweep">↻ &nbsp; Replay a swat</button><span>Recorded simulation · 32,000 neurons shown</span></div>' : ''}
      </article>`,
      )
      .join('')}
    </div>
  </section>
  <div id="archive" class="archive">${archive('More projects', work.archive)}</div>`
}

function bookshelf(posts) {
  return (
    '<div class="books">' +
    posts
      .map((post, i) => {
        return link(
          post.url,
          `<div class="book"><small class="micro">Nº ${number(i)} <span>${post.date}</span></small>
      <h3>${post.title}</h3>${cover(i)}</div>
      <p>${post.sub}</p>`,
        )
      })
      .join('') +
    '</div>'
  )
}

function gallery(items) {
  const viewer = document.querySelector('#viewer')
  viewer.innerHTML = `<button aria-label="Close photo" class="close">×</button>
    <figure><img alt=""><figcaption></figcaption></figure>
    <div><button aria-label="Previous photo">←</button><span class="micro"></span><button aria-label="Next photo">→</button></div>`
  let current = 0
  function show(i) {
    current = (i + items.length) % items.length
    const photo = items[current]
    const img = viewer.querySelector('img')
    img.src = photo.src
    img.alt = photo.caption
    viewer.querySelector('figcaption').textContent = photo.caption
    viewer.querySelector('span').textContent = number(current) + ' / ' + items.length
    if (!viewer.open) viewer.showModal()
  }
  const [close, prev, next] = viewer.querySelectorAll('button')
  close.onclick = () => viewer.close()
  viewer.onclick = (e) => {
    if (e.target === viewer) viewer.close()
  }
  prev.onclick = () => show(current - 1)
  next.onclick = () => show(current + 1)
  viewer.onkeydown = (e) => {
    if (e.key === 'ArrowLeft') prev.click()
    if (e.key === 'ArrowRight') next.click()
  }
  return show
}

export function chapters(data) {
  const { work, about, labs, updates, blogs, creative, connect } = data
  const { items, albumUrl, albumLabel } = data.gallery

  const email = connect.items.find((x) => x.primary)
  const [song, video, ...hobbies] = creative.cards
  document.querySelector('#chapters').innerHTML =
    projects(work) +
    notebook(data) +
    `<section id="about" class="chapter">
      <figure><img src="assets/profile.jpg" loading="lazy" alt="Rudra Tiwari"><figcaption>Hey, I’m Rudra!</figcaption></figure>
      <div><div class="micro">About me</div><h2>I like making things.</h2>
        ${about.body.map((p) => '<p>' + p + '</p>').join('')}
        ${links(data.profile.socials)}
      </div>
    </section>` +
    section('labs', 'Labs & communities', `<div class="rows">${list(labs.items)}</div>`) +
    section(
      'updates',
      'Awards & milestones',
      `<div class="rows">${list(updates.featured)}</div>
      ${archive('More milestones', updates.items)}`,
    ) +
    section('blogs', 'Stories', bookshelf(blogs.posts)) +
    section(
      'creative',
      'Outside the terminal',
      `
      <div class="music">
        <div><small class="micro">${song.sub}</small><h3>${song.title}</h3>
        <button class="listen">▶ &nbsp; Listen on Spotify</button></div>
        <div><small class="micro">${video.sub}</small><h3>${video.title}</h3>
        ${link(video.url, 'Watch on YouTube')}</div>
      </div>
      <div class="rows">${list(hobbies)}</div>
      ${links(creative.links)}`,
    ) +
    section(
      'gallery',
      'Camera roll',
      `
      <div class="prints">${Array.from({ length: 6 }, (_, i) => `<button aria-label="Open photo ${i + 1}"></button>`).join('')}</div>
      <div class="links"><button id="shuffle">Shuffle ↻</button><button id="browse">Browse all ${items.length} photos →</button>${link(albumUrl, albumLabel)}</div>`,
    ) +
    `<footer id="connect">
      <div class="micro">${data.profile.status}</div>
      <h2>${link(email.url, 'Let’s talk.')}</h2>
      <a href="${email.url}">${email.handle}</a>
      <p>I’m <strong>${connect.handle}</strong> pretty much everywhere.</p>
      ${links(connect.items.filter((x) => !x.primary))}
      <div class="base micro">© 2026 Rudra Tiwari <a href="#home">Back to top ↑</a></div>
    </footer>`
  document.querySelector('.listen').onclick = (e) => {
    const player = document.createElement('iframe')
    player.title = song.title + ' on Spotify'
    player.src = song.embed
    player.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'
    const sound = document.querySelector('#audio')
    if (sound.getAttribute('aria-pressed') === 'true') sound.click()
    e.currentTarget.replaceWith(player)
  }
  const show = gallery(items)
  contactSheet(items, show)
  paperControls()
  mountWork()
}
