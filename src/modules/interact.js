import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { still, lite } from '../env.js'

gsap.registerPlugin(ScrollTrigger)

// Interaction layer that works the same with a mouse or a finger:
// mobile dock, back-to-top ring, tap ripples, touch spotlights,
// press feedback, swipeable profile tabs and device-tilt parallax.

const coarse = () => matchMedia('(pointer:coarse)').matches
const buzz = (ms = 8) => { try { navigator.vibrate && coarse() && navigator.vibrate(ms) } catch (e) {} }

const ICONS = {
  home: '<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1Z"/>',
  works: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  path: '<path d="M5 19c3-1 3-6 7-7s4-6 7-7"/><circle cx="5" cy="19" r="1.6"/><circle cx="19" cy="5" r="1.6"/>',
  star: '<path d="m12 3 2.3 5.6 6 .5-4.6 3.9 1.4 5.9L12 15.8 6.9 18.9l1.4-5.9L3.7 9.1l6-.5Z"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7 7.5 6 7.5-6"/>',
  up: '<path d="M12 19V6M6 11l6-6 6 6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/>'
}
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`

/* ---------- bottom dock (phones and tablets) ---------- */
// items: [label, icon, href or action]
export function initDock (items, lenis, start = 0) {
  const dock = document.createElement('nav')
  dock.className = 'dock'; dock.setAttribute('aria-label', 'Navigasi cepat')
  dock.innerHTML = '<span class="dock-ind" aria-hidden="true"></span>' + items.map(([label, icon, to], i) =>
    `<a class="dock-i" href="${typeof to === 'string' ? to : '#'}" data-i="${i}">${svg(icon)}<span>${label}</span></a>`).join('')
  document.body.appendChild(dock)
  const links = [...dock.querySelectorAll('.dock-i')]
  const ind = dock.querySelector('.dock-ind')
  let cur = -1
  const set = i => {
    if (i === cur) return
    cur = i
    links.forEach((l, j) => { l.classList.toggle('on', j === i); if (j === i) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current') })
    const a = links[i]; if (!a) { gsap.to(ind, { opacity: 0, duration: 0.2 }); return }
    gsap.to(ind, { x: a.offsetLeft, width: a.offsetWidth, opacity: 1, duration: still ? 0 : 0.55, ease: 'expo.out' })
  }
  dock.addEventListener('click', e => {
    const a = e.target.closest('.dock-i'); if (!a) return
    const to = items[+a.dataset.i][2]
    buzz()
    if (typeof to === 'function') { e.preventDefault(); to(); return }
    if (!to.startsWith('#')) return
    e.preventDefault()
    const el = to === '#top' ? null : document.querySelector(to)
    if (lenis) lenis.scrollTo(el || 0, { offset: el ? -60 : 0, duration: 1.3 })
    else if (el) el.scrollIntoView({ behavior: still ? 'auto' : 'smooth' })
    else scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' })
  })
  // highlight the section in view
  items.forEach(([, , to], i) => {
    if (typeof to !== 'string' || !to.startsWith('#')) return
    const sec = to === '#top' ? document.querySelector('.hero, .page-head') : document.querySelector(to)
    if (!sec) return
    ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', onToggle: s => { if (s.isActive) set(i) } })
  })
  requestAnimationFrame(() => set(start))
  addEventListener('resize', () => { const a = links[cur]; if (a) gsap.set(ind, { x: a.offsetLeft, width: a.offsetWidth }) })
  // the dock tucks away while reading down and comes back on the way up or at the end
  if (!still) ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => dock.classList.toggle('tuck', s.direction === 1 && s.scroll() > innerHeight * 0.8 && s.progress < 0.97) })
  return dock
}

/* ---------- back to top with a progress ring (desktop) ---------- */
export function initTopRing (lenis) {
  const b = document.createElement('button')
  b.className = 'top-ring'; b.setAttribute('aria-label', 'Kembali ke atas')
  b.innerHTML = `<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" class="tr-bg"/><circle cx="22" cy="22" r="19" class="tr-fg" pathLength="1"/></svg>${svg('up')}`
  document.body.appendChild(b)
  const fg = b.querySelector('.tr-fg')
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => { fg.style.strokeDashoffset = 1 - s.progress; b.classList.toggle('show', s.scroll() > innerHeight * 0.9) } })
  b.addEventListener('click', () => { lenis ? lenis.scrollTo(0, { duration: 1.6 }) : scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }) })
}

/* ---------- ripple on tap / click ---------- */
export function initRipple (sel = '.btn, .node, .side button, .chip, .dock-i, .lite-t, .totop, .b-flip, .arrows button') {
  if (still) return
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest(sel); if (!el || e.button > 0) return
    const r = el.getBoundingClientRect()
    const s = Math.max(r.width, r.height) * 2.2
    const dot = document.createElement('span'); dot.className = 'ripple'
    dot.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative'
    el.classList.add('has-ripple'); el.appendChild(dot)
    dot.addEventListener('animationend', () => dot.remove())
  }, { passive: true })
}

/* ---------- spotlight that follows a mouse or a finger ---------- */
export function initSpot (sel) {
  document.querySelectorAll(sel).forEach(el => {
    el.classList.add('spot')
    const move = e => { const r = el.getBoundingClientRect(); el.style.setProperty('--sx', (e.clientX - r.left) + 'px'); el.style.setProperty('--sy', (e.clientY - r.top) + 'px') }
    el.addEventListener('pointermove', move, { passive: true })
    el.addEventListener('pointerdown', e => { move(e); el.classList.add('lit') }, { passive: true })
    const off = () => el.classList.remove('lit')
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off)
  })
}

/* ---------- press feedback for touch (cards sink a little) ---------- */
export function initPress (sel) {
  if (still) return
  document.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return
    const el = e.target.closest(sel); if (!el) return
    el.classList.add('pressed')
    const up = () => { el.classList.remove('pressed'); removeEventListener('pointerup', up); removeEventListener('pointercancel', up) }
    addEventListener('pointerup', up); addEventListener('pointercancel', up)
  }, { passive: true })
}

/* ---------- swipe left/right on an element ---------- */
export function onSwipe (el, cb, min = 45) {
  let s = null
  el.addEventListener('touchstart', e => { const t = e.touches[0]; s = { x: t.clientX, y: t.clientY, t: Date.now() } }, { passive: true })
  el.addEventListener('touchend', e => {
    if (!s) return
    const t = e.changedTouches[0]; const dx = t.clientX - s.x; const dy = t.clientY - s.y
    if (Math.abs(dx) > min && Math.abs(dx) > Math.abs(dy) * 1.4 && Date.now() - s.t < 700) cb(dx < 0 ? 1 : -1)
    s = null
  }, { passive: true })
}

/* ---------- tilt the phone to move the 3D hero (Android; iOS needs a prompt so it is skipped) ---------- */
export function initGyro (hero) {
  if (still || !coarse() || !('DeviceOrientationEvent' in window) || typeof DeviceOrientationEvent.requestPermission === 'function') return
  let base = null
  addEventListener('deviceorientation', e => {
    if (e.gamma == null || !hero.current) return
    if (base === null) base = e.beta
    const x = Math.max(-1, Math.min(1, e.gamma / 35))
    const y = Math.max(-1, Math.min(1, (e.beta - base) / 35))
    hero.current.tilt(x * 0.5, y * 0.5)
  }, { passive: true })
}

export { buzz }
