import { gsap } from 'gsap'
import { WORKS } from '../cv.js'
import { scene } from '../scene.js'
import { splitWords, esc, val } from './ui.js'

const $ = id => document.getElementById(id)

// 3D coverflow carousel on a curved track; drag, wheel, keys, nodes.
export function initCarousel () {
  const stage = $('stage'); const N = WORKS.length
  stage.innerHTML = WORKS.map((w, i) => `<figure class="card${w.img ? ' has-img' : ''}">${scene({ c: w.c, k: w.kind, img: w.img, imgFit: w.imgFit }, i)}<figcaption><small>${esc(w.cat)}</small>${esc(w.name)}</figcaption></figure>`).join('')
  const cards = [...stage.children]
  const st = { pos: 1, spread: 0 }
  let target = 1; let drag = null; let shown = -1

  $('track').innerHTML = `<svg viewBox="0 0 1000 120" preserveAspectRatio="none"><path d="M0 30Q500 130 1000 30" fill="none" stroke="rgba(158,227,255,.25)" stroke-width="2"/><path class="glow" id="glow" d="M0 30Q500 130 1000 30" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>` +
    WORKS.map((w, i) => { const t = (i + 0.5) / N; const y = 30 + 200 * t * (1 - t); return `<button class="node" data-i="${i}" style="left:${t * 100}%;top:${y / 1.2}%" aria-label="${esc(w.name)}">${String(i + 1).padStart(2, '0')}</button>` }).join('')
  const nodes = [...$('track').querySelectorAll('.node')]
  const clamp = v => Math.max(0, Math.min(N - 1, v))
  const go = v => { target = clamp(v); gsap.to(st, { pos: target, duration: 0.9, ease: 'expo.out', overwrite: 'auto' }) }

  $('track').addEventListener('click', e => { const b = e.target.closest('.node'); if (b) go(+b.dataset.i) })
  $('prev').onclick = () => { idle = 0; go(Math.round(target) - 1) }
  $('next').onclick = () => { idle = 0; go(Math.round(target) + 1) }
  stage.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { go(Math.round(target) - 1); e.preventDefault() } if (e.key === 'ArrowRight') { go(Math.round(target) + 1); e.preventDefault() } })
  // drag with a flick: a quick swipe carries on to the next card; a tap on a side card brings it forward
  stage.addEventListener('pointerdown', e => { idle = 0; drag = { x: e.clientX, p: st.pos, t: performance.now(), lx: e.clientX, lt: performance.now(), v: 0, moved: 0 }; stage.setPointerCapture(e.pointerId); gsap.killTweensOf(st, 'pos') })
  stage.addEventListener('pointermove', e => {
    if (!drag) return
    const now = performance.now(); drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.lt); drag.lx = e.clientX; drag.lt = now
    drag.moved = Math.max(drag.moved, Math.abs(e.clientX - drag.x))
    st.pos = Math.max(-0.4, Math.min(N - 0.6, drag.p - (e.clientX - drag.x) / (stage.clientWidth * 0.28))); target = st.pos
  })
  const release = e => {
    if (!drag) return
    const d = drag; drag = null
    if (d.moved < 6 && e && e.type === 'pointerup') {
      const c = document.elementsFromPoint(e.clientX, e.clientY).find(el => el.classList && el.classList.contains('card'))
      const i = cards.indexOf(c)
      if (i > -1) { go(i); return }
    }
    const flick = Math.abs(d.v) > 0.45 ? -Math.sign(d.v) * 0.6 : 0
    go(Math.round(st.pos + flick))
  }
  stage.addEventListener('pointerup', release)
  stage.addEventListener('pointercancel', release)
  stage.addEventListener('lostpointercapture', release)

  // gentle autoplay while the carousel is on screen and nobody is touching it
  let idle = 0; let onScreen = false
  new IntersectionObserver(([en]) => { onScreen = en.isIntersecting }, { threshold: 0.5 }).observe(stage)
  ;['pointerenter', 'focusin', 'wheel'].forEach(ev => stage.addEventListener(ev, () => { idle = 0 }, { passive: true }))
  stage.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') stage.dataset.hover = '1' })
  stage.addEventListener('pointerleave', () => { delete stage.dataset.hover })
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => {
      if (!onScreen || drag || stage.dataset.hover || document.hidden || st.spread < 1) { idle = 0; return }
      if (++idle >= 5) { idle = 0; const n = Math.round(target) + 1; go(n > N - 1 ? 0 : n) }
    }, 1000)
  }
  stage.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
    e.preventDefault(); gsap.killTweensOf(st, 'pos'); st.pos = clamp(st.pos + e.deltaX / 300); target = st.pos
    clearTimeout(stage._t); stage._t = setTimeout(() => go(Math.round(st.pos)), 140)
  }, { passive: false })

  function sel (i) {
    if (i === shown) return
    shown = i; const w = WORKS[i]
    // the section takes on the colour of the active work
    stage.closest('section').style.setProperty('--amb', w.c[1])
    $('selN').textContent = `${String(i + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')} · ${w.cat} ${w.year}`
    $('selT').textContent = w.name
    $('selE').textContent = w.event
    const words = splitWords($('selT'))
    gsap.from(words, { yPercent: 110, duration: 0.6, stagger: 0.06, ease: 'power3.out' })
    $('selD').textContent = w.d
    $('selF').innerHTML = w.tools.map(f => `<span>${esc(f)}</span>`).join('')
    $('selR').innerHTML = 'Hasil ' + val(w.result, 'isi hasil') + ` <a class="inline sel-more" href="karya.html#${encodeURIComponent(w.id)}">Detail lengkap ↗</a>`
    gsap.from('#selF span, #selD, #selE, #selR', { y: 14, opacity: 0, stagger: 0.05, duration: 0.45, ease: 'power2.out' })
    nodes.forEach((n, j) => n.classList.toggle('on', j === i))
    gsap.fromTo(cards[i], { '--sh': '-120%' }, { '--sh': '120%', duration: 0.9, ease: 'power2.inOut' })
  }

  const arts = cards.map(c => c.querySelector('svg, .cover-img'))
  let lastFront = -1
  function layout (time = 0) {
    const sp = stage.clientWidth < 600 ? 0.55 : 0.62; const cw = cards[0].offsetWidth; const k = st.spread
    const front = clamp(Math.round(st.pos))
    cards.forEach((c, i) => {
      const d = i - st.pos; const a = Math.abs(d)
      // while stacked (k < 1) the cards sit on top of each other with a small fan
      const fan = (1 - k) * (i - (N - 1) / 2) * 3
      const lift = i === front && k === 1 ? Math.sin(time * 1.6) * 6 : 0
      c.style.transform = `translate(-50%,-50%) translateX(${d * cw * sp * (1 + a * 0.05) * k}px) translateY(${lift - (1 - k) * 30}px) translateZ(${-a * 140 * k}px) rotateY(${-d * 22 * k}deg) rotate(${fan}deg)`
      c.style.zIndex = 100 - Math.round(a * 10)
      c.style.opacity = a > 3.2 ? 0 : 1 - a * 0.12 * k
      c.style.filter = `brightness(${1 - a * 0.15 * k})`
      // the picture inside slides against the card for depth
      arts[i].style.transform = `scale(1.25) translateX(${(Math.max(-1, Math.min(1, d)) * -9).toFixed(2)}%)`
    })
    if (front !== lastFront) { cards.forEach((c, i) => c.classList.toggle('front', i === front)); lastFront = front }
    $('glow').style.strokeDashoffset = 1 - (st.pos + 0.5) / N
    sel(front)
  }
  gsap.ticker.add(layout)
  return st
}
