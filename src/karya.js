import './style.css'
import './pages.css'
import './enhance.css'
import { initAtmos, initTrail, initEyebrows } from './modules/fx.js'
import { Flip } from 'gsap/Flip'
import { gsap, still, lite, initShell, initSnow, bindMagnets, initWave } from './shared.js'
import { splitWords, esc, val } from './modules/ui.js'
import './mobile.css'
import { WORKS } from './cv.js'
import { scene } from './scene.js'
import { initDock, initRipple, initPress, onSwipe, buzz } from './modules/interact.js'

gsap.registerPlugin(Flip)
const $ = id => document.getElementById(id)
const { lenis } = initShell()
initSnow($('snow'))
initAtmos()
initTrail()

const CATS = [...new Set(WORKS.map(w => w.cat))]
const CCOL = { 'AI & Web': '#9ee3ff', Web: '#ffd27a', Lomba: '#ffb38a', Organisasi: '#7ef0b8' }
const art = (w, id) => scene({ c: w.c, k: w.kind, img: w.img, imgFit: w.imgFit }, id)
const badge = w => `<span class="bdg" style="background:${CCOL[w.cat]}22;color:${CCOL[w.cat]}">${esc(w.cat)}</span><span class="bdg" style="background:rgba(10,15,22,.6);color:#e3f4ff">${w.year}</span>`

const st = { q: '', cat: '', sort: 'def' }

$('chips').innerHTML = `<button class="chip" aria-pressed="true" data-c="">Semua</button>` +
  CATS.map(c => `<button class="chip" aria-pressed="false" data-c="${esc(c)}"><i style="background:${CCOL[c]}"></i>${esc(c)} <small>${WORKS.filter(w => w.cat === c).length}</small></button>`).join('')

$('kEyebrow').textContent = `Arsip · ${WORKS.length} karya · ${CATS.length} kategori`
initEyebrows()
$('grid').innerHTML = WORKS.map((w, i) => `<article class="sc edge" style="--ec:${CCOL[w.cat]}" tabindex="0" data-id="${w.id}" aria-label="${esc(w.name)}">
  <div class="art">${art(w, 'k' + i)}</div><div class="top badges">${badge(w)}</div><div class="glare"></div>
  <div class="bd"><div class="wn"><i style="background:${CCOL[w.cat]}"></i>${esc(w.event)}</div><h3>${esc(w.name)}</h3>
  <ul>${w.tools.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
  <div class="ft"><span>Hasil ${val(w.result, 'isi')}</span><span>Detail ↗</span></div></div></article>`).join('')
$('chips').insertAdjacentHTML('afterbegin', '<span class="chip-ind" aria-hidden="true"></span>')
function moveInd (instant) {
  const on = $('chips').querySelector('.chip[aria-pressed=true]'); if (!on) return
  gsap.to('.chip-ind', { x: on.offsetLeft, width: on.offsetWidth, duration: instant || still ? 0 : 0.55, ease: 'expo.out' })
}
const cards = new Map([...$('grid').children].map(el => [el.dataset.id, el]))

function matches (w) {
  if (st.cat && w.cat !== st.cat) return false
  if (!st.q) return true
  const hay = [w.name, w.cat, w.event, w.d, ...w.tools].join(' ').toLowerCase()
  return st.q.split(/\s+/).every(t => hay.includes(t))
}
const order = WORKS.map(w => w.id)
const sorters = { def: (a, b) => order.indexOf(a.id) - order.indexOf(b.id), az: (a, b) => a.name.localeCompare(b.name, 'id'), cat: (a, b) => a.cat.localeCompare(b.cat, 'id') || a.name.localeCompare(b.name, 'id') }

function apply (animate = true) {
  const state = Flip.getState('.sc')
  let n = 0
  for (const w of [...WORKS].sort(sorters[st.sort])) {
    const el = cards.get(w.id); const on = matches(w)
    el.style.display = on ? '' : 'none'; if (on) n++
    $('grid').appendChild(el)
  }
  $('count').textContent = `${n} dari ${WORKS.length} karya` + (st.cat ? ` · ${st.cat}` : '')
  $('empty').hidden = n > 0
  if (!animate || still) return
  Flip.from(state, {
    duration: lite ? 0.35 : 0.6, ease: 'power3.inOut', absolute: true, stagger: lite ? 0 : 0.015, nested: true,
    onEnter: els => gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'power2.out' }),
    onLeave: els => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.3 })
  })
}

let qt
$('q').addEventListener('input', e => { clearTimeout(qt); qt = setTimeout(() => { st.q = e.target.value.trim().toLowerCase(); apply() }, 160) })
addEventListener('keydown', e => { if (e.key === '/' && document.activeElement !== $('q') && $('modal').hidden) { e.preventDefault(); $('q').focus() } })
$('chips').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return
  st.cat = b.dataset.c
  $('chips').querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === b)); moveInd(); apply()
})
$('sort').addEventListener('change', e => { st.sort = e.target.value; apply() })
$('clear').addEventListener('click', () => {
  Object.assign(st, { q: '', cat: '' }); $('q').value = ''
  $('chips').querySelectorAll('.chip').forEach((c, i) => c.setAttribute('aria-pressed', i === 0)); moveInd(); apply()
})

if (!lite && matchMedia('(pointer:fine)').matches) {
  $('grid').addEventListener('pointermove', e => {
    const el = e.target.closest('.sc'); if (!el) return
    const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width; const y = (e.clientY - r.top) / r.height
    gsap.to(el, { rotateY: (x - 0.5) * 10, rotateX: -(y - 0.5) * 10, transformPerspective: 900, duration: 0.4, ease: 'power2.out' })
    el.style.setProperty('--gx', x * 100 + '%'); el.style.setProperty('--gy', y * 100 + '%')
  })
  $('grid').addEventListener('pointerout', e => { const el = e.target.closest('.sc'); if (el && !el.contains(e.relatedTarget)) gsap.to(el, { rotateY: 0, rotateX: 0, duration: 0.5 }) })
}

let lastFocus = null; let fromCard = null; let curId = null
// works in the order they are shown right now (after search, filter and sort)
const shownIds = () => [...$('grid').querySelectorAll('.sc')].filter(el => el.style.display !== 'none').map(el => el.dataset.id)
function openModal (id, cardEl) {
  const w = WORKS.find(x => x.id === id); if (!w) return
  fromCard = cardEl || null; curId = id
  try { history.replaceState(null, '', '#' + id) } catch (e) {}
  $('mArt').innerHTML = art(w, 'm' + id)
  $('mWorld').textContent = `${w.cat} · ${w.year}`
  $('mTitle').textContent = w.name
  $('mBadges').innerHTML = badge(w)
  $('mDesc').textContent = w.d
  $('mEvent').textContent = w.event
  $('mFeat').innerHTML = w.tools.map(t => `<li>${esc(t)}</li>`).join('')
  $('mRes').innerHTML = val(w.result, 'isi hasil di cv.js')
  const ids = shownIds(); const k = ids.indexOf(id)
  $('mPos').textContent = k > -1 ? `${k + 1} / ${ids.length}` : ''
  lastFocus = document.activeElement
  $('modal').hidden = false; document.body.style.overflow = 'hidden'; document.documentElement.classList.add('modal-open'); lenis && lenis.stop()
  const sheet = $('modal').querySelector('.sheet')
  if (!still) {
    gsap.fromTo('.scrim', { opacity: 0 }, { opacity: 1, duration: 0.4 })
    const from = morphFrom(sheet, fromCard)
    gsap.fromTo(sheet, from, { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1, borderRadius: matchMedia('(max-width: 640px)').matches ? '22px 22px 0px 0px' : 22, duration: 0.75, ease: 'expo.out', transformOrigin: '50% 50%' })
    gsap.fromTo('.m-art svg, .m-art .cover-img', { scale: 1.3 }, { scale: 1, duration: 1.1, ease: 'expo.out' })
    gsap.from('.m-body > *', { y: 22, opacity: 0, stagger: 0.05, duration: 0.5, delay: 0.25, ease: 'power3.out' })
  }
  sheet.focus()
}
// transform that makes the sheet sit exactly over a card (for the morph)
function morphFrom (sheet, card) {
  if (!card) return { y: 60, scaleX: 0.94, scaleY: 0.94, opacity: 0 }
  gsap.set(sheet, { clearProps: 'transform' })
  const sr = sheet.getBoundingClientRect(); const cr = card.getBoundingClientRect()
  return { x: cr.left + cr.width / 2 - (sr.left + sr.width / 2), y: cr.top + cr.height / 2 - (sr.top + sr.height / 2), scaleX: cr.width / sr.width, scaleY: cr.height / sr.height, opacity: 0.4, borderRadius: 18 }
}
// step to the previous or next work without closing the sheet
function stepModal (dir) {
  const ids = shownIds(); if (ids.length < 2) return
  const k = ids.indexOf(curId); const next = ids[(k + dir + ids.length) % ids.length]
  const w = WORKS.find(x => x.id === next); curId = next; buzz()
  try { history.replaceState(null, '', '#' + next) } catch (e) {}
  const body = $('modal').querySelector('.sheet')
  const swap = () => {
    $('mArt').innerHTML = art(w, 'm' + next + Date.now())
    $('mWorld').textContent = `${w.cat} · ${w.year}`; $('mTitle').textContent = w.name; $('mBadges').innerHTML = badge(w)
    $('mDesc').textContent = w.d; $('mEvent').textContent = w.event
    $('mFeat').innerHTML = w.tools.map(t => `<li>${esc(t)}</li>`).join(''); $('mRes').innerHTML = val(w.result, 'isi hasil di cv.js')
    $('mPos').textContent = `${ids.indexOf(next) + 1} / ${ids.length}`
    body.scrollTop = 0
    fromCard = $('grid').querySelector(`.sc[data-id="${CSS.escape(next)}"]`)
  }
  if (still) return swap()
  gsap.timeline()
    .to('.m-art, .m-body', { x: -40 * dir, opacity: 0, duration: 0.2, ease: 'power2.in' })
    .add(swap)
    .fromTo('.m-art, .m-body', { x: 40 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: 'expo.out' })
}
function closeModal () {
  const done = () => { $('modal').hidden = true; document.body.style.overflow = ''; document.documentElement.classList.remove('modal-open'); lenis && lenis.start(); lastFocus && lastFocus.focus(); try { history.replaceState(null, '', location.pathname + location.search) } catch (e) {} }
  if (still) return done()
  gsap.to('.scrim', { opacity: 0, duration: 0.35 })
  const sheet = $('modal').querySelector('.sheet')
  const to = morphFrom(sheet, fromCard && fromCard.style.display !== 'none' ? fromCard : null)
  gsap.to(sheet, { ...to, duration: 0.45, ease: 'expo.in', onComplete: () => { gsap.set(sheet, { clearProps: 'all' }); done() } })
}
$('grid').addEventListener('click', e => { const el = e.target.closest('.sc'); if (el) openModal(el.dataset.id, el) })
$('grid').addEventListener('keydown', e => { const el = e.target.closest('.sc'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openModal(el.dataset.id, el) } })
$('modal').addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal() })
addEventListener('keydown', e => {
  if ($('modal').hidden) return
  if (e.key === 'Escape') closeModal()
  if (e.key === 'ArrowRight') stepModal(1)
  if (e.key === 'ArrowLeft') stepModal(-1)
})
$('mPrev').addEventListener('click', () => stepModal(-1))
$('mNext').addEventListener('click', () => stepModal(1))
// phones: swipe sideways for the next work, pull the sheet down to close it
const sheetEl = $('modal').querySelector('.sheet')
onSwipe(sheetEl, dir => stepModal(dir), 60)
;(() => {
  let y0 = null; let dy = 0
  sheetEl.addEventListener('touchstart', e => { y0 = sheetEl.scrollTop <= 0 ? e.touches[0].clientY : null; dy = 0 }, { passive: true })
  sheetEl.addEventListener('touchmove', e => {
    if (y0 === null) return
    dy = e.touches[0].clientY - y0
    if (dy > 0 && matchMedia('(max-width: 640px)').matches) gsap.set(sheetEl, { y: dy * 0.9 })
  }, { passive: true })
  sheetEl.addEventListener('touchend', () => {
    if (y0 === null) return
    y0 = null
    if (dy > 110 && matchMedia('(max-width: 640px)').matches) { fromCard = null; closeModal() } else if (dy > 0) gsap.to(sheetEl, { y: 0, duration: 0.4, ease: 'expo.out' })
  })
})()

apply(false)
requestAnimationFrame(() => moveInd(true))
// karya.html#id opens that work straight away (linked from the CV carousel)
if (location.hash.length > 1) {
  const id = decodeURIComponent(location.hash.slice(1))
  const el = $('grid').querySelector(`.sc[data-id="${CSS.escape(id)}"]`)
  if (el) setTimeout(() => openModal(id, el), still ? 0 : 900)
}

/* mobile: quick dock, ripples, press feedback */
initDock([
  ['Beranda', 'home', 'index.html'],
  ['Cari', 'search', () => { lenis ? lenis.scrollTo(0, { duration: 0.8 }) : scrollTo(0, 0); setTimeout(() => $('q').focus(), lenis ? 650 : 50) }],
  ['Karya', 'works', '#top'],
  ['Kontak', 'mail', 'index.html#kontak']
], lenis, 2)
initRipple()
initPress('.sc')
addEventListener('resize', () => moveInd(true))
const words = splitWords(document.querySelector('[data-split]'))
bindMagnets(document)
if (!still) {
  gsap.from(words, { yPercent: 110, duration: 1, stagger: 0.08, ease: 'expo.out', delay: 0.1 })
  gsap.from('.page-head .lead, .crumb', { y: 20, opacity: 0, duration: 0.7, stagger: 0.06, delay: 0.3 })
  gsap.from('.tools', { y: 30, opacity: 0, duration: 0.7, delay: 0.4, ease: 'power3.out' })
  gsap.fromTo('.chip', { y: 14, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.04, duration: 0.4, delay: 0.55, clearProps: 'transform,opacity' })
  gsap.fromTo('.sc', { y: 70, opacity: 0, clipPath: 'inset(30% 0 0 0 round 18px)' }, { y: 0, opacity: 1, clipPath: 'inset(0% 0 0 0 round 18px)', stagger: lite ? 0.03 : 0.08, duration: 1, delay: 0.5, ease: 'expo.out', clearProps: 'transform,opacity,clipPath' })
  gsap.fromTo('.sc .art svg, .sc .art .cover-img', { scale: 1.4 }, { scale: 1, stagger: lite ? 0.03 : 0.08, duration: 1.4, delay: 0.5, ease: 'expo.out' })
}
