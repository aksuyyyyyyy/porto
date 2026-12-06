// Motion settings shared by every page.
// still: the visitor asked the OS for reduced motion.
// lite: phones, touch screens and weak devices get a lighter version.
//       The visitor can override it with the toggle in the footer.
const store = {
  get (k) { try { return localStorage.getItem(k) } catch (e) { return null } },
  set (k, v) { try { localStorage.setItem(k, v) } catch (e) {} }
}

export const still = matchMedia('(prefers-reduced-motion: reduce)').matches

const auto = matchMedia('(max-width: 800px)').matches ||
  matchMedia('(pointer: coarse)').matches ||
  (navigator.hardwareConcurrency || 8) <= 2 ||
  (navigator.deviceMemory || 8) <= 2

const saved = store.get('fl_lite')
export const lite = saved === null ? auto : saved === '1'

export function setLite (on) { store.set('fl_lite', on ? '1' : '0'); location.reload() }

document.documentElement.classList.toggle('lite', lite)
