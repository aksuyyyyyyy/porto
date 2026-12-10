import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { still, lite } from '../env.js'

gsap.registerPlugin(ScrollTrigger)

// Atmosphere and small interface details shared by every page:
// aurora curtain, film grain, frost trail behind the cursor, live clocks,
// scrambled eyebrow labels, nav section indicator, pointer tilt.

const fine = () => matchMedia('(pointer:fine)').matches

export function initAtmos () {
  const au = document.createElement('div')
  au.className = 'aurora'; au.setAttribute('aria-hidden', 'true')
  au.innerHTML = '<i></i><i></i><i></i>'
  document.body.prepend(au)
  const gr = document.createElement('div')
  gr.className = 'grain'; gr.setAttribute('aria-hidden', 'true')
  document.body.appendChild(gr)
  // the aurora is brightest over the hero and settles down as you scroll
  if (!still) gsap.to(au, { opacity: 0.3, ease: 'none', scrollTrigger: { start: 0, end: () => innerHeight * 1.2, scrub: true } })
}

// Clocks: any element with data-clock shows the local time of the CV's city.
export function initClocks (timeZone = 'Asia/Jakarta') {
  const els = [...document.querySelectorAll('[data-clock]')]; if (!els.length) return
  let f
  try { f = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) } catch (e) { f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) }
  const tick = () => { const t = f.format(new Date()); els.forEach(e => { e.textContent = e.dataset.clock === 'short' ? t.slice(0, 5) : t }) }
  tick(); setInterval(tick, 1000)
}

const GLYPH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>*+'
export function scramble (el, to, dur = 0.9) {
  if (still) { el.textContent = to; return }
  const o = { p: 0 }
  return gsap.to(o, {
    p: 1, duration: dur, ease: 'power2.out',
    onUpdate () {
      const k = Math.floor(o.p * to.length); let s = to.slice(0, k)
      for (let i = k; i < to.length; i++) s += to[i] === ' ' ? ' ' : GLYPH[Math.random() * GLYPH.length | 0]
      el.textContent = s
    },
    onComplete () { el.textContent = to }
  })
}

// Small uppercase labels above headings decode themselves when they scroll in.
export function initEyebrows () {
  document.querySelectorAll('.eyebrow').forEach(el => {
    const to = el.textContent
    if (still) return
    gsap.set(el, { opacity: 0 })
    ScrollTrigger.create({
      trigger: el, start: 'top 92%', once: true,
      onEnter: () => { gsap.to(el, { opacity: 1, duration: 0.3 }); scramble(el, to, 1) }
    })
  })
}

// A glowing line under the nav link of the section you are reading.
export function initNavSpy () {
  const links = [...document.querySelectorAll('.links a[data-scroll]')]; if (!links.length) return
  const box = links[0].parentElement
  const ind = document.createElement('i'); ind.className = 'nav-ind'; ind.setAttribute('aria-hidden', 'true')
  box.appendChild(ind)
  let cur = null
  const set = a => {
    if (a === cur) return
    cur = a
    links.forEach(l => l.classList.toggle('on', l === a))
    if (!a) { gsap.to(ind, { opacity: 0, duration: 0.3 }); return }
    gsap.to(ind, { x: a.offsetLeft, width: a.offsetWidth, opacity: 1, duration: still ? 0 : 0.6, ease: 'expo.out' })
  }
  links.forEach(a => {
    const sec = document.querySelector(a.getAttribute('href')); if (!sec) return
    ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', onToggle: s => { if (s.isActive) set(a); else if (cur === a) set(null) } })
  })
  addEventListener('resize', () => { if (cur) gsap.set(ind, { x: cur.offsetLeft, width: cur.offsetWidth }) })
}

// The nav slides away while you read downwards and comes back when you scroll up.
export function initNavHide () {
  const nav = document.querySelector('.nav'); if (!nav || still) return
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => nav.classList.toggle('hide', s.direction === 1 && s.scroll() > innerHeight * 0.6) })
}

// Frost sparks that fall off the cursor.
export function initTrail () {
  if (lite || still || !fine()) return
  const cv = document.createElement('canvas')
  cv.className = 'trail'; cv.setAttribute('aria-hidden', 'true')
  document.body.appendChild(cv)
  const cx = cv.getContext('2d'); let W, H, d
  const size = () => { d = Math.min(devicePixelRatio, 2); W = cv.width = innerWidth * d; H = cv.height = innerHeight * d }
  size(); addEventListener('resize', size)
  const P = []; let lx = null; let ly = null; let drawn = false
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return
    if (lx !== null) {
      const n = Math.min(3, Math.hypot(e.clientX - lx, e.clientY - ly) / 14 | 0)
      for (let i = 0; i < n; i++) {
        P.push({ x: (e.clientX + (Math.random() - 0.5) * 10) * d, y: (e.clientY + (Math.random() - 0.5) * 10) * d, vx: (Math.random() - 0.5) * 0.6 * d, vy: (Math.random() * 0.5 + 0.2) * d, r: (Math.random() * 1.5 + 0.6) * d, life: 1, star: Math.random() < 0.28 })
      }
      if (P.length > 160) P.splice(0, P.length - 160)
    }
    lx = e.clientX; ly = e.clientY
  })
  gsap.ticker.add(() => {
    if (!P.length) { if (drawn) { cx.clearRect(0, 0, W, H); drawn = false } return }
    cx.clearRect(0, 0, W, H); drawn = true
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.life -= 0.022
      if (p.life <= 0) { P.splice(i, 1); continue }
      p.x += p.vx; p.y += p.vy; p.vx *= 0.98
      cx.globalAlpha = p.life * 0.9
      cx.fillStyle = p.star ? '#ffffff' : '#9ee3ff'
      if (p.star) {
        const r = p.r * 2.4 * p.life; const q = r * 0.22
        cx.beginPath()
        cx.moveTo(p.x, p.y - r); cx.lineTo(p.x + q, p.y - q); cx.lineTo(p.x + r, p.y); cx.lineTo(p.x + q, p.y + q)
        cx.lineTo(p.x, p.y + r); cx.lineTo(p.x - q, p.y + q); cx.lineTo(p.x - r, p.y); cx.lineTo(p.x - q, p.y - q)
        cx.closePath(); cx.fill()
      } else { cx.beginPath(); cx.arc(p.x, p.y, p.r * p.life, 0, 6.283); cx.fill() }
    }
    cx.globalAlpha = 1
  })
}

// Cards lean toward the pointer and track it with a light spot (--px/--py).
export function tilt (els, max = 7) {
  if (lite || still || !fine()) return
  els.forEach(el => {
    gsap.set(el, { transformPerspective: 900 })
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3' })
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3' })
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width; const y = (e.clientY - r.top) / r.height
      ry((x - 0.5) * max * 2); rx(-(y - 0.5) * max * 2)
      el.style.setProperty('--px', (x * 100).toFixed(1) + '%'); el.style.setProperty('--py', (y * 100).toFixed(1) + '%')
    })
    el.addEventListener('pointerleave', () => { rx(0); ry(0) })
  })
}
