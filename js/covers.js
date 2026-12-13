// Six small two-ink illustrations for the essay jackets.
const repeat = (n, render) => Array.from({ length: n }, (_, i) => render(i)).join('')
const curves = repeat(
  9,
  (i) => `<path d="M-15 ${95 + i * 6} Q60 ${24 + i * 6} 99 ${106 + i * 4} T255 ${62 + i * 7}"/>`,
)
const engravings = [
  `<circle cx="172" cy="58" r="47" fill="var(--foil)"/>
   <path d="M-20 119Q85 97 91 57T52 47Q32 68 125 67" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="6 4"/>
   <g transform="translate(141 57) rotate(-24)" fill="currentColor">
   <path d="M-70-24h14l14 18 20-2-20-48 19 1 32 46 34 1q14 1 14 8t-14 8L9 9l-32 46-19 1 20-48-20-2-14 18h-14l6-24Z"/>
   <path d="M28-7h13V7H28z" fill="var(--cover)"/></g>`,
  `<g stroke="currentColor" fill="none" stroke-width="1.3">
   ${repeat(8, (i) => `<path d="M${i * 8} 145Q${35 + i * 13} ${15 - i * 7} ${72 + i * 18} 145"/>`)}
   </g><path d="M88 141Q123 49 195 17" fill="none" stroke="var(--foil)" stroke-width="6"/>
   <path d="M194 1l3 12 13-1-11 8 5 12-11-7-10 8 3-13-11-6 13-1Z" fill="var(--foil)"/>`,
  `<circle fill="var(--foil)" cx="113" cy="72" r="57"/>
   <path d="M62 62Q126 57 171 123H65Z" fill="var(--cover)"/>
   <path d="M121 107Q93 69 114 26Q147 75 121 107M108 111Q66 108 44 72Q96 68 108 111M130 108Q133 62 194 51Q175 104 130 108" fill="currentColor"/>
   <path d="M18 94Q111 145 224 95V150H18Z" fill="var(--cover)"/>
   <path d="M11 107Q110 155 230 105" stroke="currentColor" fill="none" stroke-width="2" stroke-dasharray="5 4"/>`,
  `<g fill="none" stroke="currentColor" stroke-width="2">
    <rect x="24" y="29" width="157" height="89" transform="rotate(-9 120 75)"/>
    <rect x="76" y="14" width="133" height="97" transform="rotate(12 120 75)"/></g>
    <path d="M59 49H181V115H59Z" fill="var(--cover)"/>
    ${repeat(5, (i) => `<g transform="translate(${63 + i * 28} ${i % 2 ? 63 : 76})" fill="${i === 2 ? 'var(--foil)' : 'currentColor'}"><circle r="10"/><path d="M-13 33V25a13 13 0 0126 0v8Z"/></g>`)}
    <path d="M37 111h166" stroke="var(--foil)" stroke-width="5"/>`,
  `<g stroke-width="1.8" fill="none">${repeat(14, (i) => `<ellipse stroke="${i > 10 ? 'var(--foil)' : 'currentColor'}" cx="120" cy="${16 + i * 8.3}" rx="${45 + Math.sin(i * 0.29) * 42}" ry="${13 - i * 0.8}" />`)}</g>`,
  `<g stroke="var(--foil)" stroke-width="1.3" fill="none">${curves}</g>
   <g transform="rotate(17 120 68)"><path d="M102 21h36v9l9 10v81q0 9-9 9h-36q-9 0-9-9V40l9-10Z" fill="currentColor"/>
   <path d="M100 3h40v14h-40zM93 54h54v37H93z" fill="var(--foil)"/>
   <circle r="10" cx="120" cy="72" fill="var(--cover)"/></g>`,
]

export function cover(index) {
  return `<svg viewBox="0 0 240 140" class="engraving" aria-hidden="true">${engravings[index] || ''}</svg>`
}
