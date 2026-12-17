import { gsap } from 'gsap'
import { PROFILE } from '../cv.js'
import { still, lite } from '../env.js'
import { esc, val } from './ui.js'
import { toast } from '../shared.js'

// Hanging ID badges with a real rope.
// Each strap is a chain of verlet points pinned above the rack; the card is a
// rigid stick (top clip + bottom point) hanging from the last rope point.
// Drag a card, throw it, double-click or press the flip button to see the back.

const W = 250          // card design size in px (scaled to fit the rack)
const H = 370
const N = 12           // rope segments
const G = 2400         // gravity px/s²
const STEP = 1 / 120   // fixed physics step

export function initBadges (rack) {
  const P = PROFILE; const C = P.contact
  const campus = P.campus.split(' (')[0]
  const ini = P.name.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase()
  const roles = P.roles.map(r => `<span>${esc(r)}</span>`).join('')

  const defs = [
    {
      strap: '#2f78b0', edge: '#1d5684', ink: 'rgba(227,244,255,.75)',
      label: `${campus} · ${P.short} · `.toUpperCase(),
      front: `<div class="b-face b-front pass p1">
          <div class="b-slot"></div>
          <div class="b-top"><small>${esc(campus)}</small><span class="chip">Mahasiswa</span></div>
          <div class="avatar">${P.avatar ? `<img src="${esc(P.avatar)}" alt="" width="144" height="144" draggable="false">` : esc(ini)}</div>
          <h3 class="pname">${esc(P.name)}</h3>
          <ul class="plist"><li>${val(P.program, 'isi prodi')}</li><li>Angkatan ${val(P.yearIn, 'isi tahun')}</li></ul>
          <a class="btn" href="#karya" data-scroll>Lihat karya</a>
          <div class="b-glare"></div><div class="b-holo"></div>
        </div>`,
      back: `<div class="b-face b-back pass p1">
          <div class="b-slot"></div>
          <small>Tentang ${esc(P.short)}</small>
          <p class="b-about">${val(P.about, 'isi tentang di cv.js')}</p>
          <div class="b-roles">${roles}</div>
          <div class="b-code" aria-hidden="true">${barcode(P.name)}</div>
          <div class="b-glare"></div>
        </div>`
    },
    {
      strap: '#1b2633', edge: '#0f161f', ink: 'rgba(158,227,255,.7)',
      label: `${P.short} · kontak · `.toUpperCase(),
      front: `<div class="b-face b-front pass p2">
          <div class="b-slot"></div>
          <div class="b-top"><small>Kartu kontak</small><span class="chip">Kontak</span></div>
          <h3 class="pname">Hubungi ${esc(P.short)}</h3>
          <ul class="plist">
            <li>${val(C.email, 'isi email')}</li>
            ${C.phone ? `<li>${esc(C.phone)}</li>` : ''}
            <li>${val(P.city, 'isi kota')}</li>
          </ul>
          <a class="btn pri" href="karya.html">Semua karya</a>
          <div class="b-glare"></div><div class="b-holo"></div>
        </div>`,
      back: `<div class="b-face b-back pass p2">
          <div class="b-slot"></div>
          <small>Sedang mencari</small>
          <p class="b-about">${val(P.lookingFor, 'isi peluang yang dicari')}</p>
          <div class="b-roles">${roles}</div>
          ${C.email ? '<button class="btn pri b-copy">Salin email</button>' : ''}
          <div class="b-glare"></div>
        </div>`
    }
  ]

  rack.innerHTML = `<svg class="straps" aria-hidden="true">${defs.map((d, i) => `
      <path id="rope${i}" class="rope-edge" stroke="${d.edge}"/>
      <path class="rope" stroke="${d.strap}"/>
      <text class="rope-t" fill="${d.ink}"><textPath href="#rope${i}" startOffset="6">${esc(d.label.repeat(6))}</textPath></text>`).join('')}
    </svg>` +
    defs.map((d, i) => `<div class="badge3d" data-i="${i}" role="group" aria-label="Kartu ${i ? 'kontak' : 'mahasiswa'}, bisa diseret dan dibalik">
      <div class="b-clip" aria-hidden="true"><i></i></div>
      <div class="b-inner">${d.front}${d.back}</div>
      <button class="b-flip" aria-label="Balik kartu" title="Balik kartu">↻</button>
    </div>`).join('')

  const svg = rack.querySelector('.straps')
  const ropes = [...svg.querySelectorAll('.rope')]
  const edges = [...svg.querySelectorAll('.rope-edge')]
  const texts = [...svg.querySelectorAll('.rope-t')]

  const cb = rack.querySelector('.b-copy')
  if (cb) cb.addEventListener('click', async e => { e.stopPropagation(); try { await navigator.clipboard.writeText(C.email); toast('Email disalin') } catch (err) { toast(C.email) } })

  /* ---------- physics state ---------- */
  let s = 1; let ropeLen = 210; let segL = ropeLen / N; let cardH = H
  const B = [...rack.querySelectorAll('.badge3d')].map((el, i) => ({
    el, i, inner: el.querySelector('.b-inner'),
    pts: [], ax: 0, ay: -70, active: false,
    drag: null, tw: 0, twV: 0, tx: 0, ty: 0, tTx: 0, tTy: 0, flip: 0, flipped: false
  }))

  function layout () {
    const w = rack.clientWidth
    const old = s
    s = Math.min(1, (w * 0.44) / W)
    ropeLen = Math.max(150, Math.min(230, w * 0.32)); segL = ropeLen / N; cardH = H * s
    B.forEach((b, i) => {
      const nx = w * (i ? 0.72 : 0.28)
      if (!b.pts.length || old !== s) { b.ax = nx; hang(b) } else { const dx = nx - b.ax; b.ax = nx; b.pts.forEach(p => { p.x += dx; p.px += dx }) }
    })
  }
  // straight hanging pose (start pose, reduced motion, resize)
  function hang (b, lift = 0) {
    b.pts = []
    for (let k = 0; k <= N; k++) b.pts.push(mk(b.ax, b.ay + k * segL - lift, k === 0 ? 0 : 1))
    b.pts[N].w = 0.3
    b.pts.push(mk(b.ax, b.ay + ropeLen + cardH - lift, 0.3))
    b.pts[0].y = b.ay; b.pts[0].py = b.ay
  }
  const mk = (x, y, w) => ({ x, y, px: x, py: y, w })

  function step (b, t) {
    const p = b.pts; const dt2 = STEP * STEP
    for (let k = 1; k < p.length; k++) {
      const q = p[k]; const card = k >= N
      let vx = (q.x - q.px) * (card ? 0.992 : 0.985); let vy = (q.y - q.py) * (card ? 0.992 : 0.985)
      const sp = Math.hypot(vx, vy); if (sp > 40) { vx *= 40 / sp; vy *= 40 / sp }
      q.px = q.x; q.py = q.y
      let ax = 0
      if (k === p.length - 1 && !b.drag) ax = Math.sin(t * 0.8 + b.i * 2) * 45 // a little air
      q.x += vx + ax * dt2; q.y += vy + G * dt2
    }
    if (b.drag) {
      const c = p[N]; const bt = p[N + 1]; const d = b.drag
      const gx = c.x + (bt.x - c.x) * d.t; const gy = c.y + (bt.y - c.y) * d.t
      const mx = (d.x - gx) * 0.5; const my = (d.y - gy) * 0.5
      c.x += mx; c.y += my; bt.x += mx; bt.y += my
    }
    for (let it = 0; it < (lite ? 6 : 12); it++) {
      for (let k = 0; k < p.length - 1; k++) {
        const a = p[k]; const c = p[k + 1]; const len = k === N ? cardH : segL
        const dx = c.x - a.x; const dy = c.y - a.y; const dist = Math.hypot(dx, dy) || 0.0001
        if (k < N && dist <= len) continue // a rope can go slack, it cannot stretch
        const sw = a.w + c.w; if (!sw) continue
        const f = (dist - len) / dist
        a.x += dx * f * a.w / sw; a.y += dy * f * a.w / sw
        c.x -= dx * f * c.w / sw; c.y -= dy * f * c.w / sw
      }
      p[0].x = b.ax; p[0].y = b.ay
    }
  }

  // keep the two cards from passing through each other
  function separate () {
    if (!B[0].active || !B[1].active) return
    const minX = W * s * 0.92
    for (const ka of [N, N + 1]) {
      for (const kb of [N, N + 1]) {
        const a = B[0].pts[ka]; const c = B[1].pts[kb]
        if (Math.abs(a.y - c.y) > cardH) continue
        const dx = c.x - a.x
        if (dx < minX) { const push = (minX - dx) * 0.25; if (!B[0].drag) a.x -= push; if (!B[1].drag) c.x += push }
      }
    }
  }

  function draw (b, dtF) {
    const p = b.pts; const c = p[N]; const bt = p[N + 1]
    let d = `M${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}`
    for (let k = 1; k < N; k++) { const mx = (p[k].x + p[k + 1].x) / 2; const my = (p[k].y + p[k + 1].y) / 2; d += `Q${p[k].x.toFixed(1)} ${p[k].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}` }
    d += `L${c.x.toFixed(1)} ${c.y.toFixed(1)}`
    ropes[b.i].setAttribute('d', d); edges[b.i].setAttribute('d', d)
    ropes[b.i].style.strokeWidth = 15 * s; edges[b.i].style.strokeWidth = 18 * s; texts[b.i].style.fontSize = 8.5 * s + 'px'

    const ang = -Math.atan2(bt.x - c.x, bt.y - c.y)
    // twist around the vertical axis from sideways speed (a spring)
    const vx = (bt.x - bt.px) / STEP
    b.twV += (-b.tw * 120 - b.twV * 9 + vx * 2.2) * dtF; b.tw += b.twV * dtF
    b.tw = Math.max(-70, Math.min(70, b.tw))
    b.tx += (b.tTx - b.tx) * 0.12; b.ty += (b.tTy - b.ty) * 0.12
    b.el.style.transform = `translate(${(c.x - W / 2).toFixed(2)}px,${c.y.toFixed(2)}px) rotate(${ang.toFixed(4)}rad) scale(${s})`
    b.inner.style.transform = `rotateX(${b.tx.toFixed(2)}deg) rotateY(${(b.tw + b.ty + b.flip).toFixed(2)}deg)`
    // light falls differently as the card turns
    const shade = Math.abs(Math.sin((b.tw + b.flip) * Math.PI / 180))
    b.el.style.setProperty('--shade', shade.toFixed(3))
  }

  /* ---------- input ---------- */
  const local = e => { const r = rack.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
  B.forEach(b => {
    const el = b.el
    el.addEventListener('pointerdown', e => {
      if (e.target.closest('a,button') || still || !b.active) return
      e.preventDefault()
      const m = local(e); const c = b.pts[N]; const bt = b.pts[N + 1]
      const vx = bt.x - c.x; const vy = bt.y - c.y
      const t = Math.max(0, Math.min(1, ((m.x - c.x) * vx + (m.y - c.y) * vy) / (vx * vx + vy * vy)))
      b.drag = { t, ...m }
      el.setPointerCapture(e.pointerId); el.classList.add('grab')
      B.forEach(o => { o.el.style.zIndex = o === b ? 3 : 2 })
      b.tTx = 0; b.tTy = 0
    })
    el.addEventListener('pointermove', e => {
      if (b.drag) { const m = local(e); b.drag.x = m.x; b.drag.y = m.y; return }
      if (lite || e.pointerType !== 'mouse') return
      const r = b.inner.getBoundingClientRect()
      const lx = (e.clientX - r.left) / r.width; const ly = (e.clientY - r.top) / r.height
      b.tTy = (lx - 0.5) * 22 * (b.flipped ? -1 : 1); b.tTx = -(ly - 0.5) * 16
      el.style.setProperty('--gx', (lx * 100).toFixed(1) + '%'); el.style.setProperty('--gy', (ly * 100).toFixed(1) + '%')
    })
    const end = () => { if (!b.drag) return; b.drag = null; el.classList.remove('grab') }
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end)
    el.addEventListener('pointerleave', () => { b.tTx = 0; b.tTy = 0 })
    el.addEventListener('dblclick', e => { if (!e.target.closest('a,button')) flip(b) })
    el.querySelector('.b-flip').addEventListener('click', () => flip(b))
  })

  function flip (b) {
    b.flipped = !b.flipped
    b.el.classList.toggle('is-back', b.flipped)
    if (still) { b.flip = b.flipped ? 180 : 0; draw(b, 0); return }
    gsap.to(b, { flip: b.flipped ? 180 : 0, duration: 1.1, ease: 'elastic.out(1,0.6)' })
    const bt = b.pts[N + 1]; bt.px -= 6 * (b.flipped ? 1 : -1) // the flip nudges it into a swing
  }

  /* ---------- run ---------- */
  layout()
  new ResizeObserver(() => { layout(); if (still) B.forEach(b => draw(b, 0)) }).observe(rack)

  if (still) { B.forEach(b => { b.active = true; b.el.classList.add('on'); draw(b, 0) }); rack.classList.add('on'); return }

  let visible = false; let acc = 0; let simT = 0
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible && !B[0].active) {
      rack.classList.add('on')
      B.forEach((b, i) => setTimeout(() => {
        // drop from above the section: the rope snaps taut and the card bounces
        hang(b, ropeLen + cardH * 0.6); b.pts[0].y = b.ay; b.pts[0].py = b.ay
        b.pts[N + 1].px += i ? -4 : 4
        b.active = true; b.el.classList.add('on')
      }, i * 260))
    }
  }, { threshold: 0.2 }).observe(rack)

  gsap.ticker.add((time, deltaMS) => {
    if (!visible) return
    const dtF = Math.min(deltaMS / 1000, 1 / 20)
    acc += dtF
    let n = 0
    while (acc >= STEP && n < 6) { simT += STEP; B.forEach(b => b.active && step(b, simT)); separate(); acc -= STEP; n++ }
    if (n === 6) acc = 0
    B.forEach(b => b.active && draw(b, dtF))
  })
}

// decorative stripes from the name (not a scannable code)
function barcode (name) {
  let h = 7; let out = ''
  for (let i = 0; i < 42; i++) { h = (h * 31 + name.charCodeAt(i % name.length)) % 997; out += `<i style="width:${1 + h % 4}px"></i>` }
  return out
}
