import './style.css'
import './enhance.css'
import './mobile.css'
import './portrait.css'
import { gsap, ScrollTrigger, still, lite, initShell, initWave } from './shared.js'
import { initPreview, renderStatic, splitWords, splitChars } from './modules/ui.js'
import { initCarousel } from './modules/carousel.js'
import { initBadges } from './modules/badges.js'
import { PROFILE } from './cv.js'
import { initAtmos, initTrail, initClocks, initEyebrows, initNavSpy, initNavHide, tilt } from './modules/fx.js'
import { initSky } from './modules/sky.js'
import { initDock, initTopRing, initRipple, initSpot, initPress, onSwipe, initGyro } from './modules/interact.js'

const $ = id => document.getElementById(id)

/* always start at the top: the intro plays over the hero */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
scrollTo(0, 0)

/* build content */
renderStatic()
initPreview()
const car = initCarousel()
initBadges($('rack'))
const { lenis, arriving } = initShell()
initAtmos()
initTrail()
initClocks(PROFILE.timezone)
initSky($('skyWrap'))

/* 3D hero, loaded as its own chunk so the page shows first */
let hero = null
const heroRef = { current: null }
import('./modules/hero3d.js')
  .then(m => { hero = heroRef.current = m.initHero3D($('ice'), { still, lite }) })
  .catch(() => $('ice').remove())

/* hero photo: on wide screens it sits inside the profile window, above the tabs, so it
   never collides with the window or the crystals; on phones it stays beside the name */
const portrait = $('portrait')
const ptHome = document.querySelector('.hero-side')
const ptWide = matchMedia('(min-width: 901px)')
function placePortrait () {
  const app = $('win').querySelector('.app')
  if (ptWide.matches) app.insertBefore(portrait, app.firstChild); else ptHome.appendChild(portrait)
  document.documentElement.classList.toggle('pt-in', ptWide.matches)
}
placePortrait()
ptWide.addEventListener('change', () => { placePortrait(); ScrollTrigger.refresh() })

/* split headings: hero by letter, the rest by word */
const heroChars = splitChars(document.querySelector('.hero h1'))
heroChars.forEach((c, i) => c.style.setProperty('--i', i))
const heads = [...document.querySelectorAll('main [data-split]')].filter(el => !el.closest('.hero')).map(el => ({ el, words: splitWords(el) }))
$('iName').textContent = PROFILE.name
const introWords = splitWords($('iName'))

if (still) {
  $('intro').remove()
  car.spread = 1
  document.querySelectorAll('[data-count]').forEach(el => { el.textContent = el.dataset.count })
  document.querySelectorAll('.stat').forEach(el => { const max = Math.max(...[...document.querySelectorAll('[data-count]')].map(x => +x.dataset.count)); el.style.setProperty('--fill', (+el.querySelector('[data-count]').dataset.count / max).toFixed(2)) })
} else {
  run()
}
// created after the pinned reel so their positions include its scroll length
initEyebrows()
initNavSpy()
initNavHide()
/* interaction layer: dock on phones, top ring on desktop, ripples, spotlights, swipe */
initDock([
  ['Beranda', 'home', '#top'],
  ['Karya', 'works', '#karya'],
  ['Jejak', 'path', '#lomba'],
  ['Keahlian', 'star', '#keahlian'],
  ['Kontak', 'mail', '#kontak']
], lenis)
initTopRing(lenis)
initRipple()
initSpot('.stat, .box, .win, .crow')
initPress('.stat, .box .row, .card, .face, .crow')
initGyro(heroRef)
// swipe the profile window to change tab
onSwipe($('win'), dir => {
  const bs = [...$('side').querySelectorAll('button')]
  const i = bs.findIndex(b => b.getAttribute('aria-pressed') === 'true')
  const n = bs[(i + dir + bs.length) % bs.length]; n && n.click()
  const nb = $('side').querySelectorAll('button')[(i + dir + bs.length) % bs.length]
  nb && nb.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
})
$('toTop').addEventListener('click', () => { lenis ? lenis.scrollTo(0, { duration: 1.8 }) : scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }) })

/* click the hero sky: a shockwave, the crystals spin, the snow blows away */
$('hero').addEventListener('pointerdown', e => {
  if (still || e.target.closest('a,button,.win,.portrait')) return
  const r = $('hero').getBoundingClientRect()
  const s = document.createElement('i'); s.className = 'shock'; $('hero').appendChild(s)
  gsap.set(s, { x: e.clientX - r.left, y: e.clientY - r.top })
  gsap.fromTo(s, { scale: 0, opacity: 1 }, { scale: 16, opacity: 0, duration: 1.2, ease: 'expo.out', onComplete: () => s.remove() })
  hero && hero.impulse()
})

/* hero letters jump when the pointer brushes them */
function charsPlay () {
  if (lite || still || !matchMedia('(pointer:fine)').matches) return
  heroChars.forEach(ch => ch.addEventListener('pointerenter', () => {
    if (gsap.isTweening(ch)) return
    gsap.timeline()
      .to(ch, { yPercent: -18, rotation: gsap.utils.random(-12, 12), scaleY: 1.1, duration: 0.18, ease: 'power2.out' })
      .to(ch, { yPercent: 0, rotation: 0, scaleY: 1, duration: 0.9, ease: 'elastic.out(1,0.32)' })
  }))
}

function rolesLoop () {
  const el = $('roleTxt'); const roles = PROFILE.roles; let i = 0
  const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ&/'
  setInterval(() => {
    i = (i + 1) % roles.length; const to = roles[i]; const o = { p: 0 }
    gsap.to(o, {
      p: 1, duration: 0.9, ease: 'power2.out',
      onUpdate: () => { const k = Math.floor(o.p * to.length); el.textContent = to.slice(0, k) + [...to.slice(k)].map(c => c === ' ' ? ' ' : CH[Math.random() * CH.length | 0]).join('').slice(0, Math.max(0, to.length - k)) },
      onComplete: () => { el.textContent = to }
    })
  }, 2800)
}

function heroIn (tl, at) {
  tl.fromTo(heroChars, { yPercent: 120, rotateX: -90, opacity: 0, filter: lite ? 'none' : 'blur(8px)' },
    { yPercent: 0, rotateX: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, stagger: 0.028, ease: 'expo.out', transformOrigin: '50% 100%', clearProps: 'filter' }, at)
    .to('.hero-fade', { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: 'power3.out' }, at + 0.35)
    .from('#badge', { scale: 0.6, opacity: 0, duration: 0.8, ease: 'back.out(2)' }, at + 0.1)
    .from('#win', { rotateY: -35, rotateX: 12, z: -200, duration: 1.4, ease: 'expo.out' }, at + 0.3)
    // the photo lands last and settles onto the window, like a pass being clipped on
    .from('#portrait', { y: () => ptWide.matches ? 0 : -60, scale: () => ptWide.matches ? 0.9 : 1.15, opacity: 0, duration: 1.1, ease: 'expo.out' }, at + 0.7)
}

function run () {
  document.body.classList.add('locked'); lenis && lenis.stop()
  gsap.set('.hero-fade', { y: 30, opacity: 0 })
  gsap.set(heroChars, { opacity: 0 })
  const done = () => {
    $('intro').remove(); document.body.classList.remove('locked'); lenis && lenis.start()
    if (location.hash) { const t = document.querySelector(location.hash); if (t) lenis ? lenis.scrollTo(t, { offset: -70, immediate: true }) : t.scrollIntoView() }
    ScrollTrigger.refresh(); rolesLoop(); charsPlay()
  }
  const tl = gsap.timeline({ onComplete: done })
  if (arriving) {
    // coming back from another page: skip the long intro
    gsap.set('.i-mid, .i-foot', { opacity: 0 })
    tl.to('.i-top', { yPercent: -100, duration: 0.8, ease: 'expo.inOut' }, 0)
      .to('.i-bot', { yPercent: 100, duration: 0.8, ease: 'expo.inOut' }, 0)
    heroIn(tl, 0.3)
  } else {
    const cnt = { v: 0 }
    tl.from(introWords, { yPercent: 110, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out' }, 0)
      .to('#intro path', { strokeDashoffset: 0, duration: lite ? 0.7 : 1.2, ease: 'power2.inOut' }, 0)
      .to(cnt, { v: 100, duration: lite ? 0.9 : 1.4, ease: 'power2.inOut', onUpdate: () => { $('iNum').textContent = Math.round(cnt.v) } }, 0)
      .to('#iLine', { scaleX: 1, duration: lite ? 0.9 : 1.4, ease: 'power2.inOut' }, 0)
      .to('#intro svg', { rotate: 120, scale: 0, duration: 0.6, ease: 'back.in(2)' }, '>-0.1')
      .to(introWords, { yPercent: -110, opacity: 0, duration: 0.5, stagger: 0.05, ease: 'power3.in' }, '<')
      .to('.i-foot', { opacity: 0, duration: 0.3 }, '<')
      .to('.i-top', { yPercent: -100, duration: 1, ease: 'expo.inOut' }, '>-0.1')
      .to('.i-bot', { yPercent: 100, duration: 1, ease: 'expo.inOut' }, '<')
    heroIn(tl, tl.duration() - 0.6)
  }

  /* hero scrubs away; crystals spin with it */
  gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true, onUpdate: s => hero && hero.setScroll(s.progress) } })
    // explicit start values: a reload halfway down the page must not freeze the hero at opacity 0
    .fromTo('.hero-copy', { yPercent: 0, opacity: 1 }, { yPercent: -30, opacity: 0, ease: 'none', immediateRender: false }, 0)
    .fromTo('#win', { yPercent: 0, scale: 1, opacity: 1 }, { yPercent: -12, scale: 0.92, opacity: 0.2, ease: 'none', immediateRender: false }, 0)
    // inside the window on desktop it already fades with it; on phones it leaves with the name
    .fromTo('#portrait', { yPercent: 0, opacity: 1 }, { yPercent: () => ptWide.matches ? 0 : -40, opacity: () => ptWide.matches ? 1 : 0, ease: 'none', immediateRender: false }, 0)

  /* headings rise word by word */
  heads.forEach(({ el, words }) => {
    gsap.fromTo(words, { yPercent: 115, rotate: 5, opacity: 0, filter: lite ? 'none' : 'blur(6px)' },
      { yPercent: 0, rotate: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, stagger: 0.08, ease: 'expo.out', clearProps: 'filter', scrollTrigger: { trigger: el, start: 'top 86%' } })
  })

  /* generic reveals */
  ScrollTrigger.batch('.rv', { start: 'top 88%', onEnter: els => gsap.from(els, { y: 40, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out' }) })

  /* stats pop, count and fill their bar */
  gsap.from('.stat', { y: 60, rotateX: -30, opacity: 0, transformPerspective: 800, duration: 1, stagger: 0.09, ease: 'expo.out', scrollTrigger: { trigger: '#stats', start: 'top 85%' } })
  tilt([...document.querySelectorAll('.stat')], 6)
  document.querySelectorAll('[data-count]').forEach((el, i, all) => {
    const o = { v: 0 }; const card = el.closest('.stat'); const max = Math.max(...[...all].map(x => +x.dataset.count))
    gsap.to(o, { v: +el.dataset.count, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 85%', onEnter: () => card.style.setProperty('--fill', (+el.dataset.count / max).toFixed(2)) }, onUpdate: () => { el.textContent = Math.round(o.v) } })
  })

  /* marquee rows: base drift, boosted and flipped by scroll velocity */
  const rows = [...document.querySelectorAll('.mrow')].map(el => ({ el, x: 0, dir: +el.dataset.dir }))
  let boost = 0; let sdir = 1
  ScrollTrigger.create({ onUpdate: s => { boost = Math.min(Math.abs(s.getVelocity()) / 120, 18); sdir = s.direction } })
  gsap.ticker.add((t, dt) => {
    boost *= 0.92
    for (const r of rows) {
      const half = r.el.scrollWidth / 2
      r.x -= r.dir * sdir * (0.6 + boost) * dt * 0.06
      if (r.x < -half) r.x += half; if (r.x > 0) r.x -= half
      r.el.style.transform = `translate3d(${r.x}px,0,0) skewX(${lite ? 0 : -r.dir * sdir * boost * 0.6}deg)`
    }
  })

  /* carousel: cards start stacked, then fan out along the track */
  ScrollTrigger.create({ trigger: '#stage', start: 'top 80%', once: true, onEnter: () => gsap.to(car, { spread: 1, duration: 1.6, ease: 'expo.out' }) })
  gsap.from('.node', { scale: 0, stagger: 0.05, duration: 0.6, ease: 'back.out(2)', scrollTrigger: { trigger: '#track', start: 'top 90%' } })

  /* horizontal reel on wide screens */
  const mm = gsap.matchMedia()
  mm.add('(min-width: 801px) and (min-height: 560px)', () => {
    const track = $('hzTrack')
    const dist = () => track.scrollWidth - innerWidth
    // refreshPriority: measure the pin first so every trigger below it accounts for its length
    const tw = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#lomba', pin: true, scrub: 1, start: 'top top', end: () => '+=' + dist(), invalidateOnRefresh: true, refreshPriority: 1 } })
    // one continuous rail under all panels; its glowing tip stays at the same spot on screen
    const steps = [...track.querySelectorAll('.step')]
    const rail = document.createElement('div'); rail.className = 'hz-rail'; rail.setAttribute('aria-hidden', 'true')
    rail.innerHTML = '<i class="rail-fill"></i>' + steps.map(() => '<span class="rail-dot"></span>').join('')
    track.appendChild(rail)
    const fill = rail.querySelector('.rail-fill'); const dots = [...rail.querySelectorAll('.rail-dot')]
    let railX = 0; let railW = 1; let dotX = []
    const measure = () => {
      const pad = parseFloat(getComputedStyle(steps[0]).paddingLeft)
      dotX = steps.map(st => st.offsetLeft + pad)
      railX = dotX[0]; railW = track.scrollWidth - railX - pad
      rail.style.left = railX + 'px'; rail.style.width = railW + 'px'
      dots.forEach((d, i) => { d.style.left = dotX[i] - railX + 'px' })
    }
    measure()
    // follows the smoothed track position, so the tip never drifts
    const railUpdate = () => {
      const tip = innerWidth * 0.5 - gsap.getProperty(track, 'x')
      gsap.set(fill, { scaleX: Math.max(0, Math.min(1, (tip - railX) / railW)) })
      dots.forEach((d, i) => d.classList.toggle('on', tip >= dotX[i]))
    }
    gsap.to('#hzBar', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '#lomba', start: 'top top', end: () => '+=' + dist(), scrub: true, onRefresh: () => { measure(); railUpdate() } } })
    tw.eventCallback('onUpdate', railUpdate)
    gsap.fromTo('#hzBg', { xPercent: 0 }, { xPercent: -35, ease: 'none', scrollTrigger: { trigger: '#lomba', start: 'top top', end: () => '+=' + dist(), scrub: 1.5 } })
    document.querySelectorAll('.step').forEach(p => {
      // each panel grows into focus as it reaches the middle, then steps back
      gsap.timeline({ scrollTrigger: { trigger: p, containerAnimation: tw, start: 'left 100%', end: 'right 0%', scrub: true } })
        .fromTo(p, { opacity: 0.2, scale: 0.86, rotateY: -18, transformPerspective: 1200 }, { opacity: 1, scale: 1, rotateY: 0, ease: 'power2.out', duration: 1 })
        .to(p, { opacity: 0.25, scale: 0.9, rotateY: 14, ease: 'power2.in', duration: 1 }, '+=0.6')
      gsap.from(p.querySelector('.step-n'), { xPercent: 80, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: tw, start: 'left 100%', end: 'left 40%', scrub: true } })
      gsap.from(p.querySelector('.face'), { rotateX: 80, y: 70, opacity: 0, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: tw, start: 'left 90%', end: 'left 45%', scrub: true } })
      const win = p.querySelector('.res-line.win')
      if (win) gsap.from(win, { scale: 0.4, opacity: 0, ease: 'back.out(3)', duration: 0.8, scrollTrigger: { trigger: p, containerAnimation: tw, start: 'left 55%', toggleActions: 'play none none reverse' } })
    })
  })
  mm.add('(max-width: 800px), (max-height: 559px)', () => {
    gsap.utils.toArray('.step').forEach(p => gsap.from(p, { y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 85%' } }))
  })

  /* skills: rows wipe in, icons spin in */
  ;['#tech', '#write'].forEach((id, k) => {
    gsap.fromTo(`${id} .row`, { clipPath: k ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)', x: k ? 30 : -30 }, { clipPath: 'inset(0 0% 0 0%)', x: 0, duration: 1, stagger: 0.1, ease: 'expo.out', clearProps: 'clipPath', scrollTrigger: { trigger: id, start: 'top 85%' } })
    gsap.from(`${id} .row i`, { scale: 0, rotate: -120, duration: 0.8, stagger: 0.1, delay: 0.2, ease: 'back.out(2.5)', scrollTrigger: { trigger: id, start: 'top 85%' } })
  })
  document.querySelectorAll('.box .row').forEach(r => r.addEventListener('pointermove', e => { const b = r.getBoundingClientRect(); r.style.setProperty('--mx', e.clientX - b.left + 'px'); r.style.setProperty('--my', e.clientY - b.top + 'px') }))

  /* contact rows */
  gsap.from('#contactList .crow', { x: -40, opacity: 0, stagger: 0.08, duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: '#contactList', start: 'top 88%' } })

  /* giant footer wordmark: letters rise, then follow the pointer */
  gsap.from('#giant span', { yPercent: 110, rotate: 8, opacity: 0, stagger: 0.07, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 92%' } })
  initWave($('giant'))

  addEventListener('load', () => ScrollTrigger.refresh())
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh())
}
