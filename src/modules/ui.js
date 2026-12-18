import { gsap } from 'gsap'
import { lite } from '../env.js'
import { PROFILE, WORKS, SKILLS, MARQUEE } from '../cv.js'
import { toast, bindMagnets } from '../shared.js'
import { scene } from '../scene.js'

const $ = id => document.getElementById(id)
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
// empty CV fields show as a dashed "fill me" box
export const val = (v, hint) => v ? esc(v) : `<span class="blank">${esc(hint || 'isi di cv.js')}</span>`

// Split headline text into masked words so each can rise into view.
export function splitWords (el) {
  const out = []
  const nodes = [...el.childNodes]
  el.textContent = ''
  for (const n of nodes) {
    if (n.nodeName === 'BR') { el.appendChild(document.createElement('br')); continue }
    const cls = n.nodeType === 1 ? n.className : ''
    n.textContent.split(/(\s+)/).forEach(part => {
      if (!part) return
      if (/^\s+$/.test(part)) { el.appendChild(document.createTextNode(' ')); return }
      const w = document.createElement('span'); w.className = 'w'
      const wi = document.createElement('span'); wi.className = 'wi ' + cls; wi.textContent = part
      w.appendChild(wi); el.appendChild(w); out.push(wi)
    })
  }
  return out
}

// Split into words, then letters, for the big hero name.
export function splitChars (el) {
  const words = splitWords(el); const chars = []
  words.forEach(wi => {
    const t = wi.textContent; wi.textContent = ''
    for (const ch of t) { const c = document.createElement('span'); c.className = 'ch ' + wi.className.replace('wi', '').trim(); c.textContent = ch; wi.appendChild(c); chars.push(c) }
    wi.classList.remove('ice')
  })
  return chars
}

// Hero profile window: tabs on the side, content on the right.
export function initPreview () {
  const P = PROFILE
  const tabs = [
    ['Tentang', '#9ee3ff', () => `<h3>Tentang</h3><p class="pv">${val(P.about, 'Tulis 2 sampai 3 kalimat tentang diri kamu')}</p><div class="opt">Fokus<span>${P.roles.map(esc).join(', ')}</span></div>`],
    ['Pendidikan', '#ff8a6b', () => `<h3>Pendidikan</h3><div class="opt">Kampus<span>${esc(P.campus)}</span></div><div class="opt">Program studi<span>${val(P.program, 'Program studi')}</span></div><div class="opt">Angkatan<span>${val(P.yearIn, 'Tahun masuk')}</span></div>`],
    ['Karya 2026', '#7ef0b8', () => `<h3>Karya 2026</h3>${[...new Set(WORKS.map(w => w.cat))].map(c => [c, WORKS.filter(w => w.cat === c).length]).map(([c, n]) => `<div class="opt">${esc(c)}<span class="meter"><i style="width:${n / WORKS.length * 100}%"></i></span><b>${n}</b></div>`).join('')}`],
    ['Kontak', '#ffd27a', () => `<h3>Kontak</h3><div class="opt">Email<span>${val(P.contact.email, 'Email')}</span></div><div class="opt">Kota<span>${val(P.city, 'Kota')}</span></div><div class="opt">Sedang mencari<span>${val(P.lookingFor, 'Peluang yang dicari')}</span></div>`]
  ]
  let cur = 0
  const side = () => { $('side').innerHTML = tabs.map((t, i) => `<button aria-pressed="${i === cur}" data-i="${i}"><i style="background:${t[1]}"></i>${t[0]}</button>`).join('') }
  const pane = () => {
    $('pane').innerHTML = tabs[cur][2]() + `<div class="log"><span class="h-fine">Klik tab di kiri untuk pindah bagian</span><span class="h-touch">Geser kartu ini atau ketuk tab untuk pindah bagian</span></div>`
    gsap.from('#pane > *', { y: 12, opacity: 0, stagger: 0.05, duration: 0.4, ease: 'power2.out' })
    gsap.from('#pane .meter i', { width: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06 })
  }
  $('side').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cur = +b.dataset.i; side(); pane() })
  side(); pane()

  const win = $('win')
  gsap.set(win, { transformPerspective: 1400, rotationY: lite ? 0 : -8, rotationX: lite ? 0 : 4 })
  if (lite) return
  const rx = gsap.quickTo(win, 'rotationX', { duration: 0.6, ease: 'power3' })
  const ry = gsap.quickTo(win, 'rotationY', { duration: 0.6, ease: 'power3' })
  win.addEventListener('pointermove', e => { const r = win.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 10); rx(-((e.clientY - r.top) / r.height - 0.5) * 8) })
  win.addEventListener('pointerleave', () => { ry(-8); rx(4) })
}

export function renderStatic () {
  const P = PROFILE
  $('badge').querySelector('span').textContent = 'Mahasiswa ' + P.campus.split(' (')[0]
  if ($('heroIntro')) $('heroIntro').textContent = P.intro
  $('heroRoles').innerHTML = `<span class="role-lbl">Fokus</span><span class="role-txt" id="roleTxt">${esc(P.roles[0])}</span>`

  const row = (arr, dir) => [...arr, ...arr, ...arr].map(t => `<span>${esc(dir > 0 ? t : t.toUpperCase())}</span><b>✻</b>`).join('')
  document.querySelectorAll('.mrow').forEach(m => { m.innerHTML = row(MARQUEE, +m.dataset.dir) })

  // stats are counted from WORKS, never typed by hand
  const n = c => WORKS.filter(w => c.includes(w.cat)).length
  const S = [[n(['AI & Web', 'Web']), 'proyek AI dan web'], [n(['Lomba']), 'prestasi kompetisi'], [n(['Organisasi']), 'pengalaman organisasi'], [WORKS.length, 'karya di portofolio']]
  // (no .rv here: the stats have their own entrance, two "from" tweens would leave them invisible)
  $('stats').innerHTML = S.map((s, i) => `<div class="stat edge"><div class="stat-top"><em>T-0${i + 1}</em><svg class="dial" viewBox="0 0 44 44" aria-hidden="true"><circle class="d-bg" cx="22" cy="22" r="18"/><circle class="d-fg" cx="22" cy="22" r="18"/></svg></div><b data-count="${s[0]}">0</b><span>${s[1]}</span></div>`).join('')

  // competition & experience reel (horizontal section)
  const comps = WORKS.filter(w => ['Lomba', 'Organisasi'].includes(w.cat))
  $('hzTrack').insertAdjacentHTML('beforeend', comps.map((w, i) => {
    const [role, when] = w.event.split(' · ')
    return `<div class="hz-panel step">
      <span class="rail-date">${esc(when || w.year)}</span>
      <div class="step-n">${String(i + 1).padStart(2, '0')}</div>
      <div class="slab"><div class="face"><div class="face-art">${scene({ c: w.c, k: w.kind }, 'h' + i)}</div><div class="face-txt"><em>${esc(w.cat)}</em><span>${esc(w.name.split(' · ')[0])}</span></div></div></div>
      <h3>${esc(role)}</h3><p>${esc(w.d)}</p><p class="res-line${/juara|winner|place/i.test(w.result) ? ' win' : ''}">Hasil ${val(w.result, 'isi hasil lomba')}</p></div>`
  }).join(''))

  $('tech').innerHTML = SKILLS.tech.map(r => `<div class="row yes"><i>${esc(r[0])}</i><div><b>${esc(r[1])}</b><span>${esc(r[2])}</span></div></div>`).join('')
  $('write').innerHTML = SKILLS.write.map(r => `<div class="row yes"><i>${esc(r[0])}</i><div><b>${esc(r[1])}</b><span>${esc(r[2])}</span></div></div>`).join('')

  // contact
  $('looking').innerHTML = P.lookingFor ? `Sedang mencari ${esc(P.lookingFor)}.` : `Terbuka untuk kolaborasi lomba, riset, dan magang. ${val('', 'Tulis peluang yang kamu cari di cv.js')}`
  const C = P.contact
  const L = C.labels || {}
  const handle = u => '@' + (u || '').replace(/\/+$/, '').split('/').pop()
  const ico = {
    Email: '<path d="M3 6.5h18v11H3z"/><path d="m3.5 7 8.5 6.5L20.5 7"/>',
    Telepon: '<path d="M6.6 3.5h3l1.4 4.2-2 1.4a12 12 0 0 0 5.9 5.9l1.4-2 4.2 1.4v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
    LinkedIn: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5V16M8 7.6v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.4-2.6s2.1.9 2.1 2.6V16"/>',
    GitHub: '<path d="M9 19c-4 1.3-4-2-5.6-2.5M14.6 21v-3.4a3 3 0 0 0-.8-2.3c2.7-.3 5.6-1.3 5.6-6a4.7 4.7 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.2 2.6 5.2 2.9 5.2 2.9a4.3 4.3 0 0 0-.1 3.2A4.7 4.7 0 0 0 3.8 9.3c0 4.7 2.9 5.7 5.6 6a3 3 0 0 0-.8 2.3V21"/>',
    Instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.8"/><path d="M17.2 6.8v.1"/>'
  }
  const items = [
    ['Email', C.email, C.email ? 'mailto:' + C.email : '', C.email],
    ['Telepon', C.phone, C.phone ? 'tel:' + C.phone : '', C.phone],
    ['LinkedIn', C.linkedin, C.linkedin, L.linkedin || (C.linkedin || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/+$/, '')],
    ['GitHub', C.github, C.github, L.github || handle(C.github)],
    ['Instagram', C.instagram, C.instagram, L.instagram || handle(C.instagram)]
  ]
  $('contactList').innerHTML = items.map(([k, v, href, label]) => {
    const ext = /^https?:/.test(href || '')
    const icon = `<svg class="ci" viewBox="0 0 24 24" aria-hidden="true">${ico[k]}</svg>`
    return `<div class="crow"><span class="k">${icon}${k}</span>${v ? `<a href="${esc(href)}" class="v${ext ? ' ext' : ''}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(label)}</a>` : val('', 'isi ' + k.toLowerCase() + ' di cv.js')}${k === 'Email' && v ? '<button class="btn sm" id="copyMail">Salin</button>' : ''}</div>`
  }).join('')
  if (C.email) $('contactList').insertAdjacentHTML('afterend', `<a class="btn pri big magnet rv" href="mailto:${esc(C.email)}">Kirim email <span>↗</span></a>`)
  $('hudCoords').textContent = P.coords || ''
  $('hudCity').textContent = P.city || ''
  $('footClock').innerHTML = `${esc((P.city || '').split(',')[0])} · <b data-clock="short"></b> WIB`
  const cm = $('copyMail')
  if (cm) cm.addEventListener('click', async () => { try { await navigator.clipboard.writeText(C.email); toast('Email disalin') } catch (e) { toast(C.email) } })

  $('giant').innerHTML = [...$('giant').textContent].map(c => `<span>${c}</span>`).join('')

  // slab tilt
  document.querySelectorAll('.slab').forEach(sl => {
    const f = sl.querySelector('.face')
    sl.addEventListener('pointermove', e => { const r = f.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5; const y = (e.clientY - r.top) / r.height - 0.5; f.style.transform = `rotateY(${x * 26}deg) rotateX(${-y * 26}deg) translateZ(12px)` })
    sl.addEventListener('pointerleave', () => { f.style.transform = '' })
  })
  bindMagnets(document)
}
