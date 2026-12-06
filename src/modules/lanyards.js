import { gsap } from 'gsap'

// Pendulum physics for the hanging access passes.
export function initLanyards () {
  const lans = [...document.querySelectorAll('.lan')].map(el => ({ el, a: 0, v: 0, lx: null, drag: false }))
  for (const L of lans) {
    L.el.addEventListener('pointermove', e => {
      if (L.lx != null) {
        const dx = e.clientX - L.lx
        if (L.drag) {
          const r = L.el.getBoundingClientRect()
          const na = Math.max(-0.7, Math.min(0.7, (e.clientX - (r.left + r.width / 2)) / r.height))
          L.v = na - L.a; L.a = na
        } else L.v += dx * 0.0016
      }
      L.lx = e.clientX
    })
    L.el.addEventListener('pointerleave', () => { L.lx = null })
    L.el.addEventListener('pointerdown', e => { if (e.target.closest('a')) return; L.drag = true; L.el.setPointerCapture(e.pointerId) })
    L.el.addEventListener('pointerup', () => { L.drag = false })
    L.el.addEventListener('pointerenter', () => gsap.fromTo(L.el.querySelector('.pass'), { '--sh': '-130%' }, { '--sh': '130%', duration: 0.8, ease: 'power2.inOut' }))
  }
  gsap.ticker.add(() => {
    for (const L of lans) {
      if (!L.drag) { L.v += -L.a * 0.02; L.v *= 0.965; L.a += L.v }
      L.el.style.rotate = L.a + 'rad'
    }
  })
  // kick used when the passes drop into view
  return () => lans.forEach((L, i) => { L.v = (i ? -1 : 1) * 0.05 })
}
