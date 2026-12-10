import './style.css'
import './pages.css'
import './enhance.css'
import { initAtmos, initTrail, initEyebrows } from './modules/fx.js'
import { Flip } from 'gsap/Flip'
import { gsap, still, lite, initShell, initSnow, bindMagnets, initWave } from './shared.js'
import { splitWords, esc, val } from './modules/ui.js'
import { WORKS } from './cv.js'
import { scene } from './scene.js'

gsap.registerPlugin(Flip)
const $ = id => document.getElementById(id)
initShell()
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

let lastFocus = null; let fromCard = null
function openModal (id, cardEl) {
  fromCard = cardEl || null
  const w = WORKS.find(x => x.id === id)
  $('mArt').innerHTML = art(w, 'm' + id)
  $('mWorld').textContent = `${w.cat} · ${w.year}`
  $('mTitle').textContent = w.name
  $('mBadges').innerHTML = badge(w)
  $('mDesc').textContent = w.d
  $('mEvent').textContent = w.event
  $('mFeat').innerHTML = w.tools.map(t => `<li>${esc(t)}</li>`).join('')
  $('mRes').innerHTML = val(w.result, 'isi hasil di cv.js')
  lastFocus = document.activeElement
  $('modal').hidden = false; document.body.style.overflow = 'hidden'
  const sheet = $('modal').querySelector('.sheet')
  if (!still) {
    gsap.fromTo('.scrim', { opacity: 0 }, { opacity: 1, duration: 0.4 })
    const from = morphFrom(sheet, fromCard)
    gsap.fromTo(sheet, from, { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1, borderRadius: 22, duration: 0.75, ease: 'expo.out', transformOrigin: '50% 50%' })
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
function closeModal () {
  const done = () => { $('modal').hidden = true; document.body.style.overflow = ''; lastFocus && lastFocus.focus() }
  if (still) return done()
  gsap.to('.scrim', { opacity: 0, duration: 0.35 })
  const sheet = $('modal').querySelector('.sheet')
  const to = morphFrom(sheet, fromCard && fromCard.style.display !== 'none' ? fromCard : null)
  gsap.to(sheet, { ...to, duration: 0.45, ease: 'expo.in', onComplete: () => { gsap.set(sheet, { clearProps: 'all' }); done() } })
}
$('grid').addEventListener('click', e => { const el = e.target.closest('.sc'); if (el) openModal(el.dataset.id, el) })
$('grid').addEventListener('keydown', e => { const el = e.target.closest('.sc'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openModal(el.dataset.id, el) } })
$('modal').addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal() })
addEventListener('keydown', e => { if (!$('modal').hidden && e.key === 'Escape') closeModal() })

apply(false)
requestAnimationFrame(() => moveInd(true))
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
