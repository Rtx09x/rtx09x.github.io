const arrow = '<svg aria-hidden="true"><use href="#arrow"/></svg>'
const out = (url, label) => `<a href="${url}" target="_blank" rel="noopener">${label} ${arrow}</a>`

export function notebook({ research, work, profile }) {
  const leaderboard = work.featured.find((item) => item.model === 'crystal').links[0].url
  const orcid = profile.socials.find((item) => item.label === 'ORCID').url
  const groups = [...new Set(research.papers.map((p) => p.category))]
  const tabs = ['All', ...groups]
    .map(
      (group, i) => `<button type="button" aria-pressed="${i === 0}" data-group="${i}">${group}</button>`,
    )
    .join('')
  const entries = research.papers
    .map(
      (p, i) =>
        `<li data-topic="${groups.indexOf(p.category) + 1}"><span class="micro">${String(i + 1).padStart(2, '0')}</span>
     ${out(p.url, p.title + '<small>' + (p.url.startsWith('https://doi.org/') ? p.url.slice(16) : 'Open Research · PDF') + '</small>')}</li>`,
    )
    .join('')
  return `<section class="chapter" id="research">
    <div class="micro">RudraNet on Matbench</div>
    <h2>Four models.<br>Three in the top ten.</h2>
    <div class="results">
      <div><p>I’m a <a href="https://github.com/materialsproject/matbench/pulls?q=is%3Apr+is%3Amerged+author%3ARtx09x" target="_blank" rel="noopener">contributor to Matbench</a>, part of the Materials Project at Berkeley Lab. The project is led by <a href="https://vcresearch.berkeley.edu/faculty/kristin-persson" target="_blank" rel="noopener">UC Berkeley professor Kristin Persson</a>. Matbench tests how well models predict the properties of materials.</p>
      <p>After 300 experiments across six tasks, my work on TRIADS grew into RudraNet. <strong>Three of my four models rank in the top ten</strong> on their respective global Matbench leaderboards, including fourth worldwide for exfoliation energy.</p>
      <div class="links">${out(leaderboard, 'Full Matbench results')}${out('https://doi.org/10.5281/zenodo.19200579', 'TRIADS paper')}</div></div>
      <table><caption>Matbench v0.1 · 13 December 2026</caption><thead><tr><th>Task</th><th>Rank</th><th>Mean absolute error</th></tr></thead>
      <tbody>${research.results.map(({ task, key, rank, value, unit }) => `<tr><td>${out('https://matbench.materialsproject.org/Leaderboards%20Per-Task/matbench_v0.1_matbench_' + key + '/', task)}</td><td>${rank}</td><td>${value} <small>${unit}</small></td></tr>`).join('')}</tbody></table>
    </div>
  </section>
  <section id="papers" class="chapter">
    <div class="micro">${research.papers.length} papers &nbsp; / &nbsp; 2026</div>
    <h2>Research papers</h2>
    <p>I founded Open Research to publish my work and give other researchers a place to take it further. My research spans quantum error correction, machine learning and computers built from materials with memory. Anyone can pick up an open question, challenge a proof or bring a new idea.</p>
    <div class="links">${out(orcid, 'ORCID')}${out('https://github.com/Rtx09x/Open-Research', 'Open Research')}${out('https://github.com/Rtx09x/Open-Research/blob/main/CONTRIBUTING.md', 'Contribute')}</div>
    <div class="filters" role="group" aria-label="Filter research papers">${tabs}</div>
    <ol class="ledger">${entries}</ol>
    <button class="expand" aria-expanded="false"></button>
  </section>`
}

export function paperControls() {
  const el = document.querySelector('#papers')
  const more = el.querySelector('.expand')
  const filters = [...el.querySelectorAll('[data-group]')]
  const papers = [...el.querySelectorAll('.ledger li')]
  let topic = '0',
    expanded = false
  function display() {
    const filtered = papers.filter((p) => topic === '0' || p.dataset.topic === topic)
    papers.forEach((p) => (p.hidden = true))
    filtered.slice(0, expanded ? filtered.length : 4).forEach((p) => (p.hidden = false))
    more.hidden = filtered.length <= 4
    more.textContent = expanded ? 'Show fewer ↑' : 'Show all ' + filtered.length + ' papers ↓'
    more.setAttribute('aria-expanded', expanded)
  }
  for (const button of filters)
    button.onclick = () => {
      topic = button.dataset.group
      filters.forEach((b) => b.setAttribute('aria-pressed', b === button))
      expanded = false
      display()
    }
  more.onclick = () => {
    expanded = !expanded
    display()
    if (!expanded) el.querySelector('.filters').scrollIntoView({ block: 'center' })
  }
  display()
}
