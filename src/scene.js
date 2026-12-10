// Small SVG scenes used as cover art for each piece of work.
export function scene (w, i) {
  if (w.img) return `<img class="cover-img${w.imgFit === 'cover' ? ' fit-cover' : ''}" src="${w.img}" alt="" loading="lazy">`
  const [a, b, c] = w.c
  const g = 'g' + i
  let s = `<svg viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="200" height="250" fill="url(#${g})"/>`
  switch (w.k) {
    case 'peaks': s += `<path d="M-10 250 60 90 100 150 140 70 220 250Z" fill="${c}"/><path d="M60 90 75 125 60 118 48 128ZM140 70 158 112 140 104 124 116Z" fill="#fff"/><path d="M-10 250 80 190 210 250Z" fill="#2f6f9f" opacity=".6"/>`; break
    case 'tower': s += `<circle cx="150" cy="60" r="26" fill="#ffe1b0" opacity=".8"/><rect x="78" y="40" width="44" height="210" fill="${c}"/><rect x="70" y="40" width="60" height="12" fill="${c}"/>${[70, 110, 150, 190].map(y => `<rect x="92" y="${y}" width="16" height="22" rx="8" fill="#ff7a3d"/>`).join('')}<path d="M0 250Q50 200 100 230T200 210V250Z" fill="#5a1a10"/>`; break
    case 'sea': s += `<circle cx="50" cy="55" r="22" fill="#fff6d8"/><path d="M0 170Q50 160 100 170T200 170V250H0Z" fill="#1a6a93"/><path d="M110 165 150 150 190 165Z" fill="${c}"/><path d="M60 165h50l-8 14H68Z" fill="#6b3b1d"/><path d="M84 165V95l26 50Z" fill="#fff"/>`; break
    case 'city': s += `<circle cx="140" cy="70" r="30" fill="#ff6fb5" opacity=".7"/>${[[10, 140, 30], [45, 100, 35], [85, 130, 28], [118, 80, 34], [158, 120, 40]].map(([x, y, ww]) => `<rect x="${x}" y="${y}" width="${ww}" height="${250 - y}" fill="${c}"/><rect x="${x + 6}" y="${y + 12}" width="${ww - 12}" height="4" fill="#7ff3ff" opacity=".7"/>`).join('')}`; break
    case 'isles': s += `${[[40, 110, 36], [140, 70, 44], [120, 175, 30]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="9" fill="${c}"/><path d="M${x - r} ${y}Q${x} ${y + r * 1.4} ${x + r} ${y}Z" fill="#7a5a3c"/>`).join('')}<path d="M20 60q15-8 30 0" stroke="#fff" stroke-width="3" fill="none"/>`; break
    case 'dunes': s += `<circle cx="140" cy="70" r="30" fill="#fff1c9"/><path d="M0 170Q60 130 120 170T240 160V250H0Z" fill="${c}"/><path d="M-20 210Q70 170 150 205T240 200V250H-20Z" fill="#b8642a"/>`; break
    case 'cave': s += `<path d="M0 0H200V70Q150 110 100 80T0 90Z" fill="${c}"/><path d="M0 250V190Q60 160 110 190T200 175V250Z" fill="${c}"/>${[[60, 190], [90, 182], [140, 186]].map(([x, y]) => `<path d="M${x} ${y}l9-34 9 34Z" fill="${a}"/>`).join('')}`; break
    case 'keep': s += `${[18, 40, 62, 84, 106, 128, 150, 172].map(x => `<circle cx="${x}" cy="${(x * 7) % 60 + 15}" r="1.6" fill="#fff"/>`).join('')}<path d="M30 250V130h20v-14h12v14h20v-30h36v30h20v-14h12v14h20v120Z" fill="${c}"/><rect x="90" y="190" width="20" height="60" rx="10" fill="#ffd27a"/>`; break
  }
  return s + '</svg>'
}

