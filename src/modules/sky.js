import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SKILLS } from '../cv.js'
import { esc } from './ui.js'
import { still, lite } from '../env.js'

gsap.registerPlugin(ScrollTrigger)

// Skill constellation: every row in SKILLS is a bright star, the tools in its
// description become small stars around it. Built entirely from cv.js.

// "Creative Design (Intermediate)" -> ['Creative Design', 'Intermediate']
const parse = t => { const m = t.match(/^(.*?)\s*\(([^)]+)\)\s*$/); return m ? [m[1], m[2]] : [t, ''] }
// the description becomes small stars only when it reads like a list of tools
const minorsOf = s => {
  const parts = s.split(/,\s*/).map(p => p.replace(/^dan\s+/i, '').trim()).filter(Boolean)
  return parts.every(p => p.length <= 20) ? parts : []
}
// seeded random: the sky looks the same on every visit
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }

const GROUPS = [
  { name: 'Teknis', col: '#9ee3ff', rows: SKILLS.tech },
  { name: 'Kreatif', col: '#ff8a6b', rows: SKILLS.write }
]

// text width in viewBox units, measured with the real font (estimate as a fallback)
let ctx
const textW = (t, size) => {
  ctx = ctx || document.createElement('canvas').getContext('2d')
  if (!ctx) return t.length * size * 0.53
  ctx.font = `400 ${size}px Figtree, sans-serif`
  return ctx.measureText(t).width
}

// phones: a tidy vertical constellation. One straight spine on the left holds the
// big stars; each name sits beside its star and the tools line up in rows below it.
function phoneLayout () {
  const VW = 420; const SX = 34; const TX = 60; const MAXX = VW - 16
  const nodes = []; const links = []
  let y = 70
  GROUPS.forEach((g, gi) => {
    if (gi) y += 16
    g.rows.forEach((r, ri) => {
      const [name, level] = parse(r[1])
      const major = { id: `${gi}-${ri}`, x: SX, y, major: true, col: g.col, name, level, icon: r[0], sub: r[2], g: gi }
      nodes.push(major)
      if (ri) links.push([nodes.find(q => q.id === `${gi}-${ri - 1}`), major, 'ch'])
      let ty = y + (level ? 44 : 28)
      let tx = TX + 4
      let mins = minorsOf(r[2])
      if (!mins.length) mins = [r[2]] // e.g. "English: B2 (...)": show it as one tool
      mins.forEach((m, k) => {
        const w = 9 + textW(m, 13.5)
        if (tx + w > MAXX && tx > TX + 4) { tx = TX + 4; ty += 23 }
        nodes.push({ id: `${gi}-${ri}-${k}`, x: tx, y: ty, cos: 1, sin: 0, name: m, col: g.col, p: major.id })
        tx += w + 22
      })
      y = ty + 42
    })
  })
  const lastTech = nodes.filter(n => n.major && n.g === 0).pop()
  const firstWrite = nodes.find(n => n.major && n.g === 1)
  if (lastTech && firstWrite) links.push([lastTech, firstWrite, 'br'])
  return { VW, VH: y - 10, nodes, links, narrow: true }
}

function layout (narrow) {
  if (narrow) return phoneLayout()
  const nodes = []; const links = []
  const VW = 1200; const VH = 540
  GROUPS.forEach((g, gi) => {
    const n = g.rows.length
    const [x0, x1] = gi ? [860, 1120] : [120, 600]
    g.rows.forEach((r, ri) => {
      const [name, level] = parse(r[1])
      const sign = (ri + gi) % 2 ? 1 : -1
      const x = n === 1 ? (x0 + x1) / 2 : x0 + (ri / (n - 1)) * (x1 - x0)
      const y = 270 + sign * 90
      const major = { id: `${gi}-${ri}`, x, y, sign, major: true, col: g.col, name, level, icon: r[0], sub: r[2], g: gi }
      nodes.push(major)
      if (ri) links.push([nodes.find(q => q.id === `${gi}-${ri - 1}`), major, 'ch'])
      const mins = minorsOf(r[2])
      mins.forEach((m, k) => {
        const t = ((sign < 0 ? -90 : 90) + (k - (mins.length - 1) / 2) * 42) * Math.PI / 180
        const mn = { id: `${gi}-${ri}-${k}`, x: +(x + Math.cos(t) * 92).toFixed(1), y: +(y + Math.sin(t) * 92).toFixed(1), cos: Math.cos(t), sin: Math.sin(t), name: m, col: g.col, p: major.id }
        nodes.push(mn); links.push([major, mn, 'mn'])
      })
    })
  })
  // a bridge between the two constellations
  const lastTech = nodes.filter(n => n.major && n.g === 0).pop()
  const firstWrite = nodes.find(n => n.major && n.g === 1)
  if (lastTech && firstWrite) links.push([lastTech, firstWrite, 'br'])
  return { VW, VH, nodes, links, narrow: false }
}

function label (n, narrow) {
  if (n.major) {
    if (narrow) return `<text class="lb" x="22" y="6" style="font-size:17px">${esc(n.name)}</text>${n.level ? `<text class="lv" x="22" y="24" style="font-size:10px">${esc(n.level.toUpperCase())}</text>` : ''}`
    const top = n.sign < 0
    return `<text class="lb" y="${top ? 34 : -40}" text-anchor="middle">${esc(n.name)}</text>${n.level ? `<text class="lv" y="${top ? 51 : -23}" text-anchor="middle">${esc(n.level.toUpperCase())}</text>` : ''}`
  }
  if (narrow) return `<text class="mn-t" x="9" y="4.5" style="font-size:13.5px">${esc(n.name)}</text>`
  const anchor = n.cos > 0.3 ? 'start' : n.cos < -0.3 ? 'end' : 'middle'
  const lx = (n.cos * 12).toFixed(1); const ly = (n.sin * 14 + (n.sin > 0.5 ? 9 : n.sin < -0.5 ? -2 : 4)).toFixed(1)
  return `<text class="mn-t" x="${lx}" y="${ly}" text-anchor="${anchor}">${esc(n.name)}</text>`
}

export function initSky (wrap) {
  if (!wrap) return
  wrap.innerHTML = `<div class="sky-stage"></div>
    <div class="sky-leg" aria-hidden="true">${GROUPS.map(g => `<span><i style="background:${g.col};box-shadow:0 0 10px ${g.col}"></i>${esc(g.name)}</span>`).join('')}</div>
    <p class="sky-hint" aria-hidden="true">Arahkan atau ketuk bintang besar</p>
    <i class="shoot" aria-hidden="true"></i><i class="shoot s2" aria-hidden="true"></i>
    <div class="sky-tip" role="status"></div>`
  const stage = wrap.querySelector('.sky-stage'); const tip = wrap.querySelector('.sky-tip')
  let L = null; let mode = ''; let played = still
  let svg; let gStars; let gNodes; let sx; let sy; let nx; let ny

  function render () {
    const narrow = wrap.clientWidth < 700; const m = narrow ? 'n' : 'w'
    if (m === mode) return
    const again = !!mode // a rebuild after a resize skips the intro
    mode = m; L = layout(narrow)
    const r = rng(11)
    let stars = ''
    // phones: keep the background stars off the text so every label stays clean
    const boxes = narrow ? L.nodes.map(n => n.major ? [n.x - 14, n.y - 16, n.x + 30 + textW(n.name, 17) * 1.1, n.y + 30] : [n.x - 8, n.y - 12, n.x + 14 + textW(n.name, 13.5), n.y + 10]) : []
    const free = (x, y) => !boxes.some(b => x > b[0] && x < b[2] && y > b[1] && y < b[3])
    for (let i = 0, made = 0; i < 400 && made < (narrow ? 55 : 150); i++) {
      const cx = r() * L.VW; const cy = r() * L.VH; const rr = r() * 1.1 + 0.35; const d1 = r() * 4; const d2 = 2 + r() * 3
      if (narrow && !free(cx, cy)) continue
      made++
      stars += `<circle class="st" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rr.toFixed(2)}" style="animation-delay:${d1.toFixed(2)}s;animation-duration:${d2.toFixed(2)}s"/>`
    }
    const br = L.links.find(l => l[2] === 'br')
    stage.innerHTML = `<svg class="sky${L.narrow ? ' nw' : ''}" viewBox="0 0 ${L.VW} ${L.VH}" aria-hidden="true">
      <defs>
        <radialGradient id="skyGlow"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        ${br ? `<linearGradient id="skyBr" gradientUnits="userSpaceOnUse" x1="${br[0].x}" y1="${br[0].y}" x2="${br[1].x}" y2="${br[1].y}"><stop offset="0" stop-color="${br[0].col}"/><stop offset="1" stop-color="${br[1].col}"/></linearGradient>` : ''}
      </defs>
      <g class="stars">${stars}</g>
      <g class="web">
        <g class="sky-links">${L.links.map(([a, b, k]) => `<path class="lk ${k}" data-a="${a.id}" data-b="${b.id}" d="M${a.x} ${a.y}L${b.x} ${b.y}" pathLength="1" stroke="${k === 'br' ? 'url(#skyBr)' : a.col}"/>`).join('')}</g>
        <g class="nodes">${L.nodes.map(n => n.major
          ? `<g class="nd mj" data-id="${n.id}" transform="translate(${n.x} ${n.y})"><circle class="hit" r="26"/><circle class="halo" r="10" fill="${n.col}"/><circle r="20" fill="url(#skyGlow)" opacity=".28"/><circle class="core" r="${L.narrow ? 5.5 : 6}" fill="${n.col}"/>${label(n, L.narrow)}</g>`
          : `<g class="nd mn" data-id="${n.id}" data-p="${n.p}" transform="translate(${n.x} ${n.y})"><circle class="hit" r="14"/><circle class="core" r="${L.narrow ? 2.6 : 2.8}" fill="#e3f4ff"/>${label(n, L.narrow)}</g>`).join('')}</g>
      </g>
    </svg>`
    svg = stage.querySelector('svg'); gStars = svg.querySelector('.stars'); gNodes = svg.querySelector('.web')
    if (!lite && !still) {
      sx = gsap.quickTo(gStars, 'x', { duration: 1.2, ease: 'power3' }); sy = gsap.quickTo(gStars, 'y', { duration: 1.2, ease: 'power3' })
      nx = gsap.quickTo(gNodes, 'x', { duration: 1.2, ease: 'power3' }); ny = gsap.quickTo(gNodes, 'y', { duration: 1.2, ease: 'power3' })
    }
    if (played || again) svg.querySelectorAll('.lk').forEach(l => { l.style.strokeDashoffset = 0 })
    blur()
  }

  function focus (id) {
    let n = L.nodes.find(q => q.id === id); if (!n) return
    if (!n.major) n = L.nodes.find(q => q.id === n.p)
    const on = new Set([n.id])
    L.links.forEach(([a, b]) => { if (a.id === n.id) on.add(b.id); if (b.id === n.id) on.add(a.id) })
    L.nodes.forEach(q => { if (q.p === n.id) on.add(q.id) })
    svg.classList.add('hl')
    svg.querySelectorAll('.nd').forEach(g => g.classList.toggle('on', on.has(g.dataset.id)))
    svg.querySelectorAll('.lk').forEach(l => l.classList.toggle('on', l.dataset.a === n.id || l.dataset.b === n.id))
    tip.innerHTML = `<span class="tip-i" style="color:${n.col};background:${n.col}22">${esc(n.icon)}</span><div><b>${esc(n.name)}</b>${n.level ? `<small>${esc(n.level)}</small>` : ''}<p>${esc(n.sub)}</p></div>`
    const w = wrap.clientWidth; const h = wrap.clientHeight
    let x = n.x / L.VW * w; const y = n.y / L.VH * h
    x = Math.max(150, Math.min(w - 150, x))
    tip.style.left = x + 'px'; tip.style.top = y + 'px'
    tip.classList.toggle('below', y < 150)
    tip.classList.add('show')
  }
  function blur () {
    if (!svg) return
    svg.classList.remove('hl')
    svg.querySelectorAll('.on').forEach(e => e.classList.remove('on'))
    tip.classList.remove('show')
  }

  wrap.addEventListener('pointermove', e => {
    const g = e.target.closest && e.target.closest('.nd')
    if (e.pointerType === 'mouse') g ? focus(g.dataset.id) : blur()
    if (sx) {
      const r = wrap.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width - 0.5; const py = (e.clientY - r.top) / r.height - 0.5
      sx(px * -18); sy(py * -12); nx(px * 6); ny(py * 4)
    }
  })
  wrap.addEventListener('pointerdown', e => { const g = e.target.closest && e.target.closest('.nd'); g ? focus(g.dataset.id) : blur() })
  wrap.addEventListener('pointerleave', () => { blur(); if (sx) { sx(0); sy(0); nx(0); ny(0) } })

  render()
  new ResizeObserver(render).observe(wrap)
  // phone rows are laid out from text widths: lay them out again once Figtree has loaded
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (mode === 'n') { mode = 'refit'; render() } })

  if (still) return
  gsap.timeline({ scrollTrigger: { trigger: wrap, start: 'top 80%', once: true }, onComplete: () => { played = true } })
    .from(wrap, { opacity: 0, y: 50, duration: 1, ease: 'power3.out' })
    .from(svg.querySelector('.stars'), { opacity: 0, duration: 1.4 }, 0.1)
    .from(svg.querySelectorAll('.core'), { scale: 0, transformOrigin: '50% 50%', duration: 0.7, stagger: 0.04, ease: 'back.out(3)' }, 0.25)
    .to(svg.querySelectorAll('.lk'), { strokeDashoffset: 0, duration: 1.1, stagger: 0.05, ease: 'power2.inOut' }, 0.45)
    .from(svg.querySelectorAll('.nd text'), { opacity: 0, duration: 0.6, stagger: 0.03 }, 0.8)
}
