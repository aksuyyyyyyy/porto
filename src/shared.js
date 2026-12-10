import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { still, lite, setLite } from './env.js'

gsap.registerPlugin(ScrollTrigger)

// Things every page has: smooth scroll, progress bar, cursor ring,
// magnetic buttons, active nav link, lite-mode toggle.
export function initShell () {
  let lenis = null
  if (!still && !lite) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(t => lenis.raf(t * 1000))
    gsap.ticker.lagSmoothing(0)
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-scroll]'); if (!a) return
    const href = a.getAttribute('href'); if (!href.startsWith('#')) return
    const el = document.querySelector(href); if (!el) return
    e.preventDefault()
    lenis ? lenis.scrollTo(el, { offset: -70, duration: 1.4 }) : el.scrollIntoView({ behavior: still ? 'auto' : 'smooth' })
  })

  const bar = document.getElementById('progress')
  if (bar) gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } })

  const page = document.body.dataset.page
  document.querySelectorAll('.links a').forEach(a => { if (a.dataset.page === page) a.setAttribute('aria-current', 'page') })

  // footer toggle
  const t = document.getElementById('liteToggle')
  if (t) {
    t.setAttribute('aria-checked', lite)
    t.querySelector('span').textContent = lite ? 'Mode ringan nyala' : 'Mode ringan mati'
    t.addEventListener('click', () => setLite(!lite))
  }

  if (!lite) initCursor()
  const arriving = initTransitions()
  return { lenis, arriving }
}

export function initCursor () {
  if (!matchMedia('(pointer:fine)').matches) return
  const ring = document.getElementById('ring'); if (!ring) return
  document.documentElement.classList.add('custom-cursor')
  const x = gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power3' })
  const y = gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power3' })
  const dot = document.createElement('div'); dot.className = 'cdot'; dot.setAttribute('aria-hidden', 'true'); document.body.appendChild(dot)
  const dx = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power2' })
  const dy = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power2' })
  const glow = document.getElementById('cglow')
  const gx = glow && gsap.quickTo(glow, 'x', { duration: 1.2, ease: 'power3' })
  const gy = glow && gsap.quickTo(glow, 'y', { duration: 1.2, ease: 'power3' })
  addEventListener('pointermove', e => {
    x(e.clientX); y(e.clientY); ring.style.opacity = 1
    dx(e.clientX); dy(e.clientY); dot.style.opacity = 1
    if (glow) { gx(e.clientX); gy(e.clientY); glow.style.opacity = 1 }
  })
  // labelled ring over things you can drag or open
  const labels = [['.badge3d', 'Seret'], ['.stage', 'Geser'], ['.sc', 'Buka'], ['.sky .mj', 'Lihat']]
  document.addEventListener('pointerover', e => {
    const t = e.target
    const hit = !t.closest('a,button') && labels.find(([sel]) => t.closest(sel))
    ring.classList.toggle('lbl', !!hit)
    ring.dataset.label = hit ? hit[1] : ''
    ring.classList.toggle('big', !hit && !!t.closest('a,button,input,select'))
    dot.classList.toggle('hide', !!hit || !!t.closest('a,button,input,select'))
  })
  addEventListener('pointerdown', () => gsap.to(ring, { scale: 0.8, duration: 0.15 }))
  addEventListener('pointerup', () => gsap.to(ring, { scale: 1, duration: 0.4, ease: 'elastic.out(1,0.4)' }))
  bindMagnets(document)
}

// Curtain between pages. Covers the screen, then navigates; the next page lifts it.
export function initTransitions () {
  if (still) return
  const pt = document.createElement('div'); pt.className = 'pt'; pt.setAttribute('aria-hidden', 'true')
  pt.innerHTML = '<i></i><i></i><i></i><i></i><i></i>'
  document.body.appendChild(pt)
  const bars = pt.children
  let arriving = false
  try { arriving = sessionStorage.getItem('fl_pt') === '1'; sessionStorage.removeItem('fl_pt') } catch (e) {}
  if (arriving) {
    gsap.set(bars, { scaleY: 1 })
    gsap.to(bars, { scaleY: 0, transformOrigin: '50% 0%', duration: 0.7, stagger: 0.06, ease: 'power4.inOut', delay: 0.05 })
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || a.target) return
    const url = new URL(a.href, location.href)
    if (url.origin !== location.origin || url.pathname === location.pathname) return
    e.preventDefault()
    try { sessionStorage.setItem('fl_pt', '1') } catch (err) {}
    gsap.fromTo(bars, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.55, stagger: 0.05, ease: 'power4.inOut', onComplete: () => { location.href = a.href } })
  })
  return arriving
}

// Big letters that rise toward the pointer.
export function initWave (el) {
  if (!el || lite || still || !matchMedia('(pointer:fine)').matches) return
  const spans = [...el.querySelectorAll('span')]
  const ys = spans.map(sp => gsap.quickTo(sp, 'y', { duration: 0.6, ease: 'power3' }))
  const ss = spans.map(sp => gsap.quickTo(sp, 'scaleY', { duration: 0.6, ease: 'power3' }))
  el.addEventListener('pointermove', e => {
    spans.forEach((sp, i) => {
      const r = sp.getBoundingClientRect(); const d = Math.abs(e.clientX - (r.left + r.width / 2)) / r.width
      const k = Math.max(0, 1 - d / 1.6)
      ys[i](-k * 40); ss[i](1 + k * 0.12)
    })
  })
  el.addEventListener('pointerleave', () => spans.forEach((sp, i) => { ys[i](0); ss[i](1) }))
}

export function bindMagnets (root) {
  if (lite || !matchMedia('(pointer:fine)').matches) return
  root.querySelectorAll('.magnet').forEach(m => {
    if (m._mag) return; m._mag = true
    const mx = gsap.quickTo(m, 'x', { duration: 0.4, ease: 'power3' })
    const my = gsap.quickTo(m, 'y', { duration: 0.4, ease: 'power3' })
    m.addEventListener('pointermove', e => { const r = m.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.3); my((e.clientY - r.top - r.height / 2) * 0.4) })
    m.addEventListener('pointerleave', () => { mx(0); my(0) })
  })
}

// Light 2D snow for the inner pages (no WebGL).
export function initSnow (canvas) {
  const cx = canvas.getContext('2d'); let W, H, flakes
  const n = lite ? 40 : 110
  function size () {
    const d = Math.min(devicePixelRatio, lite ? 1 : 1.5)
    W = canvas.width = innerWidth * d; H = canvas.height = innerHeight * d
    flakes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.8 + 0.5) * d, s: (Math.random() * 0.5 + 0.25) * d, w: Math.random() * 6.28 }))
  }
  new ResizeObserver(size).observe(document.documentElement); size()
  function draw () {
    cx.clearRect(0, 0, W, H); cx.fillStyle = 'rgba(227,244,255,.7)'
    for (const f of flakes) { f.y += f.s; f.w += 0.01; f.x += Math.sin(f.w) * 0.3; if (f.y > H) { f.y = -4; f.x = Math.random() * W } cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.28); cx.fill() }
  }
  if (still) { draw(); return }
  gsap.ticker.add(draw)
}

export function toast (m) {
  const t = document.getElementById('toast'); if (!t) return
  t.textContent = m
  gsap.killTweensOf(t)
  gsap.timeline().set(t, { xPercent: -50, yPercent: 160, autoAlpha: 1 }).to(t, { yPercent: 0, duration: still ? 0 : 0.35, ease: 'back.out(2)' }).to(t, { yPercent: 160, autoAlpha: 0, duration: still ? 0 : 0.3, delay: 1.8 })
}

export { gsap, ScrollTrigger, still, lite }
